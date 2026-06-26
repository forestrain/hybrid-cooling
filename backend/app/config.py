"""Static configuration for the hybrid-cooling demo datacenter.

Mirrors the constants in the design prototype (`Hybrid Cooling Extensions.dc.html`
and `sandbox/sim.js`) so the Python engine produces the same numbers the UI was
designed against. 2 rows x 4 racks, 8 servers each, 1 CDU, 1 CRAC.
"""
from __future__ import annotations

from typing import Dict, List

# ---- physical constants -----------------------------------------------------
CP = 4180.0           # J/kg.K  water specific heat
RHO = 992.2           # kg/m^3
RACK_NOMINAL_W = 40000.0   # 100% load per rack
PLATE_R_TH = 0.0006        # K/W lumped cold-plate film resistance

# COP / fan model
COP_AIR = 3.5
COP_CDU = 6.0

# ---- safety limits (drive the alarm panel) ----------------------------------
LIMITS: Dict[str, float] = {
    "server_air_inlet_max_c": 32.0,
    "cold_plate_max_c": 65.0,
    "coolant_supply_max_c": 35.0,
    "coolant_return_max_c": 45.0,
}

# ---- rack grid: row 0 = A, row 1 = B, gx 0..3 -------------------------------
def _build_racks() -> List[dict]:
    racks: List[dict] = []
    for row in range(2):
        for gx in range(4):
            rid = f"{'A' if row == 0 else 'B'}-{gx + 1:02d}"
            racks.append({"id": rid, "row": row, "gx": gx, "servers": 8})
    return racks


RACKS: List[dict] = _build_racks()

# ---- thermal colormap stops: cold indigo -> hot Red Dot ---------------------
RAMP = [
    (16, (44, 60, 150)),
    (21, (30, 140, 210)),
    (25, (42, 190, 175)),
    (29, (120, 200, 90)),
    (32, (240, 195, 60)),
    (36, (239, 120, 58)),
    (42, (212, 33, 40)),
]
