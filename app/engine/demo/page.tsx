// app/engine/demo/page.tsx
import Link from "next/link";

const MODES = [
  {
    key: "all",
    title: "WFD · 全部练习",
    desc: "系统会混合所有 WFD 单词，适合日常刷题和打基础。",
  },
  {
    key: "function",
    title: "WFD · 虚词专精",
    desc: "只抽取介词、连词、冠词等“容易漏掉的小词”，专门练句子骨架。",
  },
  {
    key: "content",
    title: "WFD · 实词专精",
    desc: "只练实词（名词、形容词、动词等），强化听力抓关键信息的能力。",
  },
];

export default function EngineDemoPage() {
  return (
    <main className="min-h-screen bg-slate-950 text-slate-50 flex items-center justify-center px-4">
      <div className="w-full max-w-4xl space-y-8">
        {/* 顶部标题 */}
        <header className="space-y-2">
          <h1 className="text-2xl font-semibold">
            Quick Engine · WFD Roguelike Demo
          </h1>
          <p className="text-sm text-slate-400">
            先选一个训练模式，我们会带你进入同一张 Roguelike 地图，
            地图里的节点会根据你选的模式自动挂载对应的单词。
          </p>
        </header>

        {/* 模式卡片 */}
        <section className="grid gap-4 md:grid-cols-3">
          {MODES.map((mode) => (
            <Link
              key={mode.key}
              href={`/engine/wfd/map?mode=${mode.key}`}
              className="group rounded-2xl border border-slate-800 bg-slate-900/70 p-4 flex flex-col justify-between hover:border-amber-400 hover:bg-slate-900 transition"
            >
              <div className="space-y-2">
                <h2 className="text-sm font-semibold text-slate-50">
                  {mode.title}
                </h2>
                <p className="text-xs text-slate-400 leading-relaxed">
                  {mode.desc}
                </p>
              </div>

              <div className="mt-4 flex items-center justify-between text-xs text-slate-400">
                <span>进入地图</span>
                <span className="text-amber-300 group-hover:translate-x-0.5 transition">
                  ▶
                </span>
              </div>
            </Link>
          ))}
        </section>

        <p className="text-[11px] text-slate-500">
          提示：这只是一个 Demo 入口页。点击任意模式后，会跳转到
          <code className="mx-1 text-amber-300">
            /engine/wfd/map?mode=…
          </code>
          ，由地图页面负责根据不同模式挂载不同的题目。
        </p>
      </div>
    </main>
  );
}
