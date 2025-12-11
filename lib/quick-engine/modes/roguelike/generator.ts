// 最简单版本的「地图生成器」
// 输入：一组题目（Word[]）
// 输出：一组节点（每个节点放 1 道题）

import type { Word } from "@/lib/quick-engine/types/word";
import type { MapNode } from "@/lib/quick-engine/types/node";

export function generateLinearNodesFromWords(words: Word[]): MapNode[] {
  return words.map((word, index) => {
    const node: MapNode = {
      id: `node-${index + 1}`,
      title: `Stage ${index + 1}`,
      order: index + 1,
      words: [word],
    };
    return node;
  });
}
