"""HybridCoolingEngine — weak air<->liquid coupling, quasi-steady solve.

This is a faithful Python port of the `solve()` model in the design prototype
(`Hybrid Cooling Extensions.dc.html`). It is a simplified, causally-correct
stand-in for the full CFD/Newton engine described in PLAN.md, tuned to reproduce
the directional response chain:

    pump rpm down -> mdot down -> cold-plate capacity down -> q_liquid down
                  -> q_air up -> air ROM field up -> hotspot risk up

`q_liquid_actual = min(q_target, capacity)` is the weak-coupling core.
"""
from __future__ import annotations

import math
from typing import Dict, List, Optional

from .config import (
    CP,
    COP_AIR,
    COP_CDU,
    LIMITS,
    PLATE_R_TH,
    RACKS,
    RAMP,
    RACK_NOMINAL_W,
)

BASE_FLOW_PER_RACK = 0.8  # kg/s at full pump + valve


def temp_color(c: float) -> str:
    """Map a temperature (C) to an rgb() string on the cold->hot ramp."""
    def rgb(a):
        return f"rgb({a[0]},{a[1]},{a[2]})"

    if c <= RAMP[0][0]:
        return rgb(RAMP[0][1])
    if c >= RAMP[-1][0]:
        return rgb(RAMP[-1][1])
    for i in range(len(RAMP) - 1):
        a, ca = RAMP[i]
        b, cb = RAMP[i + 1]
        if a <= c <= b:
            t = (c - a) / (b - a)
            return rgb([round(ca[k] + (cb[k] - ca[k]) * t) for k in range(3)])
    return rgb(RAMP[-1][1])


def default_control() -> dict:
    """Default control state. B-03 ships as a deliberate hotspot (thin coverage)."""
    loads: Dict[str, float] = {}
    coverage: Dict[str, float] = {}
    valves: Dict[str, float] = {}
    for i, r in enumerate(RACKS):
        hot = r["row"] == 1 and r["gx"] == 2
        loads[r["id"]] = 0.92 if hot else 0.5 + (i % 3) * 0.06
        coverage[r["id"]] = 0.55 if hot else 0.8
        valves[r["id"]] = 1.0
    return {
        "loads": loads,
        "coverage": coverage,
        "valves": valves,
        "pump": 0.8,
        "cracSetpoint": 22.0,
        "cduSupply": 18.0,
    }


def build_control(p: dict) -> dict:
    """Apply a scenario parameter set onto the default control template."""
    c = default_control()
    if p.get("pump") is not None:
        c["pump"] = p["pump"]
    if p.get("crac") is not None:
        c["cracSetpoint"] = p["crac"]
    if p.get("cduSupply") is not None:
        c["cduSupply"] = p["cduSupply"]
    load_scale = p.get("loadScale", 1) or 1
    for r in RACKS:
        base = c["loads"][r["id"]]
        if r["row"] == 1 and r["gx"] == 2:
            base = 0.80  # soften the demo hotspot for scenario sweeps
        c["loads"][r["id"]] = min(1.0, base * load_scale)
        if p.get("cov") is not None:
            c["coverage"][r["id"]] = p["cov"]
    if p.get("valves"):
        c["valves"] = {**c["valves"], **p["valves"]}
    return c


def solve(control: dict) -> dict:
    """Steady-state solve for a control state. Returns rackOut, fields, metrics, alarms."""
    rack_out: Dict[str, dict] = {}
    IT = Qliq = Qair = mdot_total = ret_numer = 0.0
    valve_sum = 0.0

    for r in RACKS:
        rid = r["id"]
        P = control["loads"].get(rid, 0.5) * RACK_NOMINAL_W
        v_open = control["valves"].get(rid, 1) if control.get("valves") else 1
        valve_sum += v_open
        mdot = max(0.02, BASE_FLOW_PER_RACK * control["pump"] * v_open)
        temp_head = max(0.0, LIMITS["cold_plate_max_c"] - control["cduSupply"])
        capacity = mdot * CP * temp_head * 0.45
        q_target = P * control["coverage"].get(rid, 0.8)
        q_liq = min(q_target, capacity)
        q_air = P - q_liq
        t_return = control["cduSupply"] + (q_liq / (mdot * CP) if mdot > 0 else 0)
        t_plate = t_return + q_liq * PLATE_R_TH
        rack_out[rid] = {
            "P": P, "mdot": mdot, "qLiq": q_liq, "qAir": q_air,
            "tReturn": t_return, "tPlate": t_plate, "valve": v_open,
            "coverageActual": (q_liq / P) if P > 0 else 0,
            "capacity": capacity, "qTarget": q_target,
        }
        IT += P
        Qliq += q_liq
        Qair += q_air
        mdot_total += mdot
        ret_numer += t_return * mdot

    cdu_return = ret_numer / mdot_total if mdot_total > 0 else control["cduSupply"]
    cdu_delta_t = cdu_return - control["cduSupply"]

    air_inlet: Dict[str, float] = {}
    air_max = float("-inf")
    plate_max = float("-inf")
    for r in RACKS:
        rid = r["id"]
        rise = rack_out[rid]["qAir"] / 2100
        for o in RACKS:
            if o["id"] == rid:
                continue
            d = math.hypot(r["gx"] - o["gx"], (r["row"] - o["row"]) * 1.6)
            rise += (rack_out[o["id"]]["qAir"] / 2100) * math.exp(-d * 0.9) * 0.28
        t = control["cracSetpoint"] + rise
        air_inlet[rid] = t
        air_max = max(air_max, t)
        plate_max = max(plate_max, rack_out[rid]["tPlate"])

    valve_avg = valve_sum / len(RACKS)
    pump_power = 1500 * (control["pump"] ** 3) * max(0.15, valve_avg)
    crac_fan = 3000 * (0.5 + 0.5 * min(1, Qair / 120000))
    rejection = Qair / COP_AIR + Qliq / COP_CDU
    pue = (IT + pump_power + crac_fan + rejection) / max(1, IT)
    wue = 0.8 + cdu_delta_t * 0.012
    cooling_margin = min(
        LIMITS["cold_plate_max_c"] - plate_max,
        LIMITS["server_air_inlet_max_c"] - air_max,
    )
    pump_eff = (Qliq / pump_power) if pump_power > 0 else 0

    alarms: List[dict] = []
    for r in RACKS:
        rid = r["id"]
        if rack_out[rid]["tPlate"] > LIMITS["cold_plate_max_c"]:
            alarms.append({"sev": "error", "code": "PLATE_OVERTEMP", "rack": rid,
                           "msg": f"{rid} cold plate {rack_out[rid]['tPlate']:.1f}°C > {LIMITS['cold_plate_max_c']}°C"})
        if air_inlet[rid] > LIMITS["server_air_inlet_max_c"]:
            alarms.append({"sev": "error", "code": "AIR_INLET_HIGH", "rack": rid,
                           "msg": f"{rid} air inlet {air_inlet[rid]:.1f}°C > {LIMITS['server_air_inlet_max_c']}°C"})
    if cdu_return > LIMITS["coolant_return_max_c"]:
        alarms.append({"sev": "warn", "code": "CDU_RETURN_HIGH",
                       "msg": f"CDU return {cdu_return:.1f}°C approaching limit"})
    if cooling_margin < 4 and not alarms:
        alarms.append({"sev": "warn", "code": "MARGIN_LOW",
                       "msg": f"Cooling margin {cooling_margin:.1f} K — thinning"})

    return {
        "rackOut": rack_out,
        "airInlet": air_inlet,
        "airMax": air_max,
        "plateMax": plate_max,
        "metrics": {
            "pue": pue, "wue": wue,
            "itPower": IT, "pumpPower": pump_power, "cracFan": crac_fan,
            "liquidFraction": Qliq / max(1, IT),
            "airResidualFraction": Qair / max(1, IT),
            "coolingMargin": cooling_margin, "pumpEff": pump_eff,
            "cduDeltaT": cdu_delta_t, "cduSupply": control["cduSupply"],
            "cduReturn": cdu_return, "qLiquid": Qliq, "qAir": Qair,
            "plateMax": plate_max, "airMax": air_max,
            "tMinAir": control["cracSetpoint"], "tMaxAir": air_max,
        },
        "alarms": alarms,
    }


def sc_metrics(p: dict) -> dict:
    """Solve a scenario param set and classify its severity."""
    c = build_control(p)
    st = solve(c)
    m = st["metrics"]
    err = any(a["sev"] == "error" for a in st["alarms"])
    sev = "alert" if err else ("review" if m["coolingMargin"] < 6 else "optimal")
    return {"metrics": m, "sev": sev, "err": err}
