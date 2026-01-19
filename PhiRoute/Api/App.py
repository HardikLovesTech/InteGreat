from fastapi import FastAPI, UploadFile, File
from .Schemas import *
import random
import networkx as nx
from ..Core.WardropSolver import WardropSolver
from fastapi.middleware.cors import CORSMiddleware


app = FastAPI(title="ΦRoute API")

app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

STATE = {
    "Graph": None,
    "LastResult": None
}


def GenerateConnectedDirectedGraph(NodeCount: int, EdgeCount: int) -> nx.DiGraph:
    if EdgeCount < NodeCount - 1:
        raise ValueError("EdgeCount must be at least NodeCount - 1 for connectivity")

    Graph = nx.DiGraph()

    Nodes = [f"N{i}" for i in range(NodeCount)]
    Graph.add_nodes_from(Nodes)

    # Step 1: Create a guaranteed backbone path
    for i in range(NodeCount - 1):
        Capacity = random.randint(800, 2000)
        Speed = random.randint(30, 80)
        EdgeId = f"E{len(Graph.edges())}"

        Graph.add_edge(
            Nodes[i],
            Nodes[i + 1],
            Id=EdgeId,
            Capacity=Capacity,
            Speed=Speed
        )


    # Step 2: Add remaining random edges
    ExistingEdges = set(Graph.edges())

    Attempts = 0
    while Graph.number_of_edges() < EdgeCount:
        U = random.choice(Nodes)
        V = random.choice(Nodes)

        if U == V:
            continue

        if (U, V) in ExistingEdges:
            continue

        Capacity = random.randint(800, 2000)
        Speed = random.randint(30, 80)

        EdgeId = f"E{len(Graph.edges())}"

        Graph.add_edge(
            U,
            V,
            Id=EdgeId,
            Capacity=Capacity,
            Speed=Speed
        )

        ExistingEdges.add((U, V))
        Attempts += 1

        if Attempts > EdgeCount * 10:
            break

    return Graph



@app.post("/generate-graph")
def GenerateGraph(request: GenerateGraphRequest):
    Graph = GenerateConnectedDirectedGraph(
        request.NodeCount,
        request.EdgeCount
    )

    STATE["Graph"] = Graph

    Nodes = list(Graph.nodes())
    Edges = []

    for U, V, Data in Graph.edges(data=True):
        Edges.append({
            "Id": Data["Id"],
            "Source": U,
            "Target": V,
            "Capacity": Data["Capacity"],
            "Speed": Data["Speed"]
        })

    return {
        "Nodes": Nodes,
        "Edges": Edges
    }



@app.post("/upload-graph")
def UploadGraph(
    NetFile: UploadFile = File(...),
    EdgesFile: UploadFile = File(None)
):
    """
    Upload SUMO .net.xml and optional edges.csv
    """
    return {"Status": "Graph uploaded"}


@app.post("/update-edge")
def UpdateEdge(edge: EdgeInput):
    """
    Update capacity and speed of an edge.
    """
    return {"Status": "Edge updated"}


@app.post("/solve-equilibrium")
def SolveEquilibrium(demand: DemandRequest):
    Graph = STATE.get("Graph")

    if Graph is None:
        raise ValueError("No graph loaded. Generate or upload a graph first.")

    Solver = WardropSolver(Graph)

    EdgeFlows, PathSplits = Solver.Solve(
        Origin=demand.Origin,
        Destination=demand.Destination,
        Demand=demand.Demand
    )

    EdgeCongestion = {}
    for (U, V), Flow in EdgeFlows.items():
        Capacity = Graph[U][V]["Capacity"]
        EdgeCongestion[f"{U}->{V}"] = Flow / Capacity

    STATE["LastResult"] = {
        "EdgeFlows": EdgeFlows,
        "PathSplits": PathSplits,
        "EdgeCongestion": EdgeCongestion
    }

    return {
        "EdgeFlows": {
            f"{U}->{V}": Flow for (U, V), Flow in EdgeFlows.items()
        },
        "EdgeCongestion": EdgeCongestion,
        "PathSplits": {
            "->".join(Path): Proportion
            for Path, Proportion in PathSplits.items()
        }
    }



@app.get("/explain-step/{step_id}")
def ExplainStep(step_id: int):
    """
    Returns narrative explanation of math step.
    """
    return {"Step": step_id, "Explanation": "Placeholder"}
