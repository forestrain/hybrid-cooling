/* ============================================================================
 * Hybrid Cooling Digital Twin Sandbox — front-end simulation model.
 * A simplified-but-causally-faithful stand-in for the Python HybridCoolingEngine,
 * so the prototype's controls drive the thermal field exactly as PLAN.md describes:
 *
 *   pump rpm ↓ → mdot ↓ → cold-plate capacity ↓ → q_liquid ↓ → q_air ↑
 *             → air ROM field ↑ → hotspot risk ↑
 *
 * Pure JS, no deps. Exposed as window.HybridSim. Units: SI internally, °C for UI.
 * ========================================================================== */
(function () {
  const CP = 4180;            // J/kg·K  water
  const RHO = 992.2;
  const RACK_NOMINAL_W = 40000;   // 100% load per rack
  const PLATE_R_TH = 0.0006;      // K/W lumped plate film resistance

  // 2 rows × 4 racks. row 0 = A, row 1 = B. gx 0..3
  const RACKS = [];
  for (let row = 0; row < 2; row++) {
    for (let gx = 0; gx < 4; gx++) {
      const id = `${row === 0 ? "A" : "B"}-${String(gx + 1).padStart(2, "0")}`;
      RACKS.push({ id, row, gx, servers: 8 });
    }
  }

  // ---- Thermal colormap: cold blue → hot Red Dot --------------------------
  const RAMP = [
    [16, [44, 60, 150]],    // deep indigo
    [21, [30, 140, 210]],   // blue
    [25, [42, 190, 175]],   // teal
    [29, [120, 200, 90]],   // green
    [32, [240, 195, 60]],   // amber
    [36, [239, 120, 58]],   // orange
    [42, [212, 33, 40]],    // Red Dot — hottest
  ];
  function tempColor(c) {
    if (c <= RAMP[0][0]) return rgb(RAMP[0][1]);
    if (c >= RAMP[RAMP.length - 1][0]) return rgb(RAMP[RAMP.length - 1][1]);
    for (let i = 0; i < RAMP.length - 1; i++) {
      const [a, ca] = RAMP[i], [b, cb] = RAMP[i + 1];
      if (c >= a && c <= b) {
        const t = (c - a) / (b - a);
        return rgb([
          Math.round(ca[0] + (cb[0] - ca[0]) * t),
          Math.round(ca[1] + (cb[1] - ca[1]) * t),
          Math.round(ca[2] + (cb[2] - ca[2]) * t),
        ]);
      }
    }
    return rgb(RAMP[RAMP.length - 1][1]);
  }
  const rgb = (a) => `rgb(${a[0]},${a[1]},${a[2]})`;

  // ---- Default control state ---------------------------------------------
  function defaultControl() {
    const loads = {}, coverage = {}, valves = {};
    RACKS.forEach((r, i) => {
      loads[r.id] = r.row === 1 && r.gx === 2 ? 0.92 : 0.5 + (i % 3) * 0.06; // B-03 hot
      coverage[r.id] = r.row === 1 && r.gx === 2 ? 0.55 : 0.8;               // B-03 thin coverage → hotspot
      valves[r.id] = 1.0;                                                    // per-branch balancing valve 0..1
    });
    return {
      loads,                 // 0..1 fraction of RACK_NOMINAL_W
      coverage,              // liquid_coverage target 0..1
      valves,                // per-branch valve opening 0..1 (valve_id ≈ rack branch)
      pump: 0.8,             // rpm_fraction 0..1
      cracSetpoint: 22.0,    // °C  air supply
      cduSupply: 18.0,       // °C  coolant supply
    };
  }

  // ---- Safety limits (from hybrid_dc_demo.json) ---------------------------
  const LIMITS = {
    server_air_inlet_max_c: 32.0,
    cold_plate_max_c: 65.0,
    coolant_supply_max_c: 35.0,
    coolant_return_max_c: 45.0,
  };

  // ---- Steady-state solve for a given control -----------------------------
  function solve(control) {
    const rackOut = {};
    let IT = 0, Qliq = 0, Qair = 0, mdotTotal = 0, retNumer = 0;

    // flow split: per-branch valve modulates that branch; pump sets total head→flow
    const baseFlowPerRack = 0.8; // kg/s at full pump+valve (≈30 kW at 10 K ΔT)
    let valveSum = 0;
    RACKS.forEach((r) => {
      const P = (control.loads[r.id] ?? 0.5) * RACK_NOMINAL_W;
      const vOpen = control.valves ? (control.valves[r.id] ?? 1) : 1;
      valveSum += vOpen;
      const mdot = Math.max(0.02, baseFlowPerRack * control.pump * vOpen);
      // cold-plate heat-removal capacity (lumped): what the loop CAN carry
      const tempHead = Math.max(0, (LIMITS.cold_plate_max_c - control.cduSupply));
      const capacity = mdot * CP * tempHead * 0.45;   // W — binds only when flow is starved
      const qTarget = P * (control.coverage[r.id] ?? 0.8);
      const qLiq = Math.min(qTarget, capacity);
      const qAir = P - qLiq;
      const tReturn = control.cduSupply + (mdot > 0 ? qLiq / (mdot * CP) : 0);
      const tPlate = tReturn + qLiq * PLATE_R_TH;

      rackOut[r.id] = {
        P, mdot, qLiq, qAir, tReturn, tPlate, valve: vOpen,
        coverageActual: P > 0 ? qLiq / P : 0,
        capacity, qTarget,
      };
      IT += P; Qliq += qLiq; Qair += qAir; mdotTotal += mdot;
      retNumer += tReturn * mdot;
    });

    const cduReturn = mdotTotal > 0 ? retNumer / mdotTotal : control.cduSupply;
    const cduDeltaT = cduReturn - control.cduSupply;

    // air field per rack inlet: CRAC supply + own residual + neighbor coupling
    const airInlet = {};
    let airMax = -Infinity, plateMax = -Infinity;
    RACKS.forEach((r) => {
      let rise = rackOut[r.id].qAir / 1600;     // own contribution
      RACKS.forEach((o) => {
        if (o.id === r.id) return;
        const d = Math.hypot(r.gx - o.gx, (r.row - o.row) * 1.6);
        rise += (rackOut[o.id].qAir / 1600) * Math.exp(-d * 0.9) * 0.35;
      });
      const t = control.cracSetpoint + rise;
      airInlet[r.id] = t;
      airMax = Math.max(airMax, t);
      plateMax = Math.max(plateMax, rackOut[r.id].tPlate);
    });

    // power & PUE (full COP model — see PLAN.md "Full PUE")
    const COP_air = 3.5, COP_cdu = 6.0;
    const valveAvg = valveSum / RACKS.length;
    const pumpPower = 1500 * Math.pow(control.pump, 3) * Math.max(0.15, valveAvg);
    const cracFan = 3000 * (0.5 + 0.5 * Math.min(1, Qair / 120000));
    const rejection = Qair / COP_air + Qliq / COP_cdu;
    const PUE = (IT + pumpPower + cracFan + rejection) / Math.max(1, IT);
    const WUE = 0.8 + cduDeltaT * 0.012;

    const coolingMargin = Math.min(
      LIMITS.cold_plate_max_c - plateMax,
      LIMITS.server_air_inlet_max_c - airMax
    );
    const pumpEff = pumpPower > 0 ? Qliq / pumpPower : 0;

    // alarms
    const alarms = [];
    RACKS.forEach((r) => {
      if (rackOut[r.id].tPlate > LIMITS.cold_plate_max_c)
        alarms.push({ sev: "error", code: "PLATE_OVERTEMP", rack: r.id, msg: `${r.id} cold plate ${rackOut[r.id].tPlate.toFixed(1)}°C > ${LIMITS.cold_plate_max_c}°C` });
      if (airInlet[r.id] > LIMITS.server_air_inlet_max_c)
        alarms.push({ sev: "error", code: "AIR_INLET_HIGH", rack: r.id, msg: `${r.id} air inlet ${airInlet[r.id].toFixed(1)}°C > ${LIMITS.server_air_inlet_max_c}°C` });
    });
    if (cduReturn > LIMITS.coolant_return_max_c)
      alarms.push({ sev: "warn", code: "CDU_RETURN_HIGH", msg: `CDU return ${cduReturn.toFixed(1)}°C approaching limit` });
    if (coolingMargin < 4 && alarms.length === 0)
      alarms.push({ sev: "warn", code: "MARGIN_LOW", msg: `Cooling margin ${coolingMargin.toFixed(1)} K — thinning` });

    return {
      rackOut, airInlet, airMax, plateMax,
      metrics: {
        pue: PUE, wue: WUE,
        itPower: IT, pumpPower, cracFan,
        liquidFraction: Qliq / Math.max(1, IT),
        airResidualFraction: Qair / Math.max(1, IT),
        coolingMargin, pumpEff,
        cduDeltaT, cduSupply: control.cduSupply, cduReturn,
        qLiquid: Qliq, qAir: Qair,
        plateMax, airMax,
        tMinAir: control.cracSetpoint, tMaxAir: airMax,
      },
      alarms,
    };
  }

  // ---- Air point cloud (static positions; colored each frame) -------------
  // iso world coords; generated once.
  function makePoints(n) {
    const pts = [];
    let s = 7;
    const rnd = () => { s = (s * 9301 + 49297) % 233280; return s / 233280; };
    for (let i = 0; i < n; i++) {
      const gx = rnd() * 3.2 - 0.1;
      const gy = rnd() * 1.7 - 0.1;        // across the two rows
      const gz = rnd() * 1.0;              // height 0..1
      pts.push({ gx, gy, gz });
    }
    return pts;
  }

  // sample air temp at an arbitrary world point given a solved state
  function sampleAir(state, control, gx, gy, gz) {
    let rise = 0;
    RACKS.forEach((r) => {
      const rgx = r.gx, rgy = r.row * 1.3 + 0.15;
      const d = Math.hypot(gx - rgx, gy - rgy);
      rise += (state.rackOut[r.id].qAir / 1600) * Math.exp(-d * 1.1) * (1.0 - gz * 0.35);
    });
    return control.cracSetpoint + rise;
  }

  window.HybridSim = {
    RACKS, LIMITS, CP,
    defaultControl, solve, tempColor, makePoints, sampleAir,
    rackNominalW: RACK_NOMINAL_W,
  };
})();
