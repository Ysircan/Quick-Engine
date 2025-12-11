"use client";

import { useState } from "react";
import type { Run } from "@/lib/quick-engine/types/run";

export default function EngineDemoPage() {
  const [fileName, setFileName] = useState("");
  const [run, setRun] = useState<Run | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  async function handleFileChange(e: React.ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0];
    if (!file) return;

    setFileName(file.name);
    setRun(null);
    setError(null);

    try {
      setLoading(true);

      // 所有类型统一走「二进制 + 正确的 file.type」
      const buffer = await file.arrayBuffer();

      const res = await fetch("/api/engine/upload", {
        method: "POST",
        headers: {
          "content-type": file.type || "application/octet-stream",
        },
        body: buffer,
      });

      const data = await res.json();

      if (!res.ok) {
        setError(data.error || "请求失败");
      } else {
        setRun(data as Run);
      }
    } catch (err: any) {
      setError(String(err));
    } finally {
      setLoading(false);
    }
  }

  return (
    <main
      style={{
        minHeight: "100vh",
        padding: "24px",
        fontFamily:
          "system-ui, -apple-system, BlinkMacSystemFont, 'SF Pro Text', 'PingFang SC', 'Microsoft YaHei'",
        background: "#0f172a",
        color: "#e5e7eb",
      }}
    >
      <div
        style={{
          maxWidth: "860px",
          margin: "0 auto",
          background: "#020617",
          borderRadius: "16px",
          border: "1px solid #1f2937",
          boxShadow: "0 24px 80px rgba(15,23,42,0.65)",
          padding: "20px 24px 24px",
        }}
      >
        <h1
          style={{
            fontSize: "20px",
            fontWeight: 800,
            letterSpacing: "0.08em",
            textTransform: "uppercase",
            marginBottom: "8px",
          }}
        >
          QUICK ENGINE · FILE → MAP DEMO
        </h1>
        <p
          style={{
            fontSize: "13px",
            color: "#9ca3af",
            marginBottom: "18px",
          }}
        >
          支持 <code>.txt</code> / <code>.docx</code> / <code>.xlsx</code>。系统会读取文件内容，并生成一张简单的
          Roguelike 地图（节点 JSON）。
        </p>

        <label
          style={{
            display: "inline-flex",
            alignItems: "center",
            gap: "8px",
            padding: "8px 14px",
            borderRadius: "999px",
            border: "1px solid #fbbf24",
            background:
              "linear-gradient(135deg, #facc15 0%, #f97316 40%, #ec4899 100%)",
            color: "#111827",
            fontSize: "14px",
            fontWeight: 600,
            cursor: "pointer",
            marginBottom: "10px",
          }}
        >
          <span>选择文件（txt / docx / xlsx）</span>
          <input
            type="file"
            accept=".txt,.docx,.xlsx"
            onChange={handleFileChange}
            style={{ display: "none" }}
          />
        </label>

        {fileName && (
          <div
            style={{
              fontSize: "13px",
              color: "#9ca3af",
              marginBottom: "8px",
            }}
          >
            当前文件：<strong>{fileName}</strong>
          </div>
        )}

        {loading && (
          <div
            style={{
              fontSize: "13px",
              color: "#60a5fa",
              marginBottom: "8px",
            }}
          >
            正在上传并生成地图...
          </div>
        )}

        {error && (
          <div
            style={{
              marginTop: "8px",
              padding: "8px 10px",
              borderRadius: "8px",
              background: "#7f1d1d",
              color: "#fecaca",
              fontSize: "13px",
            }}
          >
            错误：{error}
          </div>
        )}

        {run && (
          <div
            style={{
              marginTop: "14px",
              padding: "10px 12px",
              borderRadius: "10px",
              background: "#020617",
              border: "1px solid #1f2937",
            }}
          >
            <div
              style={{
                fontSize: "13px",
                marginBottom: "6px",
              }}
            >
              地图 ID：<code>{run.id}</code>
            </div>
            <div
              style={{
                fontSize: "13px",
                marginBottom: "8px",
              }}
            >
              节点数量：<strong>{run.nodes.length}</strong>
            </div>
            <div
              style={{
                fontSize: "13px",
                marginBottom: "6px",
              }}
            >
              地图 JSON（后面可以拿这个去做真实 roguelike UI）：
            </div>
            <pre
              style={{
                marginTop: "4px",
                maxHeight: "360px",
                overflow: "auto",
                background: "#020617",
                color: "#e5e7eb",
                padding: "10px 12px",
                borderRadius: "8px",
                fontSize: "12px",
                whiteSpace: "pre-wrap",
              }}
            >
              {JSON.stringify(run, null, 2)}
            </pre>
          </div>
        )}
      </div>
    </main>
  );
}
