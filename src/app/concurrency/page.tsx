"use client";
import PQueue from "p-queue";
import { useMemo, useRef, useState } from "react";
import { Button } from "@/components/Button";
import { LogPanel } from "@/components/LogPanel";
import { PageLayout, Section } from "@/components/PageLayout";
import { QueueStatus } from "@/components/QueueStatus";
import { TaskCard } from "@/components/TaskCard";
import { useLogger } from "@/hooks/useLogger";
import { useTaskList } from "@/hooks/useTaskList";
import { mockTask } from "@/lib/mockTask";

export default function ConcurrencyPage() {
  const [concurrency, setConcurrency] = useState(3);
  const queue = useMemo(() => new PQueue({ concurrency }), [concurrency]);
  const [tick, setTick] = useState(0);
  const refresh = () => setTick((n) => n + 1);

  const { tasks, add: addTask, setStatus, clear } = useTaskList();
  const { logs, log, clear: clearLogs } = useLogger();
  const seqRef = useRef(0);

  const run = async () => {
    const id = ++seqRef.current;
    addTask({ id, label: `Task #${id}`, status: "waiting", duration: 2000 });
    log("info", `入队 Task #${id}`);
    refresh();

    try {
      await queue.add(async () => {
        setStatus(id, "running", { startedAt: Date.now() });
        log("info", `开始 Task #${id}（pending=${queue.pending}）`);
        refresh();
        return mockTask({ id, duration: 2000 });
      });
      setStatus(id, "done", { endedAt: Date.now() });
      log("success", `完成 Task #${id}`);
    } catch (e) {
      setStatus(id, "failed", { endedAt: Date.now() });
      log("error", (e as Error).message);
    } finally {
      refresh();
    }
  };

  const reset = () => {
    queue.clear();
    clear();
    clearLogs();
    seqRef.current = 0;
    refresh();
  };

  void tick;

  return (
    <PageLayout title="2. 并发控制 (concurrency)" description="通过 concurrency 控制同时运行的最大任务数。" api="queue.concurrency = n" docLink="https://github.com/sindresorhus/p-queue#concurrency">
      <Section title="控制面板">
        <div className="space-y-3">
          <div className="flex items-center gap-3">
            <label className="text-sm font-medium">并发数：</label>
            <input type="range" min={1} max={10} value={concurrency} onChange={(e) => { setConcurrency(Number(e.target.value)); refresh(); }} className="w-56" />
            <span className="text-lg font-bold font-mono w-8">{concurrency}</span>
          </div>
          <div className="flex flex-wrap gap-2">
            <Button onClick={run}>+ 添加 1 个（2s）</Button>
            <Button variant="secondary" onClick={() => { for (let i = 0; i < 10; i++) void run(); }}>+ 添加 10 个</Button>
            <Button onClick={reset} variant="danger">重置</Button>
          </div>
        </div>
      </Section>

      <Section title="队列状态">
        <QueueStatus stats={[
          { label: "并发上限", value: concurrency },
          { label: "队列中(size)", value: queue.size },
          { label: "运行中(pending)", value: queue.pending },
          { label: "已完成", value: tasks.filter((t) => t.status === "done").length },
        ]} />
      </Section>

      <div className="grid md:grid-cols-2 gap-4">
        <Section title={`任务列表 (${tasks.length})`}><div className="space-y-2 max-h-[400px] overflow-y-auto pr-1">{tasks.map((t) => <TaskCard key={t.id} task={t} />)}</div></Section>
        <LogPanel logs={logs} maxHeight={400} />
      </div>
    </PageLayout>
  );
}
