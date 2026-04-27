export type TaskStatus = "waiting" | "running" | "done" | "failed" | "cancelled";

export interface TaskItem {
  id: number;
  label: string;
  status: TaskStatus;
  priority?: number;
  duration: number;
  result?: string;
  error?: string;
  startedAt?: number;
  endedAt?: number;
}

export interface LogItem {
  id: number;
  time: string;
  level: "info" | "success" | "warn" | "error";
  message: string;
}
