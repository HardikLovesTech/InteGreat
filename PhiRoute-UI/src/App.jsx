import { useState } from "react";
import GraphView from "./components/GraphView";
import ExplanationPanel from "./components/ExplanationPanel";
import Legend from "./components/Legend";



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

    // Reset selections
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

      // Find dominant path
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
    <div style={{ padding: "2rem", fontFamily: "sans-serif" }}>
      <h1>ΦRoute</h1>
      <p>Flow-Aware Route Intelligence</p>

      <div
        style={{
          border: "1px solid #ddd",
          padding: "0.75rem",
          marginBottom: "1rem",
        }}
      >
        <h3 style={{ marginTop: 0 }}>Graph Source</h3>

        <label style={{ display: "block" }}>
          <input
            type="radio"
            checked={GraphSource === "synthetic"}
            onChange={() => SetGraphSource("synthetic")}
          />
          Synthetic Graph
        </label>

        <label style={{ display: "block", color: "#999" }}>
          <input type="radio" disabled />
          Upload Network (coming soon)
        </label>

        <label style={{ display: "block", color: "#999" }}>
          <input type="radio" disabled />
          Real Map (coming soon)
        </label>
      </div>


      <div
        style={{
          border: "1px solid #ddd",
          padding: "0.75rem",
          marginBottom: "1rem",
        }}
      >
        <h3 style={{ marginTop: 0 }}>Graph Setup</h3>

        <label>Nodes: </label>
        <input
          type="number"
          value={NodeCount}
          min={2}
          onChange={(e) => SetNodeCount(Number(e.target.value))}
          style={{ width: "60px", marginRight: "1rem" }}
        />

        <label>Edges: </label>
        <input
          type="number"
          value={EdgeCount}
          min={NodeCount - 1}
          onChange={(e) => SetEdgeCount(Number(e.target.value))}
          style={{ width: "60px", marginRight: "1rem" }}
        />

        <button onClick={GenerateGraph} disabled={Loading}>
          {Loading ? "Generating..." : "Generate Graph"}
        </button>
      </div>



      {Graph && (
        <>
          <div
            style={{
              border: "1px solid #ddd",
              padding: "0.75rem",
              marginBottom: "1rem",
            }}
          >
            <h3 style={{ marginTop: 0 }}>Traffic Query</h3>

            <label>Origin: </label>
            <select
              value={Origin}
              onChange={(e) => SetOrigin(e.target.value)}
            >
              <option value="">Select</option>
              {Graph.Nodes.map((Node) => (
                <option key={Node} value={Node}>
                  {Node}
                </option>
              ))}
            </select>

            <label style={{ marginLeft: "1rem" }}>Destination: </label>
            <select
              value={Destination}
              onChange={(e) => SetDestination(e.target.value)}
            >
              <option value="">Select</option>
              {Graph.Nodes.map((Node) => (
                <option key={Node} value={Node}>
                  {Node}
                </option>
              ))}
            </select>

            <label style={{ marginLeft: "1rem" }}>Demand: </label>
            <input
              type="number"
              value={Demand}
              onChange={(e) => SetDemand(Number(e.target.value))}
              style={{ width: "80px" }}
            />


            <button
              onClick={SolveEquilibrium}
              style={{ marginLeft: "1rem" }}
              >
              Solve Equilibrium
            </button>


              {Solution && Solution.DominantPath && (
                <p style={{ marginTop: "1rem" }}>
                  Most users ({(Solution.DominantShare * 100).toFixed(1)}%)
                  take the route: <b>{Solution.DominantPath}</b>
                </p>
              )}
          </div>

          <div style={{ marginTop: "0.75rem" }}>
            <button onClick={ResetSolution}>
              Reset Solution
            </button>

            <button
              onClick={ResetGraph}
              style={{ marginLeft: "0.75rem" }}
            >
              Reset Graph
            </button>
          </div>





          <div
            style={{
              display: "grid",
              gridTemplateColumns: "2fr 1fr",
              gap: "1.5rem",
              marginTop: "2rem",
            }}
          >
            <GraphView
              nodes={Graph.Nodes}
              edges={Graph.Edges}
              solution={Solution}
              stepIndex={StepIndex}
            />

            <Legend />

            <ExplanationPanel
              solution={Solution}
              origin={Origin}
              destination={Destination}
              demand={Demand}
              stepIndex={StepIndex}
              setStepIndex={SetStepIndex}
            />
          </div>

        </>
      )}
    </div>
  );
}

export default App;
