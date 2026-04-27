import type { LogItem } from "./types";

let seq = 0;

export function createLog(
  level: LogItem["level"],
  message: string
): LogItem {
  const now = new Date();
  const time = `${String(now.getHours()).padStart(2, "0")}:${String(
    now.getMinutes()
  ).padStart(2, "0")}:${String(now.getSeconds()).padStart(2, "0")}.${String(
    now.getMilliseconds()
  ).padStart(3, "0")}`;
  return {
    id: ++seq,
    time,
    level,
    message,
  };
}
