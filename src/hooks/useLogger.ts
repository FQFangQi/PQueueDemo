"use client";
import { useCallback, useState } from "react";
import { createLog } from "@/lib/logger";
import type { LogItem } from "@/lib/types";

export function useLogger(max = 200) {
  const [logs, setLogs] = useState<LogItem[]>([]);

  const log = useCallback(
    (level: LogItem["level"], message: string) => {
      setLogs((prev) => {
        const next = [...prev, createLog(level, message)];
        return next.length > max ? next.slice(next.length - max) : next;
      });
    },
    [max]
  );

  const clear = useCallback(() => setLogs([]), []);

  return { logs, log, clear };
}
