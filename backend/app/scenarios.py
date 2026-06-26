"""Built-in scenario presets and comparison logic (mirrors EXT-1)."""
from __future__ import annotations

from typing import List, Optional

from .engine import sc_metrics

SCENARIOS: List[dict] = [
    {"id": "s1", "name": "Baseline_v1",         "created": "06-16 09:00", "p": {"pump": 0.60, "crac": 22, "cov": 0.75}},
    {"id": "s2", "name": "Pump80_CRAC22",       "created": "06-16 10:15", "p": {"pump": 0.80, "crac": 22, "cov": 0.75}},
    {"id": "s3", "name": "Pump60_CRAC24",       "created": "06-16 11:02", "p": {"pump": 0.60, "crac": 24, "cov": 0.75}},
    {"id": "s4", "name": "LiqCov88_AllRacks",   "created": "06-16 13:40", "p": {"pump": 0.78, "crac": 20, "cov": 0.88}},
    {"id": "s5", "name": "LiqCov70_AllRacks",   "created": "06-16 14:10", "p": {"pump": 0.70, "crac": 22, "cov": 0.70}, "archived": True},
    {"id": "s6", "name": "HighLoad_StressTest", "created": "06-16 15:33", "p": {"pump": 0.62, "crac": 24, "cov": 0.70, "loadScale": 1.55}},
]


def scenario_with_metrics(s: dict) -> dict:
    mm = sc_metrics(s["p"])
    return {
        "id": s["id"], "name": s["name"], "created": s["created"],
        "params": s["p"], "archived": bool(s.get("archived")),
        "metrics": mm["metrics"], "sev": mm["sev"], "err": mm["err"],
    }


def list_scenarios() -> List[dict]:
    return [scenario_with_metrics(s) for s in SCENARIOS]


def find_scenario(sid: str) -> Optional[dict]:
    for s in SCENARIOS:
        if s["id"] == sid:
            return s
    return None
