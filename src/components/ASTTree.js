import React, { useEffect, useRef } from "react";

const NODE_COLORS = {
  BinaryOp: { bg: "#EEF2FF", border: "#818CF8", text: "#3730A3" },
  FunctionCall: { bg: "#ECFDF5", border: "#34D399", text: "#065F46" },
  Number: { bg: "#FFF7ED", border: "#FB923C", text: "#9A3412" },
  Variable: { bg: "#FDF4FF", border: "#C084FC", text: "#6B21A8" },
  UnaryOp: { bg: "#FFF1F2", border: "#FB7185", text: "#9F1239" },
  Group: { bg: "#F0F9FF", border: "#38BDF8", text: "#0369A1" },
};

function TreeNode({ node, x, y, isRoot }) {
  const col = NODE_COLORS[node.type] || NODE_COLORS.Number;
  const w = 64, h = 36, r = 8;

  return (
    <g className={`ast-node ${isRoot ? "ast-root" : ""}`} style={{ "--delay": `${node._delay || 0}s` }}>
      <rect
        x={x - w / 2} y={y - h / 2}
        width={w} height={h} rx={r}
        fill={col.bg} stroke={col.border} strokeWidth={1.5}
      />
      <text
        x={x} y={y + 1}
        textAnchor="middle" dominantBaseline="central"
        fontSize={13} fontWeight={600} fill={col.text}
        fontFamily="'DM Mono', monospace"
      >
        {node.label.length > 7 ? node.label.slice(0, 7) + "…" : node.label}
      </text>
    </g>
  );
}

function layoutTree(node, x, y, spread) {
  node._x = x;
  node._y = y;
  if (!node.children || node.children.length === 0) return;
  const n = node.children.length;
  const childSpread = spread * 0.62;
  node.children.forEach((child, i) => {
    const offset = n === 1 ? 0 : ((i / (n - 1)) - 0.5) * spread;
    layoutTree(child, x + offset, y + 80, childSpread);
  });
}

function assignDelays(node, delay = 0, inc = 0.06) {
  node._delay = delay;
  (node.children || []).forEach((c, i) => assignDelays(c, delay + inc * (i + 1), inc));
}

function collectEdges(node, edges = []) {
  (node.children || []).forEach(child => {
    edges.push({ x1: node._x, y1: node._y, x2: child._x, y2: child._y });
    collectEdges(child, edges);
  });
  return edges;
}

function collectNodes(node, nodes = [], isRoot = false) {
  nodes.push({ node, isRoot });
  (node.children || []).forEach(c => collectNodes(c, nodes, false));
  return nodes;
}

function getBounds(nodes) {
  const halfW = 32;
  const halfH = 18;
  let minX = Infinity;
  let maxX = -Infinity;
  let minY = Infinity;
  let maxY = -Infinity;

  nodes.forEach(({ node }) => {
    minX = Math.min(minX, node._x - halfW);
    maxX = Math.max(maxX, node._x + halfW);
    minY = Math.min(minY, node._y - halfH);
    maxY = Math.max(maxY, node._y + halfH);
  });

  return { minX, maxX, minY, maxY };
}

function shiftNodes(nodes, dx, dy) {
  nodes.forEach(({ node }) => {
    node._x += dx;
    node._y += dy;
  });
}

function treeHeight(node) {
  if (!node.children || node.children.length === 0) return 1;
  return 1 + Math.max(...node.children.map(treeHeight));
}

function treeWidth(node) {
  if (!node.children || node.children.length === 0) return 1;
  return node.children.reduce((s, c) => s + treeWidth(c), 0);
}

export default function ASTTree({ tree }) {
  if (!tree) return null;

  const scrollRef = useRef(null);

  const h = treeHeight(tree);
  const w = treeWidth(tree);
  const svgWGuess = Math.max(700, w * 90);
  const svgHGuess = Math.max(360, h * 80 + 60);
  const padX = 56;
  const padY = 44;
  const rootX = svgWGuess / 2;
  const rootY = 40;
  const spread = Math.min(svgWGuess * 0.8, w * 80);

  layoutTree(tree, rootX, rootY, spread);
  assignDelays(tree);
  const nodes = collectNodes(tree, [], true);

  const b = getBounds(nodes);
  const fitW = Math.ceil((b.maxX - b.minX) + padX * 2);
  const fitH = Math.ceil((b.maxY - b.minY) + padY * 2);
  const svgW = Math.max(760, fitW);
  const svgH = Math.max(svgHGuess, fitH);

  // Keep entire tree inside canvas and center it horizontally.
  const dx = (padX - b.minX) + (svgW - fitW) / 2;
  const dy = (padY - b.minY);
  shiftNodes(nodes, dx, dy);

  const edges = collectEdges(tree);

  useEffect(() => {
    const el = scrollRef.current;
    if (!el) return;
    if (el.scrollWidth > el.clientWidth) {
      el.scrollLeft = (el.scrollWidth - el.clientWidth) / 2;
    }
  }, [tree, svgW, svgH]);

  return (
    <div className="ast-scroll" ref={scrollRef}>
      <svg width={svgW} height={svgH} className="ast-svg">
        <defs>
          <marker id="arrowhead" markerWidth="8" markerHeight="8" refX="6" refY="3" orient="auto">
            <path d="M0,0 L0,6 L8,3 z" fill="#C4C4C4" />
          </marker>
        </defs>
        {edges.map((e, i) => (
          <line key={i}
            x1={e.x1} y1={e.y1 + 18} x2={e.x2} y2={e.y2 - 18}
            stroke="#D1D5DB" strokeWidth={1.5}
            markerEnd="url(#arrowhead)"
            className="ast-edge"
            style={{ "--delay": `${i * 0.04}s` }}
          />
        ))}
        {nodes.map(({ node, isRoot }, i) => (
          <TreeNode key={node.id} node={node} x={node._x} y={node._y} isRoot={isRoot && i === 0} />
        ))}
      </svg>
      <div className="ast-legend">
        {Object.entries(NODE_COLORS).map(([type, col]) => (
          <span key={type} className="legend-item" style={{ borderColor: col.border, color: col.text, background: col.bg }}>
            {type}
          </span>
        ))}
      </div>
    </div>
  );
}