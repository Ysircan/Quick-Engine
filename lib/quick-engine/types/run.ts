// 一整局「闯关地图」

import type { MapNode } from "./node";

export interface Run {
  id: string;          // 这局的编号，比如 "run-20251209-001"
  title: string;       // 这局的名字，比如 "Demo Run from Upload"

  // 这一局包含的所有节点（关卡）
  nodes: MapNode[];
}
