from pydantic import BaseModel
from typing import List, Dict, Tuple, Optional


class EdgeInput(BaseModel):
    Source: str
    Target: str
    Capacity: float
    Speed: float


class GenerateGraphRequest(BaseModel):
    NodeCount: int
    EdgeCount: int


class UploadGraphResponse(BaseModel):
    Nodes: List[str]
    Edges: List[EdgeInput]


class DemandRequest(BaseModel):
    Origin: str
    Destination: str
    Demand: float


class SolveResponse(BaseModel):
    EdgeFlows: Dict[str, float]
    EdgeCongestion: Dict[str, float]
    Paths: Dict[str, float]  # path -> proportion
