import { useState, useEffect } from "react";
import GraphView from "./components/GraphView";
import ExplanationPanel from "./components/ExplanationPanel";
import Legend from "./components/Legend";
import Button from "./components/ui/Button";

function App() {
  const [Graph, SetGraph] = useState(null);
  const [Loading, SetLoading] = useState(false);

  const [Origin, SetOrigin] = useState("");
  const [Destination, SetDestination] = useState("");
  const [Demand, SetDemand] = useState(1000);

  const [Solution, SetSolution] = useState(null);

  const [NodeCount, SetNodeCount] = useState(6);
  const [EdgeCount, SetEdgeCount] = useState(10);

  const [StepIndex, SetStepIndex] = useState(0);
  const [GraphSource, SetGraphSource] = useState("synthetic");

  // Enable dark mode
  useEffect(() => {
    document.documentElement.classList.add('dark');
  }, []);

  async function GenerateGraph() {
    if (GraphSource !== "synthetic") {
      alert("This graph source is coming soon.");
      return;
    }

    SetLoading(true);

    const Response = await fetch("http://127.0.0.1:8000/generate-graph", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        NodeCount: NodeCount,
        EdgeCount: EdgeCount,
      }),
    });

    const Data = await Response.json();
    SetGraph(Data);

    SetOrigin("");
    SetDestination("");
    SetSolution(null);

    SetLoading(false);
  }

  async function SolveEquilibrium() {
    if (!Origin || !Destination) {
      alert("Please select Origin and Destination");
      return;
    }

    const Response = await fetch("http://127.0.0.1:8000/solve-equilibrium", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        Origin: Origin,
        Destination: Destination,
        Demand: Demand,
      }),
    });

    const Data = await Response.json();
    SetSolution(Data);

    let DominantPath = null;
    let MaxShare = 0;

    for (const [Path, Share] of Object.entries(Data.PathSplits)) {
      if (Share > MaxShare) {
        MaxShare = Share;
        DominantPath = Path;
      }
    }

    SetSolution({
      ...Data,
      DominantPath: DominantPath,
      DominantShare: MaxShare,
    });

    console.log("Equilibrium Result:", Data);
  }

  function ResetSolution() {
    SetSolution(null);
    SetStepIndex(0);
  }

  function ResetGraph() {
    SetGraph(null);
    SetSolution(null);
    SetOrigin("");
    SetDestination("");
    SetStepIndex(0);
  }

  return (
    <div className="min-h-screen bg-background">
      {/* Compact Header */}
      <div className="border-b border-border/40">
        <div className="container mx-auto px-6 py-4">
          <h1 className="text-2xl font-semibold tracking-tight">ΦRoute</h1>
          <p className="text-xs text-muted-foreground mt-0.5">
            Flow-Aware Route Intelligence
          </p>
        </div>
      </div>

      <div className="container mx-auto px-6 py-6 max-w-7xl">
        {/* Configuration Section */}
        <div className="grid gap-4 md:grid-cols-2 mb-6">
          {/* Graph Source */}
          <div className="rounded-lg border border-border/40 bg-card p-4">
            <h3 className="text-sm font-semibold mb-3">Graph Source</h3>
            <div className="space-y-2">
              <label className="flex items-center space-x-2 cursor-pointer text-sm">
                <input
                  type="radio"
                  checked={GraphSource === "synthetic"}
                  onChange={() => SetGraphSource("synthetic")}
                  className="h-3.5 w-3.5"
                />
                <span>Synthetic Graph</span>
              </label>
              <label className="flex items-center space-x-2 opacity-50 text-sm">
                <input type="radio" disabled className="h-3.5 w-3.5" />
                <span>Upload Network <span className="text-xs text-muted-foreground">(soon)</span></span>
              </label>
              <label className="flex items-center space-x-2 opacity-50 text-sm">
                <input type="radio" disabled className="h-3.5 w-3.5" />
                <span>Real Map <span className="text-xs text-muted-foreground">(soon)</span></span>
              </label>
            </div>
          </div>

          {/* Graph Setup */}
          <div className="rounded-lg border border-border/40 bg-card p-4">
            <h3 className="text-sm font-semibold mb-3">Graph Setup</h3>
            <div className="space-y-3">
              <div className="flex items-center gap-3">
                <label className="text-xs text-muted-foreground w-16">Nodes</label>
                <input
                  type="number"
                  value={NodeCount}
                  onChange={(e) => SetNodeCount(Number(e.target.value))}
                  className="flex-1 h-6 rounded-md border border-border/40 bg-slate-200 px-2 text-xs focus:outline-none focus:ring-1 focus:ring-ring focus:border-ring"
                />
              </div>

              <div className="flex items-center gap-3">
                <label className="text-xs text-muted-foreground w-16">Edges</label>
                <input
                  type="number"
                  value={EdgeCount}
                  min={NodeCount - 1}
                  onChange={(e) => SetEdgeCount(Number(e.target.value))}
                  className="flex-1 h-8 rounded-md border border-border/40 bg-input px-3 text-sm focus:outline-none focus:ring-1 focus:ring-ring focus:border-ring"
                />
              </div>

              <Button onClick={GenerateGraph} disabled={Loading} className="w-full mt-1" size="sm">
                {Loading ? "Generating..." : "Generate Graph"}
              </Button>
            </div>
          </div>
        </div>

        {/* Traffic Query Section */}
        {Graph && (
          <>
            <div className="rounded-lg border border-border/40 bg-card p-4 mb-4">
              <h3 className="text-sm font-semibold mb-3">Traffic Query</h3>
              <div className="grid gap-3 md:grid-cols-3 mb-3">
                <div className="space-y-1.5">
                  <label className="text-xs text-muted-foreground">Origin</label>
                  <select
                    value={Origin}
                    onChange={(e) => SetOrigin(e.target.value)}
                    className="w-full h-8 rounded-md border border-border/40 bg-input px-2 text-sm focus:outline-none focus:ring-1 focus:ring-ring focus:border-ring"
                  >
                    <option value="">Select</option>
                    {Graph.Nodes.map((Node) => (
                      <option key={Node} value={Node}>
                        {Node}
                      </option>
                    ))}
                  </select>
                </div>

                <div className="space-y-1.5">
                  <label className="text-xs text-muted-foreground">Destination</label>
                  <select
                    value={Destination}
                    onChange={(e) => SetDestination(e.target.value)}
                    className="w-full h-8 rounded-md border border-border/40 bg-input px-2 text-sm focus:outline-none focus:ring-1 focus:ring-ring focus:border-ring"
                  >
                    <option value="">Select</option>
                    {Graph.Nodes.map((Node) => (
                      <option key={Node} value={Node}>
                        {Node}
                      </option>
                    ))}
                  </select>
                </div>

                <div className="space-y-1.5">
                  <label className="text-xs text-muted-foreground">Demand</label>
                  <input
                    type="number"
                    value={Demand}
                    onChange={(e) => SetDemand(Number(e.target.value))}
                    className="w-full h-8 rounded-md border border-border/40 bg-input px-3 text-sm focus:outline-none focus:ring-1 focus:ring-ring focus:border-ring"
                  />
                </div>
              </div>

              <Button onClick={SolveEquilibrium} className="w-full" size="sm">
                Solve Equilibrium
              </Button>

              {Solution && Solution.DominantPath && (
                <div className="mt-3 rounded-md bg-accent/50 border border-border/40 px-3 py-2">
                  <p className="text-xs text-foreground/90">
                    <span className="font-semibold">
                      {(Solution.DominantShare * 100).toFixed(1)}% of users
                    </span>{" "}
                    take the route: <span className="font-mono text-xs">{Solution.DominantPath}</span>
                  </p>
                </div>
              )}
            </div>

            {/* Action Buttons */}
            <div className="flex gap-2 mb-6">
              <Button variant="outline" onClick={ResetSolution} size="sm">
                Reset Solution
              </Button>
              <Button variant="outline" onClick={ResetGraph} size="sm">
                Reset Graph
              </Button>
            </div>

            {/* Visualization Grid */}
            <div className="grid gap-4 lg:grid-cols-2">
              <div className="rounded-lg border border-border/40 bg-card/50 backdrop-blur-sm p-4">
                <h3 className="text-sm font-semibold mb-3">Network Visualization</h3>
                <div className="rounded-md bg-background/50 border border-border/30 p-4">
                  <GraphView
                    nodes={Graph.Nodes}
                    edges={Graph.Edges}
                    solution={Solution}
                    stepIndex={StepIndex}
                  />
                </div>
              </div>

              <div className="space-y-4">
                <div className="rounded-lg border border-border/40 bg-card/50 backdrop-blur-sm p-4">
                  <Legend />
                </div>

                <div className="rounded-lg border border-border/40 bg-card/50 backdrop-blur-sm p-4">
                  <ExplanationPanel
                    solution={Solution}
                    origin={Origin}
                    destination={Destination}
                    demand={Demand}
                    stepIndex={StepIndex}
                    setStepIndex={SetStepIndex}
                  />
                </div>
              </div>
            </div>
          </>
        )}
      </div>
    </div>
  );
}

export default App;