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

export default function RateLimitPage() {
  const [interval, setIntervalMs] = useState(1000);
  const [intervalCap, setIntervalCap] = useState(3);
  const [concurrency, setConcurrency] = useState(10);
  const [carryover, setCarryover] = useState(false);

  const queue = useMemo(
    () =>
      new PQueue({
        interval,
        intervalCap,
        concurrency,
        carryoverConcurrencyCount: carryover,
      }),
    [interval, intervalCap, concurrency, carryover]
  );

  const { tasks, add: addTask, setStatus, clear: clearTasks } = useTaskList();
  const { logs, log, clear: clearLogs } = useLogger();
  const [, force] = useState(0);
  const rerender = () => force((n) => n + 1);
  const seqRef = useRef(0);

  const run = async () => {
    const id = ++seqRef.current;
    addTask({
      id,
      label: `Task #${id}`,
      status: "waiting",
      duration: 800,
    });
    log("info", `入队 Task #${id}`);
    rerender();
    try {
      await queue.add(async () => {
        setStatus(id, "running", { startedAt: Date.now() });
        log("info", `[${new Date().toLocaleTimeString()}] 开始 Task #${id}`);
        rerender();
        return mockTask({ id, duration: 800 });
      });
      setStatus(id, "done", { endedAt: Date.now() });
      log("success", `完成 Task #${id}`);
    } catch (e) {
      setStatus(id, "failed");
      log("error", (e as Error).message);
    } finally {
      rerender();
    }
  };

  const addBatch = (n: number) => {
    for (let i = 0; i < n; i++) void run();
  };

  const reset = () => {
    queue.clear();
    clearTasks();
    clearLogs();
    seqRef.current = 0;
  };

  return (
    <PageLayout
      title="4. 速率限制 (interval / intervalCap)"
      description="限制每个时间窗口内最多执行的任务数。例如 interval=1000, intervalCap=3 表示每秒最多启动 3 个任务。适合限制 API 请求频率。"
      api="new PQueue({ interval, intervalCap, carryoverConcurrencyCount })"
      docLink="https://github.com/sindresorhus/p-queue#intervalcap"
    >
      <Section title="配置（修改后会重建队列）">
        <div className="grid md:grid-cols-2 gap-4">
          <div className="space-y-2">
            <label className="text-sm font-medium">
              时间窗口 interval：{interval}ms
            </label>
            <input
              type="range"
              min={200}
              max={3000}
              step={100}
              value={interval}
              onChange={(e) => setIntervalMs(Number(e.target.value))}
              className="w-full"
            />
          </div>
          <div className="space-y-2">
            <label className="text-sm font-medium">
              窗口上限 intervalCap：{intervalCap}
            </label>
            <input
              type="range"
              min={1}
              max={10}
              value={intervalCap}
              onChange={(e) => setIntervalCap(Number(e.target.value))}
              className="w-full"
            />
          </div>
          <div className="space-y-2">
            <label className="text-sm font-medium">
              并发 concurrency：{concurrency}
            </label>
            <input
              type="range"
              min={1}
              max={10}
              value={concurrency}
              onChange={(e) => setConcurrency(Number(e.target.value))}
              className="w-full"
            />
          </div>
          <div className="flex items-center gap-2 pt-6">
            <input
              id="carryover"
              type="checkbox"
              checked={carryover}
              onChange={(e) => setCarryover(e.target.checked)}
            />
            <label htmlFor="carryover" className="text-sm">
              carryoverConcurrencyCount（跨窗口累计并发）
            </label>
          </div>
        </div>
        <div className="text-xs text-zinc-500 pt-2">
          当前规则：每 <code>{interval}ms</code> 最多启动{" "}
          <code>{intervalCap}</code> 个任务，同时并发 ≤ <code>{concurrency}</code>
          。
        </div>
      </Section>

      <Section title="控制">
        <div className="flex flex-wrap gap-2">
          <Button onClick={run}>+ 添加 1 个</Button>
          <Button variant="secondary" onClick={() => addBatch(10)}>
            + 添加 10 个
          </Button>
          <Button variant="secondary" onClick={() => addBatch(20)}>
            + 添加 20 个
          </Button>
          <Button onClick={reset} variant="danger">
            重置
          </Button>
        </div>
      </Section>

      <Section title="队列状态">
        <QueueStatus
          stats={[
            { label: "队列中(size)", value: queue.size },
            { label: "运行中(pending)", value: queue.pending },
            {
              label: "已完成",
              value: tasks.filter((t) => t.status === "done").length,
            },
            { label: "总任务", value: tasks.length },
          ]}
        />
      </Section>

      <div className="grid md:grid-cols-2 gap-4">
        <Section title={`任务列表 (${tasks.length})`}>
          <div className="space-y-2 max-h-[400px] overflow-y-auto pr-1">
            {tasks.length === 0 ? (
              <div className="text-sm text-zinc-400 italic">添加任务以开始</div>
            ) : (
              tasks.map((t) => <TaskCard key={t.id} task={t} />)
            )}
          </div>
        </Section>
        <LogPanel logs={logs} maxHeight={400} />
      </div>
    </PageLayout>
  );
}
