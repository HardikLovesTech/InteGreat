import networkx as nx
from PhiRoute.Core.WardropSolver import WardropSolver

G = nx.DiGraph()
G.add_edge("A", "B", Capacity=1000, Speed=60)
G.add_edge("B", "C", Capacity=1000, Speed=60)
G.add_edge("A", "C", Capacity=500, Speed=30)

Solver = WardropSolver(G)

EdgeFlows, PathFlows = Solver.Solve(
    Origin="A",
    Destination="C",
    Demand=1000
)

print("Edge Flows:", EdgeFlows)
print("Path Split:", PathFlows)
