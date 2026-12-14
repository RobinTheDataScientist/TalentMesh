import React, { useMemo, useState } from "react";
import { AnyGraphNode, GraphEdge, NodeType, Subgraph } from "../types";

interface ColumnGraphProps {
  subgraph: Subgraph;
  selectedId: string | null;
  onSelectNode: (node: AnyGraphNode | null) => void;
  isEgoMode: boolean;
  onBackToMatches: () => void;
  peopleColumnLabel?: string;
}

interface PositionedNode {
  node: AnyGraphNode;
  x: number;
  y: number;
  width: number;
  height: number;
  colIndex: number;
}

const TYPE_ACCENTS: Record<
  NodeType,
  { stroke: string; fill: string; badgeBg: string; badgeText: string; tag: string }
> = {
  Demand: {
    stroke: "#b45309",
    fill: "#ffffff",
    badgeBg: "#fef3c7",
    badgeText: "#92400e",
    tag: "Role"
  },
  Skill: {
    stroke: "#047857",
    fill: "#ffffff",
    badgeBg: "#d1fae5",
    badgeText: "#065f46",
    tag: "Skill"
  },
  Employee: {
    stroke: "#1d4ed8",
    fill: "#ffffff",
    badgeBg: "#dbeafe",
    badgeText: "#1e40af",
    tag: "Person"
  },
  Project: {
    stroke: "#6d28d9",
    fill: "#ffffff",
    badgeBg: "#ede9fe",
    badgeText: "#5b21b6",
    tag: "Project"
  },
  Domain: {
    stroke: "#be123c",
    fill: "#ffffff",
    badgeBg: "#ffe4e6",
    badgeText: "#9f1239",
    tag: "Industry"
  },
  Certification: {
    stroke: "#0369a1",
    fill: "#ffffff",
    badgeBg: "#e0f2fe",
    badgeText: "#075985",
    tag: "Cert"
  }
};

export const ColumnGraph: React.FC<ColumnGraphProps> = ({
  subgraph,
  selectedId,
  onSelectNode,
  isEgoMode,
  onBackToMatches,
  peopleColumnLabel = "Matched People"
}) => {
  const colHeaders = ["Open Roles", "Skills", peopleColumnLabel, "Projects & Industries"];
  const [hoveredId, setHoveredId] = useState<string | null>(null);
  const [zoom, setZoom] = useState<number>(1.1);

  const layout = useMemo(() => {
    const colBuckets: AnyGraphNode[][] = [[], [], [], []];

    subgraph.nodes.forEach((n) => {
      if (n.type === "Demand") colBuckets[0].push(n);
      else if (n.type === "Skill") colBuckets[1].push(n);
      else if (n.type === "Employee") colBuckets[2].push(n);
      else colBuckets[3].push(n);
    });

    // Keep ordering clean and deterministic
    colBuckets[1].sort((a, b) => Number(Boolean(b.isRequired)) - Number(Boolean(a.isRequired)));
    colBuckets[2].sort((a, b) => (b.matchScore || 0) - (a.matchScore || 0));

    const colX = [36, 286, 536, 786];
    const cardW = 196;
    const cardH = 50;
    const rowGap = 18;
    const topPad = 56;

    const maxRows = Math.max(1, ...colBuckets.map((b) => b.length));
    const svgWidth = 1020;
    const svgHeight = Math.max(500, topPad + maxRows * (cardH + rowGap) + 32);

    const posMap = new Map<string, PositionedNode>();
    const positioned: PositionedNode[] = [];

    colBuckets.forEach((bucket, cIdx) => {
      const totalColH = bucket.length * cardH + Math.max(0, bucket.length - 1) * rowGap;
      const startY = Math.max(topPad, (svgHeight - totalColH + topPad * 0.4) / 2);

      bucket.forEach((node, rIdx) => {
        const item: PositionedNode = {
          node,
          x: colX[cIdx],
          y: startY + rIdx * (cardH + rowGap),
          width: cardW,
          height: cardH,
          colIndex: cIdx
        };
        posMap.set(node.id, item);
        positioned.push(item);
      });
    });

    const validEdges = subgraph.edges.filter(
      (e) => posMap.has(e.source) && posMap.has(e.target)
    );

    const adjMap = new Map<string, Set<string>>();
    positioned.forEach((p) => adjMap.set(p.node.id, new Set()));
    validEdges.forEach((e) => {
      adjMap.get(e.source)?.add(e.target);
      adjMap.get(e.target)?.add(e.source);
    });

    return {
      positioned,
      posMap,
      validEdges,
      adjMap,
      colX,
      cardW,
      svgWidth,
      svgHeight
    };
  }, [subgraph]);

  const activeId = hoveredId || selectedId;
  const activeNeighbors = activeId ? layout.adjMap.get(activeId) : null;

  const renderEdgePath = (e: GraphEdge) => {
    const a = layout.posMap.get(e.source);
    const b = layout.posMap.get(e.target);
    if (!a || !b) return null;

    let x1: number, y1: number, x2: number, y2: number;
    if (a.colIndex < b.colIndex) {
      x1 = a.x + a.width;
      y1 = a.y + a.height / 2;
      x2 = b.x;
      y2 = b.y + b.height / 2;
    } else if (a.colIndex > b.colIndex) {
      x1 = b.x + b.width;
      y1 = b.y + b.height / 2;
      x2 = a.x;
      y2 = a.y + a.height / 2;
    } else {
      // Same-column connection (e.g. related skill to required skill)
      x1 = a.x + a.width;
      y1 = a.y + a.height / 2;
      x2 = b.x + b.width;
      y2 = b.y + b.height / 2;
    }

    const dx = Math.abs(x2 - x1);
    const curveOffset = a.colIndex === b.colIndex ? 44 : Math.max(42, dx * 0.45);
    const d =
      a.colIndex === b.colIndex
        ? `M ${x1} ${y1} C ${x1 + curveOffset} ${y1}, ${x2 + curveOffset} ${y2}, ${x2} ${y2}`
        : `M ${x1} ${y1} C ${x1 + curveOffset} ${y1}, ${x2 - curveOffset} ${y2}, ${x2} ${y2}`;

    const touchesActive = activeId && (e.source === activeId || e.target === activeId);
    const dimmed = Boolean(activeId && !touchesActive);
    const isBridge =
      e.kind === "bridge" || e.type === "SUBSKILL_OF" || e.type === "RELATED_TO";

    const stroke = dimmed
      ? "#cbd5e1"
      : isBridge
      ? "#0d9488"
      : e.kind === "domain"
      ? "#be123c"
      : touchesActive || e.highlight
      ? "#1d4ed8"
      : "#94a3b8";

    return (
      <g key={e.id} className="svg-edge-group">
        <path
          d={d}
          fill="none"
          stroke={stroke}
          strokeWidth={touchesActive ? 2.6 : e.highlight ? 2 : 1.35}
          strokeDasharray={isBridge ? "6 4" : undefined}
          opacity={dimmed ? 0.25 : touchesActive ? 1 : 0.78}
          className={touchesActive ? "edge-active-flow" : undefined}
        />
        {touchesActive && !dimmed && (
          <g transform={`translate(${(x1 + x2) / 2 + (a.colIndex === b.colIndex ? 24 : 0)}, ${(y1 + y2) / 2})`}>
            <rect
              x={-42}
              y={-9}
              width={84}
              height={18}
              rx={4}
              fill="#0f172a"
            />
            <text
              textAnchor="middle"
              dominantBaseline="central"
              fill="#ffffff"
              fontSize={9.5}
              fontWeight={600}
            >
              {e.type.replace("_SKILL", "").toLowerCase().replace(/_/g, " ")}
            </text>
          </g>
        )}
      </g>
    );
  };

  return (
    <div className="column-graph-shell">
      <div className="graph-toolbar">
        <div className="graph-toolbar-group">
          <span className="graph-mode-pill">Column Map</span>
          {isEgoMode && (
            <button className="btn btn-sm btn-primary" onClick={onBackToMatches}>
              Back to role matches
            </button>
          )}
        </div>

        <div className="graph-toolbar-group">
          <button
            className="btn btn-sm btn-quiet"
            onClick={() => setZoom((z) => Math.max(0.7, Number((z - 0.1).toFixed(2))))}
            title="Zoom out"
          >
            -
          </button>
          <button
            className="btn btn-sm btn-quiet"
            onClick={() => setZoom(1.1)}
            title="Reset zoom to 110%"
          >
            {Math.round(zoom * 100)}%
          </button>
          <button
            className="btn btn-sm btn-quiet"
            onClick={() => setZoom((z) => Math.min(1.6, Number((z + 0.1).toFixed(2))))}
            title="Zoom in"
          >
            +
          </button>
        </div>
      </div>

      <div className="column-graph-scroll" onClick={() => onSelectNode(null)}>
        <svg
          width={layout.svgWidth * zoom}
          height={layout.svgHeight * zoom}
          viewBox={`0 0 ${layout.svgWidth} ${layout.svgHeight}`}
          className="column-graph-svg"
        >
          {/* Column Headers */}
          {layout.colX.map((cx, i) => (
            <g key={colHeaders[i]}>
              <rect
                x={cx}
                y={14}
                width={layout.cardW}
                height={26}
                rx={6}
                fill="#e2e8f0"
              />
              <text
                x={cx + layout.cardW / 2}
                y={27}
                textAnchor="middle"
                dominantBaseline="central"
                fill="#0f172a"
                fontSize={11}
                fontWeight={700}
                letterSpacing="0.03em"
              >
                {colHeaders[i].toUpperCase()}
              </text>
            </g>
          ))}

          {/* Edges */}
          <g>{layout.validEdges.map((e) => renderEdgePath(e))}</g>

          {/* Static Node Cards */}
          {layout.positioned.map(({ node, x, y, width, height }) => {
            const style = TYPE_ACCENTS[node.type] || TYPE_ACCENTS.Skill;
            const isActive = activeId === node.id;
            const isNeighbor = Boolean(activeNeighbors && activeNeighbors.has(node.id));
            const dimmed = Boolean(activeId && !isActive && !isNeighbor);
            const borderColor = node.isAdjacent ? "#0f766e" : style.stroke;

            const subLabel =
              node.type === "Employee"
                ? node.role
                : node.type === "Demand"
                ? node.client || "Open Role"
                : node.type === "Skill"
                ? node.isAdjacent
                  ? "Related skill"
                  : node.category
                : node.type === "Project"
                ? node.client
                : node.type === "Domain"
                ? "Industry"
                : "Certification";

            return (
              <g
                key={node.id}
                transform={`translate(${x}, ${y})`}
                className="svg-node-card"
                style={{ opacity: dimmed ? 0.28 : 1, cursor: "pointer" }}
                onMouseEnter={() => setHoveredId(node.id)}
                onMouseLeave={() => setHoveredId(null)}
                onClick={(ev) => {
                  ev.stopPropagation();
                  onSelectNode(node);
                }}
              >
                {/* Drop shadow for high-contrast visibility */}
                <rect
                  x={0}
                  y={2}
                  width={width}
                  height={height}
                  rx={8}
                  fill="rgba(15, 23, 42, 0.08)"
                />
                <rect
                  x={0}
                  y={0}
                  width={width}
                  height={height}
                  rx={8}
                  fill={isActive || node.isFocused ? "#f8fafc" : style.fill}
                  stroke={isActive ? "#0f172a" : borderColor}
                  strokeWidth={isActive || node.isFocused || node.isRoot ? 2.4 : 1.5}
                  strokeDasharray={node.isAdjacent ? "5 3" : undefined}
                />
                {/* Left color bar */}
                <rect
                  x={0}
                  y={0}
                  width={6}
                  height={height}
                  rx={3}
                  fill={borderColor}
                />

                {/* Primary Title */}
                <text
                  x={14}
                  y={18}
                  fill="#0f172a"
                  fontSize={12}
                  fontWeight={700}
                >
                  {node.label.length > 20 ? node.label.slice(0, 19) + "…" : node.label}
                </text>

                {/* Subtitle */}
                <text
                  x={14}
                  y={35}
                  fill="#475569"
                  fontSize={10.5}
                  fontWeight={500}
                >
                  {subLabel.length > 23 ? subLabel.slice(0, 22) + "…" : subLabel}
                </text>

                {/* Score or Type Pill on right */}
                {node.type === "Employee" && node.matchScore != null ? (
                  <g transform={`translate(${width - 42}, 13)`}>
                    <rect
                      width={34}
                      height={20}
                      rx={5}
                      fill={node.matchScore >= 75 ? "#047857" : "#1d4ed8"}
                    />
                    <text
                      x={17}
                      y={10}
                      textAnchor="middle"
                      dominantBaseline="central"
                      fill="#ffffff"
                      fontSize={10}
                      fontWeight={700}
                    >
                      {node.matchScore}%
                    </text>
                  </g>
                ) : (
                  <g transform={`translate(${width - 44}, 14)`}>
                    <rect
                      width={36}
                      height={18}
                      rx={4}
                      fill={node.isAdjacent ? "#ccfbf1" : style.badgeBg}
                    />
                    <text
                      x={18}
                      y={9}
                      textAnchor="middle"
                      dominantBaseline="central"
                      fill={node.isAdjacent ? "#0f766e" : style.badgeText}
                      fontSize={9}
                      fontWeight={700}
                    >
                      {node.isAdjacent ? "Hop" : style.tag}
                    </text>
                  </g>
                )}
              </g>
            );
          })}
        </svg>
      </div>

      <div className="graph-legend">
        <span className="legend-item">
          <span className="legend-dot" style={{ background: "#b45309" }} /> Role
        </span>
        <span className="legend-item">
          <span className="legend-dot" style={{ background: "#047857" }} /> Direct skill
        </span>
        <span className="legend-item">
          <span className="legend-dot" style={{ background: "#0f766e" }} /> Related skill
        </span>
        <span className="legend-item">
          <span className="legend-dot" style={{ background: "#1d4ed8" }} /> Person
        </span>
        <span className="legend-item">
          <span className="legend-dot" style={{ background: "#6d28d9" }} /> Project
        </span>
        <span className="legend-item">
          <span className="legend-dot" style={{ background: "#be123c" }} /> Industry
        </span>
      </div>
    </div>
  );
};
