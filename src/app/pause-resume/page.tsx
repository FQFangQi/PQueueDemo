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

export default function PauseResumePage() {
  const [queue] = useState(() => new PQueue({ concurrency: 2 }));
  const [tick, setTick] = useState(0);
  const refresh = () => setTick((n) => n + 1);
  const { tasks, add: addTask, setStatus, clear: clearTasks } = useTaskList();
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

  const clearQueue = () => {
    const count = queue.size;
    queue.clear();
    tasks.forEach((t) => t.status === "waiting" && setStatus(t.id, "cancelled"));
    log("warn", `清空等待队列：${count} 个任务`);
    refresh();
  };

  const reset = () => {
    queue.clear();
    queue.start();
    clearTasks();
    clearLogs();
    seqRef.current = 0;
    refresh();
  };

  void tick;

  return (
    <PageLayout title="5. 暂停 / 恢复 / 清空" description="pause 不影响运行中任务，clear 只清空等待队列。" api="queue.pause(), queue.start(), queue.clear()" docLink="https://github.com/sindresorhus/p-queue#pause">
      <Section title="控制面板">
        <div className="flex flex-wrap gap-2">
          <Button onClick={run}>+ 添加 1 个（2s）</Button>
          <Button variant="secondary" onClick={() => { for (let i = 0; i < 8; i++) void run(); }}>+ 添加 8 个</Button>
          <Button variant="warn" onClick={() => { queue.pause(); log("warn", "队列已暂停"); refresh(); }} disabled={queue.isPaused}>⏸ 暂停</Button>
          <Button variant="success" onClick={() => { queue.start(); log("info", "队列已恢复"); refresh(); }} disabled={!queue.isPaused}>▶ 恢复</Button>
          <Button variant="danger" onClick={clearQueue}>🗑 清空等待队列</Button>
          <Button variant="secondary" onClick={reset}>全部重置</Button>
        </div>
      </Section>

      <Section title="队列状态">
        <QueueStatus stats={[{ label: "暂停中", value: queue.isPaused }, { label: "队列中", value: queue.size }, { label: "运行中", value: queue.pending }, { label: "已取消", value: tasks.filter((t) => t.status === "cancelled").length }]} />
      </Section>

      <div className="grid md:grid-cols-2 gap-4">
        <Section title={`任务列表 (${tasks.length})`}><div className="space-y-2 max-h-[400px] overflow-y-auto pr-1">{tasks.map((t) => <TaskCard key={t.id} task={t} />)}</div></Section>
        <LogPanel logs={logs} maxHeight={400} />
      </div>
    </PageLayout>
  );
}
