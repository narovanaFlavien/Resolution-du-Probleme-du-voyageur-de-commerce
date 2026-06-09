import { Handle, Position } from "@xyflow/react";

const colorMap = {
  excluded: { bg: "bg-red-400 border-red-700", border: "", band: "-left-5" },
  included: { bg: "bg-blue-400 border-blue-700", border: "", band: "-right-5" },
};

export function TreeNode({ data }) {
  const {
    label,
    bound,
    type, //excluded or included
  } = data;
  const color = colorMap[type] ?? colorMap.included;

  return (
    <>
      <div className={`relative border ${color.bg} p-2 rounded-full`}>
        <div
          className={`absolute ${color.band} -top-1 text-center font-bold text-sm p-0`}
        >
          {bound}
        </div>
        <Handle
          position={Position.Bottom}
          type="source"
          style={{ background: "transparent", border: "none" }}
          className="bg-white border-0 "
        />
        <span className="text-white font-bold">{label}</span>
        <Handle position={Position.Top} type="target" />
      </div>
    </>
  );
}

export function PathNode({ data }) {
  const { label } = data;
  return (
    <>
      <div
        className={`relative border bg-green-400 border-green-700 p-2 rounded-full`}
      >
        <Handle
          type="source"
          position={Position.Top}
          style={{
            background: "transparent",
            border: "none",
            background: "transparent",
            border: "none",
            // display: "block",
          }}
          className="bg-white border-0 "
        />
        {/* <Handle
          type="target"
          position={Position.Top}
          style={{
            background: "transparent",
            border: "none",
            background: "transparent",
            border: "none",
            // display: "block",
          }}
          className="bg-white border-0 "
        /> */}
        {/* <Handle
          type="source"
          position={Position.Left}
          style={{
            background: "transparent",
            border: "none",
            background: "transparent",
            border: "none",
            // display: "block",
          }}
          className="bg-white border-0 "
        /> */}
        <Handle
          type="target"
          position={Position.Left}
          style={{
            background: "transparent",
            border: "none",
            background: "transparent",
            border: "none",
            // display: "block",
          }}
          className="bg-white border-0 "
        />
        {/* <Handle
          type="target"
          position={Position.Right}
          style={{
            background: "transparent",
            border: "none",
            background: "transparent",
            border: "none",
            // display: "block",
          }}
          className="bg-white border-0 "
        /> */}
        <Handle
          type="source"
          position={Position.Right}
          style={{
            background: "transparent",
            border: "none",
            background: "transparent",
            border: "none",
            // display: "block",
          }}
          className="bg-white border-0 "
        />
        <Handle
          type="target"
          position={Position.Bottom}
          style={{
            background: "transparent",
            border: "none",
            background: "transparent",
            border: "none",
            // display: "block",
          }}
          className="bg-white border-0 "
        />
        {/* <Handle
          type="source"
          position={Position.Bottom}
          style={{
            background: "transparent",
            border: "none",
            background: "transparent",
            border: "none",
            // display: "block",
          }}
          className="bg-white border-0 "
        /> */}
        <span className="text-white font-bold">{label}</span>
        {/* <Handle
          // style={{ background: "transparent", border: "none" }}
          className="absolute left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2
             bg-white border-0"
          // type="target"
        />
        <Handle
          // style={{ background: "transparent", border: "none" }}
          className="absolute left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2
             bg-white border-0"
          // type="target"
        /> */}
      </div>
    </>
  );
}
