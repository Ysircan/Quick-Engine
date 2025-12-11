"use client";

import { useEffect, useState } from "react";
import { useRouter, useSearchParams } from "next/navigation";

type WordsResponse = {
  all: any[];
  func: any[];
  content: any[];
};

function getDisplayText(item: any): string {
  if (typeof item === "string") return item;
  if (!item) return "";

  // 尝试几种常见字段名，防止你 bank 里是对象结构
  if (typeof item.text === "string") return item.text;
  if (typeof item.sentence === "string") return item.sentence;
  if (typeof item.word === "string") return item.word;

  return JSON.stringify(item);
}

export default function WfdPlayPage() {
  const router = useRouter();
  const searchParams = useSearchParams();

  const mode = searchParams.get("mode") ?? "all";
  const node = searchParams.get("node") ?? "unknown";

  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [currentText, setCurrentText] = useState<string | null>(null);

  useEffect(() => {
    const fetchWords = async () => {
      try {
        setLoading(true);
        setError(null);

        // ① 请求我们刚刚改好的 API
        const res = await fetch("/api/engine/wfd/words");
        if (!res.ok) throw new Error("Failed to fetch words");

        const data: WordsResponse = await res.json();
        console.log("WFD words api result (sample):", {
          mode,
          firstAll: data.all?.[0],
          firstFunc: data.func?.[0],
          firstContent: data.content?.[0],
        });

        // ② 按 mode 选对一组题库
        let pool: any[];
        if (mode === "function") {
          pool = data.func || [];
        } else if (mode === "content") {
          pool = data.content || [];
        } else {
          pool = data.all || [];
        }

        if (!pool || pool.length === 0) {
          throw new Error("词库为空，请检查 wfdBanks 配置");
        }

        // ③ 简单版：随机抽一题
        const randIndex = Math.floor(Math.random() * pool.length);
        const item = pool[randIndex];
        const text = getDisplayText(item);

        setCurrentText(text || "(空内容)");
      } catch (e: any) {
        console.error("fetch wfd words error:", e);
        setError(e.message || "加载单词失败");
      } finally {
        setLoading(false);
      }
    };

    fetchWords();
  }, [mode]);

  // ✅ 通关：先只负责回到地图（地图自身已经往上走了）
  const handleWin = () => {
    router.push(`/engine/wfd/map?mode=${mode}`);
  };

  // ❌ 失败：现在也先只回地图，后面再加“重开一局”的逻辑
  const handleFail = () => {
    router.push(`/engine/wfd/map?mode=${mode}`);
  };

  if (loading) {
    return (
      <main className="min-h-screen bg-slate-950 text-slate-50 flex items-center justify-center px-4">
        <div className="text-sm text-slate-400">加载题目中…</div>
      </main>
    );
  }

  if (error || !currentText) {
    return (
      <main className="min-h-screen bg-slate-950 text-slate-50 flex items-center justify-center px-4">
        <div className="space-y-3 text-center">
          <div className="text-sm text-rose-400">出错了：{error}</div>
          <button
            type="button"
            onClick={() => router.push(`/engine/wfd/map?mode=${mode}`)}
            className="mt-2 rounded-lg bg-slate-800 px-4 py-2 text-xs text-slate-100 hover:bg-slate-700"
          >
            返回地图
          </button>
        </div>
      </main>
    );
  }

  return (
    <main className="min-h-screen bg-slate-950 text-slate-50 flex items-center justify-center px-4">
      <div className="w-full max-w-md rounded-2xl border border-slate-800 bg-slate-900/80 p-6 space-y-4">
        <h1 className="text-xl font-semibold">WFD Play · 挂载题目 Demo</h1>

        <p className="text-xs text-slate-400">
          模式：
          <span className="text-amber-300 font-mono">{mode}</span>；节点：
          <span className="text-amber-300 font-mono">{node}</span>
        </p>

        {/* 这里就是当前节点挂载的“题目文本” */}
        <div className="mt-4 rounded-xl border border-slate-700 bg-slate-900/80 px-4 py-6 text-center space-y-2">
          <div className="text-xs text-slate-500 tracking-wide uppercase">
            TARGET
          </div>
          <div className="text-xl font-bold tracking-wide text-amber-300 break-words">
            {currentText}
          </div>
          <div className="text-[11px] text-slate-500 mt-1">
            （现在只是把题目显示出来，后面再加听力/填空/打字玩法）
          </div>
        </div>

        <div className="flex gap-3 mt-4">
          <button
            type="button"
            onClick={handleWin}
            className="flex-1 rounded-lg bg-emerald-400 px-4 py-2 text-sm font-semibold text-slate-900 hover:bg-emerald-300 transition"
          >
            ✅ 通关返回地图
          </button>
          <button
            type="button"
            onClick={handleFail}
            className="flex-1 rounded-lg bg-rose-500 px-4 py-2 text-sm font-semibold text-slate-50 hover:bg-rose-400 transition"
          >
            ❌ 失败返回地图
          </button>
        </div>
      </div>
    </main>
  );
}
