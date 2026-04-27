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
import { mockTask, randomDuration } from "@/lib/mockTask";

export default function BasicPage() {
  const [queue] = useState(() => new PQueue({ concurrency: 2 }));
  const [tick, setTick] = useState(0);
  const refresh = () => setTick((n) => n + 1);

  const { tasks, add: addTask, setStatus, clear: clearTasks } = useTaskList();
  const { logs, log, clear: clearLogs } = useLogger();
  const seqRef = useRef(0);

  const add = async () => {
    const id = ++seqRef.current;
    const duration = randomDuration();
    addTask({ id, label: `Task #${id}`, status: "waiting", duration });
    log("info", `入队 Task #${id}（预计 ${duration}ms）`);
    refresh();

    try {
      await queue.add(async () => {
        setStatus(id, "running", { startedAt: Date.now() });
        refresh();
        return mockTask({ id, duration });
      });
      setStatus(id, "done", { endedAt: Date.now() });
      log("success", `完成 Task #${id}`);
    } catch (e) {
      setStatus(id, "failed", { endedAt: Date.now(), error: (e as Error).message });
      log("error", `失败 Task #${id}: ${(e as Error).message}`);
    } finally {
      refresh();
    }
  };

  const reset = () => {
    queue.clear();
    clearTasks();
    clearLogs();
    seqRef.current = 0;
    refresh();
  };

  void tick;

  return (
    <PageLayout
      title="1. 基础用法"
      description="最简示例：创建 PQueue（concurrency = 2），通过 queue.add(fn) 入队异步任务。"
      api="new PQueue({ concurrency }), queue.add(fn)"
      docLink="https://github.com/sindresorhus/p-queue#usage"
    >
      <Section title="控制面板">
        <div className="flex flex-wrap gap-2">
          <Button onClick={add}>+ 添加 1 个任务</Button>
          <Button onClick={() => { for (let i = 0; i < 5; i++) void add(); }} variant="secondary">+ 添加 5 个</Button>
          <Button onClick={() => { for (let i = 0; i < 10; i++) void add(); }} variant="secondary">+ 添加 10 个</Button>
          <Button onClick={reset} variant="danger">重置</Button>
        </div>
      </Section>

      <Section title="队列状态（concurrency = 2）">
        <QueueStatus stats={[
          { label: "队列中(size)", value: queue.size },
          { label: "运行中(pending)", value: queue.pending },
          { label: "总任务", value: tasks.length },
          { label: "已完成", value: tasks.filter((t) => t.status === "done").length },
        ]} />
      </Section>

      <div className="grid md:grid-cols-2 gap-4">
        <Section title={`任务列表 (${tasks.length})`}>
          <div className="space-y-2 max-h-[360px] overflow-y-auto pr-1">
            {tasks.length === 0 ? <div className="text-sm text-zinc-400 italic">点击上方按钮添加任务</div> : tasks.map((t) => <TaskCard key={t.id} task={t} />)}
          </div>
        </Section>
        <LogPanel logs={logs} maxHeight={360} />
      </div>
    </PageLayout>
  );
}
