"""Random-search optimizer over pump / valve / CRAC / coverage (mirrors EXT-7)."""
from __future__ import annotations

import random
from typing import Dict

from .config import RACKS
from .engine import build_control, solve

# The "current" operating point the optimizer improves on.
CURRENT_PARAMS = {"pump": 0.55, "valveAll": 1.0, "crac": 23, "cov": 0.70, "loadScale": 1.25}


def _valves_all(v: float) -> Dict[str, float]:
    return {r["id"]: v for r in RACKS}


def _opt_build(p: dict) -> dict:
    return build_control({
        "pump": p["pump"], "crac": p["crac"], "cov": p["cov"],
        "loadScale": 1.25, "valves": _valves_all(p["valveAll"]),
    })


def run_optimize(weights: dict, objectives: dict, variables: dict,
                 constraints: dict, samples: int = 700) -> dict:
    """Random search minimizing a weighted objective with soft constraint penalties."""
    cur = CURRENT_PARAMS

    def wp(k: str) -> float:
        return weights.get(k, 0) if objectives.get(k) else 0

    def score(m: dict) -> float:
        s = (wp("pue") * m["pue"] + wp("tmax") * (m["tMaxAir"] / 40)
             + wp("pump") * (m["pumpPower"] / 2000) - wp("liq") * m["liquidFraction"])
        if constraints.get("plate") and m["plateMax"] > 60:
            s += (m["plateMax"] - 60) * 0.5
        if constraints.get("air") and m["tMaxAir"] > 32:
            s += (m["tMaxAir"] - 32) * 0.6
        if constraints.get("cdu") and m["cduReturn"] > 45:
            s += (m["cduReturn"] - 45) * 0.3
        return s

    best = None
    best_s = float("inf")
    best_m = None
    for _ in range(samples):
        p = {
            "pump": (0.3 + random.random() * 0.7) if variables.get("pump") else cur["pump"],
            "valveAll": (0.4 + random.random() * 0.6) if variables.get("valve") else cur["valveAll"],
            "crac": (18 + random.random() * 8) if variables.get("crac") else cur["crac"],
            "cov": (0.5 + random.random() * 0.45) if variables.get("cov") else cur["cov"],
        }
        m = solve(_opt_build(p))["metrics"]
        s = score(m)
        if s < best_s:
            best_s = s
            best = p
            best_m = m

    cur_m = solve(_opt_build(cur))["metrics"]
    return {"cur": cur, "curM": cur_m, "set": best, "optM": best_m, "samples": samples}
