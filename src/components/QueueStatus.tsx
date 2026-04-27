"use client";
import clsx from "clsx";

interface StatItem {
  label: string;
  value: number | string | boolean;
  hint?: string;
}

export function QueueStatus({ stats }: { stats: StatItem[] }) {
  return (
    <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
      {stats.map((s) => {
        const isBool = typeof s.value === "boolean";
        const display = isBool ? (s.value ? "✓" : "✗") : String(s.value);
        return (
          <div
            key={s.label}
            className="rounded-lg border border-zinc-200 dark:border-zinc-800 bg-white dark:bg-zinc-900 px-4 py-3"
          >
            <div className="text-xs text-zinc-500 dark:text-zinc-400 font-medium">
              {s.label}
            </div>
            <div
              className={clsx(
                "mt-1 text-2xl font-bold font-mono",
                isBool && s.value && "text-emerald-500",
                isBool && !s.value && "text-zinc-400"
              )}
            >
              {display}
            </div>
            {s.hint && (
              <div className="text-[10px] text-zinc-400 mt-0.5">{s.hint}</div>
            )}
          </div>
        );
      })}
    </div>
  );
}
