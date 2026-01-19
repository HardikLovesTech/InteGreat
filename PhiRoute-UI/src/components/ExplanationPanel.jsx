import { useState } from "react";

const ExplanationSteps = [
  {
    title: "Network Initialization",
    text:
      "The directed graph is constructed with nodes and edges. Each edge has a capacity and a free-flow travel speed."
  },
  {
    title: "Demand Injection",
    text:
      "A travel demand is injected from the chosen origin to the destination. This represents the number of users seeking the fastest route."
  },
  {
    title: "Congestion Modeling",
    text:
      "Edge travel times increase with traffic flow. As more users choose an edge, congestion raises its effective cost."
  },
  {
    title: "Route Competition",
    text:
      "Users redistribute themselves across available routes. Routes with higher congestion become less attractive."
  },
  {
    title: "Wardrop Equilibrium",
    text:
      "An equilibrium is reached when all used routes have equal effective cost. No single user can improve travel time by switching routes."
  },
  {
    title: "Dominant Path Emergence",
    text:
      "Some routes attract more users than others. The dominant path is the one chosen by the highest fraction of users."
  }
];

export default function ExplanationPanel({
  solution,
  origin,
  destination,
  demand,
	stepIndex,
  setStepIndex,
}) {
  
  if (!solution) {
    return (
      <div style={{ border: "1px solid #ddd", padding: "1rem" }}>
        <h3>How ΦRoute Works</h3>
        <p>
          Generate a network, choose an origin and destination, and solve the
          traffic equilibrium to see how users distribute themselves across
          routes.
        </p>
      </div>
    );
  }

  return (
    <div style={{ border: "1px solid #ddd", padding: "1rem" }}>
      <h3>{ExplanationSteps[stepIndex].title}</h3>

      <p>{ExplanationSteps[stepIndex].text}</p>

      {solution.DominantPath &&
        stepIndex === ExplanationSteps.length - 1 && (
          <p>
            <b>Result:</b> The dominant route is{" "}
            <b>{solution.DominantPath}</b>, used by{" "}
            <b>{(solution.DominantShare * 100).toFixed(1)}%</b> of users.
          </p>
        )}

      <div
        style={{
          display: "flex",
          justifyContent: "space-between",
          marginTop: "1rem",
        }}
      >
        <button
          onClick={() => setStepIndex((i) => Math.max(i - 1, 0))}
          disabled={stepIndex === 0}
        >
          Previous
        </button>

        <span>
          Step {stepIndex + 1} / {ExplanationSteps.length}
        </span>

        <button
          onClick={() =>
            setStepIndex((i) =>
              Math.min(i + 1, ExplanationSteps.length - 1)
            )
          }
          disabled={stepIndex === ExplanationSteps.length - 1}
        >
          Next
        </button>
      </div>
    </div>
  );
}
