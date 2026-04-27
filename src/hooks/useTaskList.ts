"use client";
import { useCallback, useState } from "react";
import type { TaskItem, TaskStatus } from "@/lib/types";

export function useTaskList() {
  const [tasks, setTasks] = useState<TaskItem[]>([]);

  const add = useCallback((task: TaskItem) => {
    setTasks((prev) => [...prev, task]);
  }, []);

  const update = useCallback((id: number, patch: Partial<TaskItem>) => {
    setTasks((prev) =>
      prev.map((t) => (t.id === id ? { ...t, ...patch } : t))
    );
  }, []);

  const setStatus = useCallback(
    (id: number, status: TaskStatus, extra?: Partial<TaskItem>) => {
      setTasks((prev) =>
        prev.map((t) =>
          t.id === id ? { ...t, status, ...extra } : t
        )
      );
    },
    []
  );

  const clear = useCallback(() => {
    setTasks([]);
  }, []);

  return { tasks, add, update, setStatus, clear, setTasks };
}
