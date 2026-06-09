import { ReactFlow, Background, Controls } from "@xyflow/react";
import "@xyflow/react/dist/style.css";
import { useRef, useState } from "react";
import { TreeNode } from "./Graph/Graph";

const initialNodes = [
  {
    id: "n1",
    position: { x: 0, y: 0 },
    data: { label: "Node 1" },
    type: "input",
  },
  {
    id: "n2",
    position: { x: 100, y: 100 },
    data: { label: "Node 2" },
  },
];
const nodeTypes = { tree: TreeNode };

function Colonne2({nodes, edges}) {
  // const [val, setVal] = useState([
  //   {
  //     id: "n1",
  //     position: { x: -100, y: 0 },
  //     data: { label: "AB", bound:25, type:'excluded' },
  //     type: "tree",
  //   },
  //   {
  //     id: "n2",
  //     position: { x: 100, y: 100 },
  //     data: { label: "Node 2sdddddddddddd" },
  //   },
  // ]);
  // const edges = [
  //   {id:"n1-n2", source:'n1', target:'n2'}
  // ]
  return (
    <>
      <div className="relative w-full h-full rounded-2xl border bg-gray-50 border-gray-200">
        <ReactFlow 
            nodes={nodes}
            edges={edges}
            nodeTypes={nodeTypes}
            // fitView
        >
          <Background />
          <Controls />
        </ReactFlow>
      </div>
    </>
  );
}

export default Colonne2;
