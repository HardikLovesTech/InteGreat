import networkx as nx
from typing import Dict, List, Tuple


class WardropSolver:
    def __init__(self, Graph: nx.DiGraph):
        self.Graph = Graph

    def Solve(
        self,
        Origin: str,
        Destination: str,
        Demand: float,
        MaxIterations: int = 50,
        Alpha: float = 0.15,
        Beta: float = 4.0
    ) -> Tuple[Dict[Tuple[str, str], float], Dict[Tuple[str, ...], float]]:
        """
        Returns:
        - EdgeFlows: {(u, v): flow}
        - PathFlows: {(n1, n2, ..., nk): proportion}
        """

        Paths = list(nx.all_simple_paths(self.Graph, Origin, Destination))

        if not Paths:
            raise ValueError("No path exists between Origin and Destination")

        # Initialize equal flow split
        PathFlows = {tuple(Path): Demand / len(Paths) for Path in Paths}

        for _ in range(MaxIterations):
            PathCosts = {
                Path: self._ComputePathCost(Path, PathFlows)
                for Path in PathFlows
            }

            MinCost = min(PathCosts.values())

            # Shift flow away from expensive paths
            for Path in PathFlows:
                CostDiff = PathCosts[Path] - MinCost
                PathFlows[Path] *= max(0.0, 1.0 - 0.1 * CostDiff)

            # Renormalize to total demand
            TotalFlow = sum(PathFlows.values())
            for Path in PathFlows:
                PathFlows[Path] = PathFlows[Path] / TotalFlow * Demand

        # Convert path flows → edge flows
        EdgeFlows = {}
        for Path, Flow in PathFlows.items():
            for i in range(len(Path) - 1):
                Edge = (Path[i], Path[i + 1])
                EdgeFlows[Edge] = EdgeFlows.get(Edge, 0.0) + Flow

        # Normalize path flows to proportions
        PathProportions = {
            Path: Flow / Demand for Path, Flow in PathFlows.items()
        }

        return EdgeFlows, PathProportions

    def _ComputePathCost(
        self,
        Path: Tuple[str, ...],
        PathFlows: Dict[Tuple[str, ...], float],
        Alpha: float = 0.15,
        Beta: float = 4.0
    ) -> float:
        Cost = 0.0

        for i in range(len(Path) - 1):
            U, V = Path[i], Path[i + 1]
            EdgeData = self.Graph[U][V]

            Capacity = EdgeData["Capacity"]
            Speed = EdgeData["Speed"]

            FreeFlowTime = 1.0 / Speed

            FlowOnEdge = self._EdgeFlow(U, V, PathFlows)

            TravelTime = FreeFlowTime * (
                1.0 + Alpha * (FlowOnEdge / Capacity) ** Beta
            )

            Cost += TravelTime

        return Cost

    def _EdgeFlow(
        self,
        U: str,
        V: str,
        PathFlows: Dict[Tuple[str, ...], float]
    ) -> float:
        Flow = 0.0
        for Path, PathFlow in PathFlows.items():
            for i in range(len(Path) - 1):
                if Path[i] == U and Path[i + 1] == V:
                    Flow += PathFlow
        return Flow
