// 地图上的一个「节点」（一小关）
// 暂时做最简单版本：每个节点只放几道题

import type { Word } from "./word";

export type NodeId = string;

export interface MapNode {
  id: NodeId;       // 节点编号，比如 "node-1"
  title: string;    // 节点标题，比如 "Stage 1"
  order: number;    // 在地图里的顺序：1、2、3...

  // 这一关里包含的题目列表
  words: Word[];
}
