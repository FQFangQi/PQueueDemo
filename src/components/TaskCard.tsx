"use client";
import clsx from "clsx";
import type { TaskItem } from "@/lib/types";

const statusStyle: Record<
  TaskItem["status"],
  { label: string; className: string; dot: string }
> = {
  waiting: {
    label: "等待",
    className:
      "border-amber-300 bg-amber-50 text-amber-800 dark:bg-amber-950/40 dark:border-amber-700 dark:text-amber-200",
    dot: "bg-amber-400",
  },
  running: {
    label: "运行中",
    className:
      "border-blue-300 bg-blue-50 text-blue-800 dark:bg-blue-950/40 dark:border-blue-700 dark:text-blue-200 animate-pulse",
    dot: "bg-blue-500",
  },
  done: {
    label: "完成",
    className:
      "border-emerald-300 bg-emerald-50 text-emerald-800 dark:bg-emerald-950/40 dark:border-emerald-700 dark:text-emerald-200",
    dot: "bg-emerald-500",
  },
  failed: {
    label: "失败",
    className:
      "border-rose-300 bg-rose-50 text-rose-800 dark:bg-rose-950/40 dark:border-rose-700 dark:text-rose-200",
    dot: "bg-rose-500",
  },
  cancelled: {
    label: "已取消",
    className:
      "border-zinc-300 bg-zinc-100 text-zinc-600 dark:bg-zinc-900 dark:border-zinc-700 dark:text-zinc-400",
    dot: "bg-zinc-400",
  },
};

export function TaskCard({ task }: { task: TaskItem }) {
  const s = statusStyle[task.status];
  const duration =
    task.startedAt && task.endedAt
      ? `${task.endedAt - task.startedAt}ms`
      : task.startedAt
      ? "运行中..."
      : `${task.duration}ms`;

  return (
    <div
      className={clsx(
        "rounded-lg border px-3 py-2 text-xs flex items-center justify-between gap-2 transition-colors",
        s.className
      )}
    >
      <div className="flex items-center gap-2 min-w-0">
        <span className={clsx("w-2 h-2 rounded-full shrink-0", s.dot)} />
        <span className="font-mono font-semibold">{task.label}</span>
        {typeof task.priority === "number" && (
          <span className="px-1.5 py-0.5 rounded bg-black/10 dark:bg-white/10 text-[10px]">
            P{task.priority}
          </span>
        )}
      </div>
      <div className="flex items-center gap-2 shrink-0 font-mono">
        <span className="opacity-70">{duration}</span>
        <span className="uppercase tracking-wide text-[10px] font-bold">
          {s.label}
        </span>
      </div>
    </div>
  );
}
