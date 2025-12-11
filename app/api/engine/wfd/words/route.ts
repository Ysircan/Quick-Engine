import { NextResponse } from "next/server";
import {
  WFD_ALL_BANK,
  WFD_FUNCTION_BANK,
  WFD_CONTENT_BANK,
} from "@/lib/quick-engine/content/wfdBanks";

export async function GET() {
  try {
    return NextResponse.json({
      // 给前端真正要用的三大题库
      all: WFD_ALL_BANK,
      func: WFD_FUNCTION_BANK,
      content: WFD_CONTENT_BANK,

      // 如果你调试想看数量/预览，可以顺带保留：
      allCount: WFD_ALL_BANK.length,
      functionCount: WFD_FUNCTION_BANK.length,
      contentCount: WFD_CONTENT_BANK.length,
      allPreview: WFD_ALL_BANK.slice(0, 50),
      functionPreview: WFD_FUNCTION_BANK.slice(0, 50),
      contentPreview: WFD_CONTENT_BANK.slice(0, 50),
    });
  } catch (err) {
    console.error("wfd words api error:", err);
    return NextResponse.json(
      { error: "Failed to load WFD word banks." },
      { status: 500 },
    );
  }
}
