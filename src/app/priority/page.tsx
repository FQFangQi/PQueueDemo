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

export default function PriorityPage() {
  const [queue] = useState(() => new PQueue({ concurrency: 1, autoStart: false }));
  const [tick, setTick] = useState(0);
  const refresh = () => setTick((n) => n + 1);
  const { tasks, add: addTask, setStatus, clear } = useTaskList();
  const { logs, log, clear: clearLogs } = useLogger();
  const seqRef = useRef(0);

  const addOne = async (priority: number) => {
    const id = ++seqRef.current;
    addTask({ id, label: `Task #${id}`, status: "waiting", duration: 1200, priority });
    log("info", `入队 Task #${id}（priority=${priority}）`);
    refresh();
    try {
      await queue.add(async () => {
        setStatus(id, "running", { startedAt: Date.now() });
        refresh();
        return mockTask({ id, duration: 1200 });
      }, { priority });
      setStatus(id, "done", { endedAt: Date.now() });
      log("success", `完成 Task #${id}`);
    } catch (e) {
      setStatus(id, "failed", { endedAt: Date.now() });
      log("error", (e as Error).message);
    } finally {
      refresh();
    }
  };

  const reset = () => { queue.clear(); queue.pause(); clear(); clearLogs(); seqRef.current = 0; refresh(); };
  void tick;

  return (
    <PageLayout title="3. 优先级队列" description="priority 值越大越先执行。" api="queue.add(fn, { priority })" docLink="https://github.com/sindresorhus/p-queue#priority">
      <Section title="添加任务"><div className="flex flex-wrap gap-2"><Button variant="secondary" onClick={() => addOne(0)}>+ 普通 P0</Button><Button variant="warn" onClick={() => addOne(5)}>+ 重要 P5</Button><Button variant="danger" onClick={() => addOne(10)}>+ 紧急 P10</Button><Button variant="secondary" onClick={() => addOne(-5)}>+ 低优 P-5</Button></div></Section>
      <Section title="控制"><div className="flex gap-2"><Button variant="success" onClick={() => { queue.start(); refresh(); }} disabled={!queue.isPaused || queue.size === 0}>▶ 开始</Button><Button variant="danger" onClick={reset}>重置</Button></div></Section>
      <Section title="队列状态"><QueueStatus stats={[{ label: "暂停中", value: queue.isPaused }, { label: "队列中", value: queue.size }, { label: "运行中", value: queue.pending }, { label: "已完成", value: tasks.filter((t) => t.status === "done").length }]} /></Section>
      <div className="grid md:grid-cols-2 gap-4"><Section title={`任务列表 (${tasks.length})`}><div className="space-y-2 max-h-[360px] overflow-y-auto pr-1">{tasks.map((t) => <TaskCard key={t.id} task={t} />)}</div></Section><LogPanel logs={logs} maxHeight={360} /></div>
    </PageLayout>
  );
}
