"use client";
import clsx from "clsx";
import { useEffect, useRef } from "react";
import type { LogItem } from "@/lib/types";

const levelColor: Record<LogItem["level"], string> = {
  info: "text-zinc-400",
  success: "text-emerald-400",
  warn: "text-amber-400",
  error: "text-rose-400",
};

export function LogPanel({
  logs,
  title = "事件日志",
  maxHeight = 260,
}: {
  logs: LogItem[];
  title?: string;
  maxHeight?: number;
}) {
  const scrollRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (scrollRef.current) {
      scrollRef.current.scrollTop = scrollRef.current.scrollHeight;
    }
  }, [logs]);

  return (
    <div className="rounded-lg border border-zinc-800 bg-zinc-950 overflow-hidden">
      <div className="flex items-center justify-between px-3 py-2 border-b border-zinc-800 bg-zinc-900">
        <span className="text-xs font-semibold text-zinc-300">{title}</span>
        <span className="text-[10px] text-zinc-500 font-mono">
          {logs.length} 条
        </span>
      </div>
      <div
        ref={scrollRef}
        className="p-3 font-mono text-xs overflow-y-auto"
        style={{ maxHeight }}
      >
        {logs.length === 0 ? (
          <div className="text-zinc-600 italic">暂无日志...</div>
        ) : (
          logs.map((l) => (
            <div key={l.id} className="flex gap-2 leading-5">
              <span className="text-zinc-600 shrink-0">{l.time}</span>
              <span className={clsx("shrink-0 w-14", levelColor[l.level])}>
                [{l.level}]
              </span>
              <span className="text-zinc-200 break-all">{l.message}</span>
            </div>
          ))
        )}
      </div>
    </div>
  );
}
