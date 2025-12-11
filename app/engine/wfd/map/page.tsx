"use client";

import React, { useEffect, useRef, useState } from "react";
import { useRouter, useSearchParams } from "next/navigation";

type MapNode = {
  id: string;
  x: number; // 百分比位置
  y: number; // 百分比位置
  boss: boolean;
};

type MapEdge = {
  from: string;
  to: string;
};

type Row = {
  y: number;
  xs: number[];
  boss?: boolean;
};

const rows: Row[] = [
  { y: 93, xs: [20, 40, 60, 80] },
  { y: 84, xs: [18, 38, 55, 76] },
  { y: 75, xs: [14, 30, 50, 68, 84] },
  { y: 66, xs: [26, 48, 72] },
  { y: 57, xs: [15, 34, 53, 69, 86] },
  { y: 48, xs: [22, 44, 63, 80] },
  { y: 39, xs: [30, 51, 73] },
  { y: 30, xs: [24, 46, 68] },
  { y: 21, xs: [38, 58] },
  { y: 12, xs: [48], boss: true },
];

type MapGraph = {
  nodes: MapNode[];
  edges: MapEdge[];
  childrenMap: Record<string, string[]>;
  initialReachableIds: string[];
};

function buildGraph(sourceRows: Row[]): MapGraph {
  const nodes: MapNode[] = [];
  const edges: MapEdge[] = [];
  let idCounter = 1;

  // 节点
  sourceRows.forEach((row) => {
    row.xs.forEach((x) => {
      nodes.push({
        id: "n" + idCounter++,
        x,
        y: row.y,
        boss: !!row.boss,
      });
    });
  });

  // 边（保持你原来的随机连线逻辑）
  for (let i = 1; i < sourceRows.length; i++) {
    const cur = nodes.filter((n) => n.y === sourceRows[i].y);
    const prev = nodes.filter((n) => n.y === sourceRows[i - 1].y);

    // 当前行每个节点至少连上一行最近的一个
    cur.forEach((c) => {
      const sorted = prev
        .map((p) => ({ p, dist: Math.abs(p.x - c.x) }))
        .sort((a, b) => a.dist - b.dist);

      if (sorted[0]) {
        edges.push({ from: sorted[0].p.id, to: c.id });
      }

      if (sorted[1] && sorted[1].dist < 20 && Math.random() < 0.5) {
        edges.push({ from: sorted[1].p.id, to: c.id });
      }
    });

    // 确保上一行每个节点至少有一条出去的边
    prev.forEach((p) => {
      const hasOut = edges.some((e) => e.from === p.id);
      if (!hasOut) {
        const closest = cur
          .map((c) => ({ c, dist: Math.abs(c.x - p.x) }))
          .sort((a, b) => a.dist - b.dist)[0];
        if (closest) {
          edges.push({ from: p.id, to: closest.c.id });
        }
      }
    });
  }

  const childrenMap: Record<string, string[]> = {};
  edges.forEach((e) => {
    if (!childrenMap[e.from]) childrenMap[e.from] = [];
    childrenMap[e.from].push(e.to);
  });

  const bottomRowY = sourceRows[0].y;
  const bottomRowNodes = nodes.filter((n) => n.y === bottomRowY);
  const initialReachableIds = bottomRowNodes.map((n) => n.id);

  return { nodes, edges, childrenMap, initialReachableIds };
}

function getRowIndex(node: MapNode): number {
  return rows.findIndex((r) => r.y === node.y);
}

function getNodesInRow(nodes: MapNode[], rowIndex: number): MapNode[] {
  const row = rows[rowIndex];
  if (!row) return [];
  return nodes.filter((n) => n.y === row.y);
}

const maxRowIndex = rows.length - 1;

// ------- 状态 & 序列化 -------

type MapState = {
  graph: MapGraph;
  currentRow: number;
  selectedByRow: Record<number, string | null>;
  reachable: Set<string>;
  visited: Set<string>;
  activeEdges: Set<string>; // "from-to"
};

type SerializedMapState = {
  graph: MapGraph;
  currentRow: number;
  selectedByRow: Record<number, string | null>;
  reachable: string[];
  visited: string[];
  activeEdges: string[];
};

function serializeState(state: MapState): SerializedMapState {
  return {
    graph: state.graph,
    currentRow: state.currentRow,
    selectedByRow: state.selectedByRow,
    reachable: Array.from(state.reachable),
    visited: Array.from(state.visited),
    activeEdges: Array.from(state.activeEdges),
  };
}

function deserializeState(data: SerializedMapState): MapState {
  return {
    graph: data.graph,
    currentRow: data.currentRow,
    selectedByRow: data.selectedByRow,
    reachable: new Set(data.reachable),
    visited: new Set(data.visited),
    activeEdges: new Set(data.activeEdges),
  };
}

function createInitialState(): MapState {
  const graph = buildGraph(rows);
  return {
    graph,
    currentRow: 0,
    selectedByRow: {},
    reachable: new Set(graph.initialReachableIds),
    visited: new Set(),
    activeEdges: new Set(),
  };
}

// 纯函数：从某个节点“往上走一层”
function advanceFromNode(
  prev: MapState,
  node: MapNode,
  rowIndex: number,
  parentId: string | null
): MapState {
  const selectedByRow = { ...prev.selectedByRow, [rowIndex]: node.id };

  const visited = new Set(prev.visited);
  visited.add(node.id);

  const activeEdges = new Set(prev.activeEdges);
  if (parentId) {
    activeEdges.add(`${parentId}-${node.id}`);
  }

  const nextRow = rowIndex + 1;
  if (nextRow > maxRowIndex) {
    // 已经是最顶层（Boss），没有下一层了
    return {
      ...prev,
      selectedByRow,
      visited,
      activeEdges,
      currentRow: rowIndex,
      reachable: new Set(), // 没有下一层可选节点了
    };
  }

  const childIds = prev.graph.childrenMap[node.id] ?? [];
  const nextRowNodes = getNodesInRow(prev.graph.nodes, nextRow).filter((n) =>
    childIds.includes(n.id)
  );
  const reachable = new Set(nextRowNodes.map((n) => n.id));

  return {
    ...prev,
    selectedByRow,
    visited,
    activeEdges,
    currentRow: nextRow,
    reachable,
  };
}

// ================== 组件 ==================

export default function WfdMapPage() {
  const [hp] = useState(3);

  const router = useRouter();
  const searchParams = useSearchParams();
  const mode = searchParams.get("mode") ?? "all";

  const storageKey = `quick-engine-wfd-map-${mode}`;

  const mapRef = useRef<HTMLDivElement | null>(null);
  const svgRef = useRef<SVGSVGElement | null>(null);

  const [state, setState] = useState<MapState | null>(null);

  // 初次挂载：从 localStorage 读地图状态，没有就新建一张图
  useEffect(() => {
    if (typeof window === "undefined") return;

    const raw = window.localStorage.getItem(storageKey);
    if (raw) {
      try {
        const parsed = JSON.parse(raw) as SerializedMapState;
        setState(deserializeState(parsed));
        return;
      } catch (err) {
        console.error("Failed to parse map state, recreate.", err);
      }
    }

    const initial = createInitialState();
    setState(initial);
    window.localStorage.setItem(storageKey, JSON.stringify(serializeState(initial)));
  }, [storageKey]);

  // 每次 state 变化都保存一份存档
  useEffect(() => {
    if (!state) return;
    if (typeof window === "undefined") return;
    const serialized = serializeState(state);
    window.localStorage.setItem(storageKey, JSON.stringify(serialized));
  }, [state, storageKey]);

  // 画线
  useEffect(() => {
    if (!state) return;
    const { graph, activeEdges } = state;
    const { nodes, edges } = graph;

    const mapEl = mapRef.current;
    const svgEl = svgRef.current;
    if (!mapEl || !svgEl) return;

    const drawLines = () => {
      const w = mapEl.clientWidth;
      const h = mapEl.clientHeight;

      while (svgEl.firstChild) svgEl.removeChild(svgEl.firstChild);

      edges.forEach((e) => {
        const from = nodes.find((n) => n.id === e.from);
        const to = nodes.find((n) => n.id === e.to);
        if (!from || !to) return;

        const key = `${e.from}-${e.to}`;
        const isActive = activeEdges.has(key);

        const line = document.createElementNS(
          "http://www.w3.org/2000/svg",
          "line"
        );
        line.setAttribute("x1", ((from.x / 100) * w).toString());
        line.setAttribute("y1", ((from.y / 100) * h).toString());
        line.setAttribute("x2", ((to.x / 100) * w).toString());
        line.setAttribute("y2", ((to.y / 100) * h).toString());
        line.setAttribute("class", isActive ? "edge edge-active" : "edge");
        svgEl.appendChild(line);
      });
    };

    drawLines();
    window.addEventListener("resize", drawLines);
    return () => window.removeEventListener("resize", drawLines);
  }, [state]);

  if (!state) {
    // 简单占位，防止第一次渲染报错
    return (
      <main
        style={{
          margin: 0,
          height: "100vh",
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
          background: "#111",
          color: "#fff",
        }}
      >
        Loading map...
      </main>
    );
  }

  const { graph, currentRow, selectedByRow, reachable, visited, activeEdges } = state;
  const { nodes } = graph;

  // 点击节点：视为“这关通关”，先在地图内推进，再进入 play
  const handleNodeClick = (node: MapNode) => {
    const rowIndex = getRowIndex(node);
    if (rowIndex !== currentRow) return;
    if (!reachable.has(node.id)) return;

    const parentId = rowIndex > 0 ? selectedByRow[rowIndex - 1] ?? null : null;

    const newState = advanceFromNode(state, node, rowIndex, parentId);
    setState(newState);

    // 地图进度已经更新并写入 localStorage，去 play 页
    router.push(`/engine/wfd/play?mode=${mode}&node=${node.id}`);
  };

  // R：彻底重开一局 + 换一张新地图
  const resetMap = () => {
    const fresh = createInitialState();
    setState(fresh);
    if (typeof window !== "undefined") {
      window.localStorage.setItem(storageKey, JSON.stringify(serializeState(fresh)));
    }
  };

  return (
    <main
      style={{
        margin: 0,
        height: "100vh",
        display: "flex",
        alignItems: "center",
        justifyContent: "center",
        background: "#111",
      }}
    >
      <div className="map" ref={mapRef}>
        <div className="hp-bar">
          ❤️ x{hp}
          <span style={{ marginLeft: 8, fontSize: 12 }}>mode: {mode}</span>
        </div>

        {/* 连线层 */}
        <svg ref={svgRef} />

        {/* 节点层 */}
        {nodes.map((n) => {
          const rowIndex = getRowIndex(n);
          const isVisited = visited.has(n.id);
          const isCurrentRow = rowIndex === currentRow;
          const hasChosenInRow = selectedByRow[rowIndex] != null;
          const isChosen = selectedByRow[rowIndex] === n.id;
          const isReachable = reachable.has(n.id);

          let cls = "node";
          if (n.boss) cls += " boss";

          if (isChosen) {
            cls += " node-chosen";
          } else if (isVisited) {
            cls += " node-visited";
          } else if (isCurrentRow && isReachable) {
            cls += " node-active";
          } else if (rowIndex < currentRow || hasChosenInRow) {
            cls += " node-disabled";
          } else {
            cls += " node-future";
          }

          return (
            <div
              key={n.id}
              className={cls}
              style={{ left: `${n.x}%`, top: `${n.y}%` }}
              onClick={() => handleNodeClick(n)}
            />
          );
        })}

        <div className="foot">
          <button type="button" onClick={resetMap}>
            R
          </button>
          <button type="button" data-map="1">
            1
          </button>
          <button type="button" data-map="2" className="locked">
            2
          </button>
          <button type="button" data-map="3" className="locked">
            3
          </button>
        </div>
      </div>
    </main>
  );
}
