import { useEffect, useState } from "react";


export default function GraphView({ nodes, edges, solution, stepIndex }) {
  const nodePositions = {};
	const centerX = 400;
	const centerY = 250;
	const radius = 180;

	const [Time, SetTime] = useState(0);

	useEffect(() => {
		const Interval = setInterval(() => {
			SetTime((t) => t + 0.02);
		}, 30);

		return () => clearInterval(Interval);
	}, []);


	nodes.forEach((node, index) => {
		const angle = (2 * Math.PI * index) / nodes.length;
		nodePositions[node] = {
			x: centerX + radius * Math.cos(angle),
			y: centerY + radius * Math.sin(angle),
		};
	});

	function IsEdgeEmphasized(edge) {
		if (!solution) return false;

		const key = `${edge.Source}->${edge.Target}`;

		// Step 0: show all edges lightly
		if (stepIndex === 0) return true;

		// Step 1: highlight origin outgoing edges
		if (stepIndex === 1) {
			return edge.Source === solution.Origin;
		}

		// Step 2: highlight congested edges
		if (stepIndex === 2) {
			return solution.EdgeCongestion[key] > 0.6;
		}

		// Step 3: highlight used edges
		if (stepIndex === 3) {
			return solution.EdgeFlows[key] > 0;
		}

		// Step 4 & 5: highlight dominant path
		if (stepIndex >= 4 && solution.DominantPath) {
			const path = solution.DominantPath.split("->");
			for (let i = 0; i < path.length - 1; i++) {
				if (edge.Source === path[i] && edge.Target === path[i + 1]) {
					return true;
				}
			}
		}

		return false;
	}


  function GetFlow(edge) {
		if (!solution) return 0;
		const Key = `${edge.Source}->${edge.Target}`;
  	return solution.EdgeFlows?.[Key] || 0;
	}


	function GetEdgeColor(edge) {
	if (!solution) return "#999";
	const key = `${edge.Source}->${edge.Target}`;
	const congestion = solution.EdgeCongestion[key];

	if (congestion < 0.5) return "green";
	if (congestion < 0.8) return "orange";
	return "red";
	}


  return (
    <svg width="800" height="500" style={{ border: "1px solid #ccc" }}>
      {/* Arrow definition */}
      <defs>
        <marker
          id="arrow"
          markerWidth="10"
          markerHeight="10"
          refX="8"
          refY="3"
          orient="auto"
        >
          <path d="M0,0 L0,6 L9,3 z" fill="#666" />
        </marker>
      </defs>

			{/* 1️ Draw edges (ROUTES) */}
				{edges.map((edge) => {
					const from = nodePositions[edge.Source];
					const to = nodePositions[edge.Target];

					if (!from || !to) return null;

					const flow = GetFlow(edge);
					const strokeWidth = Math.max(2, flow / 300);

					return (
						<line
							key={`edge-${edge.Id}`}
							x1={from.x}
							y1={from.y}
							x2={to.x}
							y2={to.y}
							stroke={GetEdgeColor(edge)}
							strokeWidth={
								IsEdgeEmphasized(edge)
									? Math.max(3, flow / 250)
									: Math.max(1, flow / 400)
							}
							strokeOpacity={IsEdgeEmphasized(edge) ? 1 : 0.2}
							markerEnd="url(#arrow)"
						/>
					);
				})}


      {/* Draw edges */}
      {edges.map((edge) => {
				if (!solution) return null;

				const from = nodePositions[edge.Source];
				const to = nodePositions[edge.Target];

				const Flow = GetFlow(edge);
				if (Flow <= 0) return null;

				// Speed depends on flow
				const Speed = Math.min(Flow / 800, 3);

				// Position moves from 0 → 1 → 0
				const Progress = (Time * Speed) % 1;

				const cx = from.x + (to.x - from.x) * Progress;
				const cy = from.y + (to.y - from.y) * Progress;

				return (
					<circle
						key={`dot-${edge.Id}`}
						cx={cx}
						cy={cy}
						r={4}
						fill="black"
						opacity={0.7}
					/>
				);
			})}


      {/* Draw nodes */}
      {nodes.map((node) => {
        const pos = nodePositions[node];
        return (
          <g key={node}>
            <circle
              cx={pos.x}
              cy={pos.y}
              r={18}
              fill="#f5f5f5"
              stroke="#333"
            />
            <text
              x={pos.x}
              y={pos.y + 4}
              textAnchor="middle"
              fontSize="12"
            >
              {node}
            </text>
          </g>
        );
      })}
    </svg>
  );
}
