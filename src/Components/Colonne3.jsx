import { ReactFlow, Background, Controls, MarkerType } from "@xyflow/react";
import "@xyflow/react/dist/style.css";
import { PathNode } from "./Graph/Graph";

const nodeTypes = { ville: PathNode };

function Colonne3({ villes = [], matrix = [], paths = [] }) {
  const hex = (i, n, r = 110, cx = 160, cy = 120) => {
    const angle = (2 * Math.PI * i) / n - Math.PI / 2;
    return { x: cx + r * Math.cos(angle), y: cy + r * Math.sin(angle) };
  };

  const n = villes.length;
  const nodes = villes.map((c, i) => ({
    id: `ville-${c}`,
    type: "ville",
    position: hex(i, n),
    data: { label: c },
  }));

  let edges = [];
  paths.forEach(([a, b]) => {
    let villeS = villes[a];
    let villeT = villes[b];
    let edge = {
      id: `path-${villeS}-${villeT}`,
      source: `ville-${villeS}`,
      target: `ville-${villeT}`,
      label: `${matrix[a][b]}`,
      animated: true,
      markerEnd: {type: MarkerType.ArrowClosed}
    };
    edges = [...edges, edge];
  });
  // const optimalpath = paths.map(([a,b])=>[villes[a],villes[b]]);
  // const edges = optimalpath.map(([a,b])=>({
  //   id: `path-${a}-${b}`,
  //   source: `ville-${a}`,
  //   target: `ville-${b}`,
  //   label: `${matrix[][b]}`
  // }))

  return (
    <>
      <div className="relative w-full h-full rounded-2xl border bg-gray-50 border-gray-200">
        <ReactFlow nodes={nodes} edges={edges} nodeTypes={nodeTypes}>
          <Background />
          <Controls />
        </ReactFlow>
      </div>
    </>
  );
}

export default Colonne3;
