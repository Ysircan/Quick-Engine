// 把一段纯文本，按「每一行 = 一道题」的规则，变成 Word[]

import type { Word } from "@/lib/quick-engine/types/word";

export function parseTextToWords(rawText: string): Word[] {
  // 按换行符拆成一行一行
  const lines = rawText.split(/\r?\n/);

  let counter = 1;

  return lines
    .map((line) => line.trim())        // 去掉首尾空格
    .filter((line) => line.length > 0) // 去掉空行
    .map((line) => {
      const word: Word = {
        id: `w-${counter++}`,   // w-1, w-2, w-3...
        text: line,             // 每一行的文本
        // 下面这些字段暂时先留空，将来再填
        audioUrl: undefined,
        translation: undefined,
        note: undefined,
        tags: [],
      };
      return word;
    });
}
