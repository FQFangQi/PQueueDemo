"use client";
import PQueue, { TimeoutError } from "p-queue";
import { useMemo, useRef, useState } from "react";
import { Button } from "@/components/Button";
import { LogPanel } from "@/components/LogPanel";
import { PageLayout, Section } from "@/components/PageLayout";
import { QueueStatus } from "@/components/QueueStatus";
import { TaskCard } from "@/components/TaskCard";
import { useLogger } from "@/hooks/useLogger";
import { useTaskList } from "@/hooks/useTaskList";
import { mockTask } from "@/lib/mockTask";

export default function TimeoutPage() {
  const [timeout, setTimeout] = useState(1500);
  const [throwOnTimeout, setThrowOnTimeout] = useState(true);

  const queue = useMemo(
    () =>
      new PQueue({
        concurrency: 3,
        timeout,
      }),
    [timeout]
  );

  const { tasks, add: addTask, setStatus, clear: clearTasks } = useTaskList();
  const { logs, log, clear: clearLogs } = useLogger();
  const [, force] = useState(0);
  const rerender = () => force((n) => n + 1);
  const seqRef = useRef(0);

  const run = async (duration: number) => {
    const id = ++seqRef.current;
    addTask({
      id,
      label: `Task #${id} (${duration}ms)`,
      status: "waiting",
      duration,
    });
    log("info", `入队 Task #${id}（需要 ${duration}ms，超时阈值 ${timeout}ms）`);
    rerender();
    try {
      await queue.add(async () => {
        setStatus(id, "running", { startedAt: Date.now() });
        rerender();
        return mockTask({ id, duration });
      });
      setStatus(id, "done", { endedAt: Date.now() });
      log("success", `完成 Task #${id}`);
    } catch (e) {
      if (e instanceof TimeoutError && !throwOnTimeout) {
        setStatus(id, "done", { endedAt: Date.now() });
        log("info", `Task #${id} 超时，但按配置静默完成`);
        return;
      }
      const msg = (e as Error).message || String(e);
      setStatus(id, "failed", {
        endedAt: Date.now(),
        error: msg,
      });
      log("error", `Task #${id} 失败：${msg}`);
    } finally {
      rerender();
    }
  };

  const reset = () => {
    queue.clear();
    clearTasks();
    clearLogs();
    seqRef.current = 0;
  };

  return (
    <PageLayout
      title="6. 超时控制 (timeout)"
      description="为所有任务设置统一的最大执行时间。当任务超过 timeout 仍未结束：可选择抛错，或在页面逻辑中将超时视为静默成功。"
      api="new PQueue({ timeout }) + TimeoutError"
      docLink="https://github.com/sindresorhus/p-queue#timeout"
    >
      <Section title="配置">
        <div className="space-y-3">
          <div className="flex items-center gap-3">
            <label className="text-sm font-medium">超时阈值：</label>
            <input
              type="range"
              min={500}
              max={5000}
              step={100}
              value={timeout}
              onChange={(e) => setTimeout(Number(e.target.value))}
              className="w-64"
            />
            <span className="font-mono font-bold">{timeout}ms</span>
          </div>
          <div className="flex items-center gap-2">
            <input
              id="throw"
              type="checkbox"
              checked={throwOnTimeout}
              onChange={(e) => setThrowOnTimeout(e.target.checked)}
            />
            <label htmlFor="throw" className="text-sm">
              throwOnTimeout（超时时抛错；关闭则静默 resolve undefined）
            </label>
          </div>
        </div>
      </Section>

      <Section title="添加不同耗时的任务">
        <div className="flex flex-wrap gap-2">
          <Button variant="success" onClick={() => run(500)}>
            +快任务 (500ms)
          </Button>
          <Button variant="primary" onClick={() => run(1000)}>
            +普通任务 (1s)
          </Button>
          <Button variant="warn" onClick={() => run(2500)}>
            +慢任务 (2.5s)
          </Button>
          <Button variant="danger" onClick={() => run(5000)}>
            +超慢任务 (5s)
          </Button>
          <Button variant="secondary" onClick={reset}>
            重置
          </Button>
        </div>
        <div className="text-xs text-zinc-500 mt-2">
          将任务耗时与超时阈值对比，观察超时的效果。
        </div>
      </Section>

      <Section title="队列状态">
        <QueueStatus
          stats={[
            { label: "超时阈值", value: `${timeout}ms` },
            { label: "队列中(size)", value: queue.size },
            {
              label: "成功",
              value: tasks.filter((t) => t.status === "done").length,
            },
            {
              label: "超时/失败",
              value: tasks.filter((t) => t.status === "failed").length,
            },
          ]}
        />
      </Section>

      <div className="grid md:grid-cols-2 gap-4">
        <Section title={`任务列表 (${tasks.length})`}>
          <div className="space-y-2 max-h-[400px] overflow-y-auto pr-1">
            {tasks.length === 0 ? (
              <div className="text-sm text-zinc-400 italic">添加任务以开始</div>
            ) : (
              tasks.map((t) => (
                <div key={t.id}>
                  <TaskCard task={t} />
                  {t.error && (
                    <div className="text-[10px] text-rose-500 font-mono px-3 pt-0.5">
                      {t.error}
                    </div>
                  )}
                </div>
              ))
            )}
          </div>
        </Section>
        <LogPanel logs={logs} maxHeight={400} />
      </div>
    </PageLayout>
  );
}
