import { NextRequest, NextResponse } from "next/server";
import { parseTextToWords } from "@/lib/quick-engine/content/parseText";
import { generateLinearNodesFromWords } from "@/lib/quick-engine/modes/roguelike/generator";
import type { Run } from "@/lib/quick-engine/types/run";

import mammoth from "mammoth";
import * as XLSX from "xlsx";

// mammoth / xlsx 依赖 Node 环境
export const runtime = "nodejs";

// -------- 小工具：根据 buffer + 类型，抽出纯文本 --------
async function extractTextFromBuffer(
  arrayBuffer: ArrayBuffer,
  typeHint: string,
  fileName?: string,
): Promise<string> {
  const hint = (typeHint || "").toLowerCase();
  const name = (fileName || "").toLowerCase();

  const isDocx =
    hint.includes(
      "application/vnd.openxmlformats-officedocument.wordprocessingml.document",
    ) || name.endsWith(".docx");

  const isXlsx =
    hint.includes(
      "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet",
    ) || name.endsWith(".xlsx");

  // Node 里 mammoth / xlsx 用 Buffer 最稳妥
  const buffer = Buffer.from(arrayBuffer);

  if (isDocx) {
    const { value } = await mammoth.extractRawText({ buffer });
    return value || "";
  }

  if (isXlsx) {
    const workbook = XLSX.read(buffer, { type: "buffer" });
    const lines: string[] = [];

    workbook.SheetNames.forEach((sheetName) => {
      const sheet = workbook.Sheets[sheetName];
      if (!sheet) return;

      const rows: any[][] = XLSX.utils.sheet_to_json(sheet, {
        header: 1,
        defval: "",
      });

      rows.forEach((row) => {
        const line = row
          .map((cell) => String(cell || "").trim())
          .filter(Boolean)
          .join(" ");
        if (line) lines.push(line);
      });
    });

    return lines.join("\n");
  }

  // 其余一律按 UTF-8 文本解码（txt、markdown 等）
  return new TextDecoder("utf-8").decode(arrayBuffer);
}

export async function POST(req: NextRequest) {
  try {
    const contentType = req.headers.get("content-type") || "";
    let text = "";

    // ---------- 情况 1：multipart/form-data（Thunder / 前端用 FormData 上传） ----------
    if (contentType.startsWith("multipart/form-data")) {
      const formData = await req.formData();

      // 找到第一个 File
      let file: File | null = null;
      for (const value of formData.values()) {
        if (value instanceof File) {
          file = value;
          break;
        }
      }

      if (!file) {
        return NextResponse.json(
          { error: "没有找到上传文件（form-data 中缺少文件字段）。" },
          { status: 400 },
        );
      }

      const arrayBuffer = await file.arrayBuffer();
      text = await extractTextFromBuffer(arrayBuffer, file.type, file.name);
    } else {
      // ---------- 情况 2：非 multipart（前端直接发二进制 / 文本） ----------
      if (contentType.startsWith("text/")) {
        // 纯文本：直接 read text
        text = await req.text();
      } else {
        const arrayBuffer = await req.arrayBuffer();
        text = await extractTextFromBuffer(arrayBuffer, contentType);
      }
    }

    if (!text || !text.trim()) {
      return NextResponse.json(
        { error: "内容是空的，请提供至少一行文本。" },
        { status: 400 },
      );
    }

    // ---------- 引擎核心：文本 -> 题目 -> 地图 ----------
    const words = parseTextToWords(text);
    const nodes = generateLinearNodesFromWords(words);

    const run: Run = {
      id: `run-${Date.now()}`,
      title: "Run from uploaded content",
      nodes,
    };

    return NextResponse.json(run);
  } catch (error) {
    console.error("upload route error:", error);
    return NextResponse.json(
      { error: "Internal server error in upload route." },
      { status: 500 },
    );
  }
}
