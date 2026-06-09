import { useCallback, useMemo } from "react";
import  {ReactFlow,
  Background,
  Controls,
  MarkerType,
  Handle,
  Position,
} from "@xyflow/react";
import "@xyflow/react/dist/style.css";

// ─── Palette & styles ────────────────────────────────────────────────────────
const COLORS = {
  bg: "#0f1117",
  panel: "#181c27",
  border: "#2a2f3d",
  accent: "#4ade80",
  accentDim: "#166534",
  gold: "#facc15",
  goldDim: "#713f12",
  red: "#f87171",
  blue: "#60a5fa",
  blueDim: "#1e3a5f",
  text: "#e2e8f0",
  muted: "#64748b",
};

// ─── Custom node: Branch & Bound tree node ───────────────────────────────────
function BnBNode({ data }) {
  const { label, bound, isOptimal, isRoot, isPruned, arcIncluded, arcExcluded } = data;

  const borderColor = isOptimal
    ? COLORS.gold
    : isPruned
    ? COLORS.red
    : isRoot
    ? COLORS.blue
    : COLORS.border;

  const bgColor = isOptimal
    ? COLORS.goldDim
    : isPruned
    ? "#3b0000"
    : isRoot
    ? COLORS.blueDim
    : COLORS.panel;

  return (
    <div
      style={{
        background: bgColor,
        border: `2px solid ${borderColor}`,
        borderRadius: 10,
        padding: "10px 16px",
        minWidth: 130,
        fontFamily: "'JetBrains Mono', monospace",
        color: COLORS.text,
        boxShadow: isOptimal
          ? `0 0 18px ${COLORS.gold}55`
          : isRoot
          ? `0 0 14px ${COLORS.blue}44`
          : "0 2px 8px #0008",
        position: "relative",
        textAlign: "center",
      }}
    >
      <Handle type="target" position={Position.Top} style={{ background: COLORS.muted }} />

      {/* Badge */}
      {isOptimal && (
        <div style={{
          position: "absolute", top: -12, left: "50%", transform: "translateX(-50%)",
          background: COLORS.gold, color: "#000", fontSize: 10, fontWeight: 700,
          borderRadius: 20, padding: "2px 8px", whiteSpace: "nowrap",
        }}>★ OPTIMAL</div>
      )}
      {isPruned && (
        <div style={{
          position: "absolute", top: -12, left: "50%", transform: "translateX(-50%)",
          background: COLORS.red, color: "#fff", fontSize: 10, fontWeight: 700,
          borderRadius: 20, padding: "2px 8px",
        }}>✕ ÉLAGUÉ</div>
      )}

      {/* Arc label */}
      <div style={{ fontSize: 13, fontWeight: 700, color: isOptimal ? COLORS.gold : isRoot ? COLORS.blue : COLORS.accent, marginBottom: 4 }}>
        {label}
      </div>

      {/* Arc included / excluded */}
      {(arcIncluded || arcExcluded) && (
        <div style={{ fontSize: 10, color: COLORS.muted, marginBottom: 4 }}>
          {arcIncluded && <span style={{ color: COLORS.accent }}>+{arcIncluded} </span>}
          {arcExcluded && <span style={{ color: COLORS.red }}>−{arcExcluded}</span>}
        </div>
      )}

      {/* Bound */}
      <div style={{
        background: "#0005", borderRadius: 6, padding: "3px 8px",
        fontSize: 12, color: isOptimal ? COLORS.gold : COLORS.text,
      }}>
        borne = <strong>{bound}</strong>
      </div>

      <Handle type="source" position={Position.Bottom} style={{ background: COLORS.muted }} />
    </div>
  );
}

// ─── Custom node: City node for optimal path graph ───────────────────────────
function CityNode({ data }) {
  const { city, isStart } = data;
  return (
    <div style={{
      width: 48, height: 48,
      borderRadius: "50%",
      background: isStart ? COLORS.gold : COLORS.panel,
      border: `2.5px solid ${isStart ? COLORS.gold : COLORS.accent}`,
      display: "flex", alignItems: "center", justifyContent: "center",
      fontFamily: "'JetBrains Mono', monospace",
      fontWeight: 700, fontSize: 18,
      color: isStart ? "#000" : COLORS.accent,
      boxShadow: isStart ? `0 0 16px ${COLORS.gold}66` : `0 0 10px ${COLORS.accent}44`,
    }}>
      <Handle type="target" position={Position.Left} style={{ background: "transparent", border: "none" }} />
      {city}
      <Handle type="source" position={Position.Right} style={{ background: "transparent", border: "none" }} />
    </div>
  );
}

const nodeTypes = { bnb: BnBNode, city: CityNode };

// ─── B&B Tree data ────────────────────────────────────────────────────────────
// Example tree matching the PDF (6 cities A B C D E F, solution A→E→D→F→C→B→A, cost=20)
const BNB_NODES = [
  { id: "R",    type: "bnb", position: { x: 400, y: 20  }, data: { label: "Racine", bound: 20, isRoot: true } },
  { id: "BD",   type: "bnb", position: { x: 180, y: 130 }, data: { label: "⊃ BD",  bound: 20, arcIncluded: "BD" } },
  { id: "BD_n", type: "bnb", position: { x: 620, y: 130 }, data: { label: "⊄ BD",  bound: 24, arcExcluded: "BD" } },
  { id: "AE",   type: "bnb", position: { x: 60,  y: 260 }, data: { label: "⊃ AE",  bound: 20, arcIncluded: "AE" } },
  { id: "AE_n", type: "bnb", position: { x: 300, y: 260 }, data: { label: "⊄ AE",  bound: 22, arcExcluded: "AE", isPruned: true } },
  { id: "DF",   type: "bnb", position: { x: 0,   y: 390 }, data: { label: "⊃ DF",  bound: 20, arcIncluded: "DF" } },
  { id: "DF_n", type: "bnb", position: { x: 200, y: 390 }, data: { label: "⊄ DF",  bound: 22, arcExcluded: "DF", isPruned: true } },
  { id: "FE",   type: "bnb", position: { x: 0,   y: 520 }, data: { label: "⊃ FE",  bound: 20, arcIncluded: "FE" } },
  { id: "FE_n", type: "bnb", position: { x: 200, y: 520 }, data: { label: "⊄ FE",  bound: 25, arcExcluded: "FE", isPruned: true } },
  { id: "AB",   type: "bnb", position: { x: 0,   y: 650 }, data: { label: "⊃ AB",  bound: 20, arcIncluded: "AB" } },
  { id: "AB_n", type: "bnb", position: { x: 200, y: 650 }, data: { label: "⊄ AB",  bound: 30, arcExcluded: "AB", isPruned: true } },
  { id: "EC",   type: "bnb", position: { x: 0,   y: 780 }, data: { label: "⊃ EC",  bound: 20, arcIncluded: "EC", isOptimal: true } },
];

const BNB_EDGES = [
  { id: "e-R-BD",   source: "R",  target: "BD",   label: "inclure BD",  animated: true },
  { id: "e-R-BDn",  source: "R",  target: "BD_n", label: "exclure BD" },
  { id: "e-BD-AE",  source: "BD", target: "AE",   label: "inclure AE",  animated: true },
  { id: "e-BD-AEn", source: "BD", target: "AE_n", label: "exclure AE" },
  { id: "e-AE-DF",  source: "AE", target: "DF",   label: "inclure DF",  animated: true },
  { id: "e-AE-DFn", source: "AE", target: "DF_n", label: "exclure DF" },
  { id: "e-DF-FE",  source: "DF", target: "FE",   label: "inclure FE",  animated: true },
  { id: "e-DF-FEn", source: "DF", target: "FE_n", label: "exclure FE" },
  { id: "e-FE-AB",  source: "FE", target: "AB",   label: "inclure AB",  animated: true },
  { id: "e-FE-ABn", source: "FE", target: "AB_n", label: "exclure AB" },
  { id: "e-AB-EC",  source: "AB", target: "EC",   label: "inclure EC",  animated: true },
];

const edgeStyle = { stroke: COLORS.muted, strokeWidth: 1.5 };
const optimalEdgeStyle = { stroke: COLORS.accent, strokeWidth: 2 };

const styledBnbEdges = BNB_EDGES.map((e) => ({
  ...e,
  style: e.animated ? optimalEdgeStyle : edgeStyle,
  labelStyle: { fill: COLORS.muted, fontSize: 10, fontFamily: "monospace" },
  labelBgStyle: { fill: COLORS.bg, fillOpacity: 0.8 },
  markerEnd: { type: MarkerType.ArrowClosed, color: e.animated ? COLORS.accent : COLORS.muted },
}));

// ─── Optimal path graph ───────────────────────────────────────────────────────
// Optimal tour: A → E → D → F → C → B → A  (cost 20)
// Positioned in a hexagon
const hex = (i, n, r = 110, cx = 160, cy = 120) => {
  const angle = (2 * Math.PI * i) / n - Math.PI / 2;
  return { x: cx + r * Math.cos(angle), y: cy + r * Math.sin(angle) };
};

const CITIES = ["A", "B", "C", "D", "E", "F"];
const PATH_NODES = CITIES.map((c, i) => ({
  id: `city-${c}`,
  type: "city",
  position: hex(i, 6),
  data: { city: c, isStart: c === "A" },
}));

// Optimal arcs: A→E, E→D, D→F, F→C, C→B, B→A
const OPTIMAL_PATH = [["A","E"],["E","D"],["D","F"],["F","C"],["C","B"],["B","A"]];
const PATH_EDGES = OPTIMAL_PATH.map(([a, b], i) => ({
  id: `path-${a}-${b}`,
  source: `city-${a}`,
  target: `city-${b}`,
  animated: true,
  style: { stroke: COLORS.gold, strokeWidth: 2.5 },
  markerEnd: { type: MarkerType.ArrowClosed, color: COLORS.gold },
  label: `${i + 1}`,
  labelStyle: { fill: COLORS.gold, fontSize: 11, fontWeight: 700, fontFamily: "monospace" },
  labelBgStyle: { fill: COLORS.bg, fillOpacity: 0.85 },
}));

// ─── Main Component ───────────────────────────────────────────────────────────
export default function TSPVisualizer() {
  const proOptions = { hideAttribution: true };

  return (
    <div style={{
      width: "100vw", height: "100vh",
      background: COLORS.bg,
      display: "flex", flexDirection: "column",
      fontFamily: "'JetBrains Mono', monospace",
      color: COLORS.text,
    }}>
      {/* Header */}
      <div style={{
        padding: "14px 28px",
        borderBottom: `1px solid ${COLORS.border}`,
        display: "flex", alignItems: "center", gap: 16,
        background: COLORS.panel,
      }}>
        <div style={{ fontSize: 20, fontWeight: 700, color: COLORS.accent, letterSpacing: 1 }}>
          TSP · Algorithme de Little
        </div>
        <div style={{
          marginLeft: "auto", display: "flex", gap: 20, fontSize: 12, color: COLORS.muted,
        }}>
          <span><span style={{ color: COLORS.gold }}>●</span> Optimal</span>
          <span><span style={{ color: COLORS.accent }}>●</span> Chemin actif</span>
          <span><span style={{ color: COLORS.red }}>●</span> Élagué</span>
          <span><span style={{ color: COLORS.blue }}>●</span> Racine</span>
        </div>
      </div>

      {/* Two panels */}
      <div style={{ flex: 1, display: "flex", overflow: "hidden" }}>

        {/* Left: B&B Tree */}
        <div style={{ flex: 1, borderRight: `1px solid ${COLORS.border}`, display: "flex", flexDirection: "column" }}>
          <div style={{ padding: "10px 20px", borderBottom: `1px solid ${COLORS.border}`, fontSize: 12, color: COLORS.muted, letterSpacing: 1 }}>
            ARBORESCENCE  BRANCH &amp; BOUND
          </div>
          <div style={{ flex: 1 }}>
            <ReactFlow
              nodes={BNB_NODES}
              edges={styledBnbEdges}
              nodeTypes={nodeTypes}
              fitView
              fitViewOptions={{ padding: 0.18 }}
              proOptions={proOptions}
            >
              <Background color={COLORS.border} gap={24} size={1} />
              <Controls style={{ background: COLORS.panel, border: `1px solid ${COLORS.border}` }} />
            </ReactFlow>
          </div>
        </div>

        {/* Right: Optimal path + info */}
        <div style={{ width: 380, display: "flex", flexDirection: "column" }}>
          <div style={{ padding: "10px 20px", borderBottom: `1px solid ${COLORS.border}`, fontSize: 12, color: COLORS.muted, letterSpacing: 1 }}>
            CHEMIN OPTIMAL
          </div>

          {/* Path graph */}
          <div style={{ height: 280, borderBottom: `1px solid ${COLORS.border}` }}>
            <ReactFlow
              nodes={PATH_NODES}
              edges={PATH_EDGES}
              nodeTypes={nodeTypes}
              fitView
              fitViewOptions={{ padding: 0.22 }}
              proOptions={proOptions}
              nodesDraggable={false}
              zoomOnScroll={false}
              panOnDrag={false}
            >
              <Background color={COLORS.border} gap={24} size={1} />
            </ReactFlow>
          </div>

          {/* Solution info */}
          <div style={{ padding: 20, display: "flex", flexDirection: "column", gap: 16 }}>

            {/* Tour */}
            <div style={{ background: COLORS.panel, borderRadius: 10, padding: 14, border: `1px solid ${COLORS.border}` }}>
              <div style={{ fontSize: 11, color: COLORS.muted, marginBottom: 8, letterSpacing: 1 }}>TOURNÉE OPTIMALE</div>
              <div style={{ display: "flex", alignItems: "center", gap: 6, flexWrap: "wrap" }}>
                {["A","E","D","F","C","B","A"].map((c, i, arr) => (
                  <span key={i} style={{ display: "flex", alignItems: "center", gap: 6 }}>
                    <span style={{
                      background: c === "A" ? COLORS.goldDim : COLORS.accentDim,
                      border: `1px solid ${c === "A" ? COLORS.gold : COLORS.accent}`,
                      color: c === "A" ? COLORS.gold : COLORS.accent,
                      borderRadius: 6, padding: "3px 10px", fontWeight: 700, fontSize: 15,
                    }}>{c}</span>
                    {i < arr.length - 1 && <span style={{ color: COLORS.muted, fontSize: 13 }}>→</span>}
                  </span>
                ))}
              </div>
            </div>

            {/* Cost */}
            <div style={{
              background: COLORS.goldDim, border: `1px solid ${COLORS.gold}`,
              borderRadius: 10, padding: 14,
              display: "flex", justifyContent: "space-between", alignItems: "center",
            }}>
              <div>
                <div style={{ fontSize: 11, color: COLORS.gold, opacity: 0.7, letterSpacing: 1 }}>COÛT TOTAL</div>
                <div style={{ fontSize: 36, fontWeight: 700, color: COLORS.gold, lineHeight: 1 }}>20</div>
              </div>
              <div style={{ fontSize: 28 }}>★</div>
            </div>

            {/* Arcs */}
            <div style={{ background: COLORS.panel, borderRadius: 10, padding: 14, border: `1px solid ${COLORS.border}` }}>
              <div style={{ fontSize: 11, color: COLORS.muted, marginBottom: 10, letterSpacing: 1 }}>ARCS SÉLECTIONNÉS</div>
              <div style={{ display: "flex", flexWrap: "wrap", gap: 8 }}>
                {["BD","AE","DF","FE","AB","EC"].map((arc) => (
                  <span key={arc} style={{
                    background: COLORS.accentDim, border: `1px solid ${COLORS.accent}`,
                    color: COLORS.accent, borderRadius: 20, padding: "3px 12px", fontSize: 12, fontWeight: 600,
                  }}>{arc}</span>
                ))}
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}