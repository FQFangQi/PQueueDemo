"use client";
import PQueue from "p-queue";
import { useRef, useState } from "react";
import { Button } from "@/components/Button";
import { LogPanel } from "@/components/LogPanel";
import { PageLayout, Section } from "@/components/PageLayout";
import { QueueStatus } from "@/components/QueueStatus";
import { TaskCard } from "@/components/TaskCard";
import { useLogger } from "@/hooks/useLogger";
import { useTaskList } from "@/hooks/useTaskList";
import { mockTask } from "@/lib/mockTask";

export default function AbortPage() {
  const [queue] = useState(() => new PQueue({ concurrency: 2 }));
  const [tick, setTick] = useState(0);
  const refresh = () => setTick((n) => n + 1);
  const { tasks, add: addTask, setStatus, clear } = useTaskList();
  const { logs, log, clear: clearLogs } = useLogger();
  const seqRef = useRef(0);
  const ctrls = useRef(new Map<number, AbortController>());

  const add = async () => {
    const id = ++seqRef.current;
    const ctrl = new AbortController();
    ctrls.current.set(id, ctrl);
    addTask({ id, label: `Task #${id}`, status: "waiting", duration: 3000 });
    refresh();
    try {
      await queue.add(({ signal }) => {
        setStatus(id, "running", { startedAt: Date.now() });
        refresh();
        return mockTask({ id, duration: 3000, signal });
      }, { signal: ctrl.signal });
      setStatus(id, "done", { endedAt: Date.now() });
      log("success", `完成 Task #${id}`);
    } catch (e) {
      const err = e as Error;
      const cancelled = err.name === "AbortError";
      setStatus(id, cancelled ? "cancelled" : "failed", { endedAt: Date.now(), error: err.message });
      log(cancelled ? "warn" : "error", `${cancelled ? "取消" : "失败"} Task #${id}`);
    } finally {
      ctrls.current.delete(id);
      refresh();
    }
  };

  void tick;

  return (
    <PageLayout title="7. 任务取消 (AbortController)" description="为每个任务绑定 signal，可单独取消。" api="queue.add(fn, { signal })" docLink="https://github.com/sindresorhus/p-queue#addfn-options">
      <Section title="控制"><div className="flex flex-wrap gap-2"><Button onClick={add}>+ 添加 1 个（3s）</Button><Button variant="secondary" onClick={() => { for (let i = 0; i < 6; i++) void add(); }}>+ 添加 6 个</Button><Button variant="warn" onClick={() => { const run = tasks.find((t) => t.status === "running")?.id; if (run) { ctrls.current.get(run)?.abort(); log("warn", `取消 Task #${run}`); refresh(); } }}>取消运行中的 1 个</Button><Button variant="danger" onClick={() => { ctrls.current.forEach((c) => c.abort()); queue.clear(); clear(); clearLogs(); seqRef.current = 0; refresh(); }}>重置</Button></div></Section>
      <Section title="队列状态"><QueueStatus stats={[{ label: "队列中", value: queue.size }, { label: "运行中", value: queue.pending }, { label: "已取消", value: tasks.filter((t) => t.status === "cancelled").length }, { label: "总任务", value: tasks.length }]} /></Section>
      <div className="grid md:grid-cols-2 gap-4"><Section title={`任务列表 (${tasks.length})`}><div className="space-y-2 max-h-[360px] overflow-y-auto pr-1">{tasks.map((t) => <TaskCard key={t.id} task={t} />)}</div></Section><LogPanel logs={logs} maxHeight={360} /></div>
    </PageLayout>
  );
}
