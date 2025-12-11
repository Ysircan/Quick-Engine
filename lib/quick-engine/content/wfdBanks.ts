// lib/quick-engine/content/wfdBanks.ts
import fs from "fs";
import path from "path";

export type WfdWord = {
  id: string;
  text: string;
  bank: "all" | "function" | "content"; // 来自哪个文件
  frequency?: number;                   // 如果你的 txt 有次数，就填，没有就为空
};

/** 读取某个 txt 文件，转成 WfdWord[] */
function loadTxtFile(
  relativePath: string,
  bank: WfdWord["bank"],
  idPrefix: string,
): WfdWord[] {
  const filePath = path.join(process.cwd(), relativePath);
  const raw = fs.readFileSync(filePath, "utf-8");

  const lines = raw
    .split("\n")
    .map((l) => l.trim())
    .filter(Boolean);

  return lines.map((line, index) => {
    // 兼容两种格式：
    // 1) "word"
    // 2) "word   123"
    const [text, freqStr] = line.split(/\s+/);
    const frequency = freqStr ? Number(freqStr) || undefined : undefined;

    return {
      id: `${idPrefix}-${index + 1}`,
      text,
      bank,
      frequency,
    };
  });
}

// 三个词库分别加载
export const WFD_ALL_BANK: WfdWord[] = loadTxtFile(
  "data/wfd/wfd_all.txt",
  "all",
  "wfd-all",
);

export const WFD_FUNCTION_BANK: WfdWord[] = loadTxtFile(
  "data/wfd/wfd_function.txt",
  "function",
  "wfd-func",
);

export const WFD_CONTENT_BANK: WfdWord[] = loadTxtFile(
  "data/wfd/wfd_content.txt",
  "content",
  "wfd-cont",
);

// 一个总的合集（以后给“混合模式”用）
export const WFD_BANK_ALL_MIXED: WfdWord[] = [
  ...WFD_FUNCTION_BANK,
  ...WFD_CONTENT_BANK,
];
