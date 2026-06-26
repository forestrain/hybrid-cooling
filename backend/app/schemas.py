"""Pydantic request/response models for the REST + WS API."""
from __future__ import annotations

from typing import Dict, List, Optional

from pydantic import BaseModel, Field


class ScenarioParams(BaseModel):
    pump: Optional[float] = None
    crac: Optional[float] = None
    cov: Optional[float] = None
    cduSupply: Optional[float] = None
    loadScale: Optional[float] = None
    valves: Optional[Dict[str, float]] = None


class SolveRequest(BaseModel):
    # Either a full control state or a scenario param set.
    control: Optional[dict] = None
    params: Optional[ScenarioParams] = None


class CompareRequest(BaseModel):
    a: str
    b: str


class OptimizeRequest(BaseModel):
    weights: Dict[str, float] = Field(default_factory=lambda: {"pue": 0.40, "tmax": 0.25, "pump": 0.20, "liq": 0.15})
    objectives: Dict[str, bool] = Field(default_factory=lambda: {"pue": True, "tmax": True, "pump": True, "liq": True})
    variables: Dict[str, bool] = Field(default_factory=lambda: {"pump": True, "valve": True, "crac": True, "cov": False})
    constraints: Dict[str, bool] = Field(default_factory=lambda: {"plate": True, "air": True, "cdu": True, "pump": True})
    samples: int = 700


class SimStartRequest(BaseModel):
    speed_x: int = 5


class SimStepRequest(BaseModel):
    n: int = 1
    dt: float = 30.0


class ControlMessage(BaseModel):
    type: str
    control: Optional[dict] = None
    params: Optional[ScenarioParams] = None
