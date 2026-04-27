"use client";
import PQueue from "p-queue";
import { useEffect, useState } from "react";
import { Button } from "@/components/Button";
import { LogPanel } from "@/components/LogPanel";
import { PageLayout, Section } from "@/components/PageLayout";
import { QueueStatus } from "@/components/QueueStatus";
import { useLogger } from "@/hooks/useLogger";
import { mockTask } from "@/lib/mockTask";

export default function EventsPage() {
  const [queue] = useState(() => new PQueue({ concurrency: 2 }));
  const [tick, setTick] = useState(0);
  const { logs, log, clear } = useLogger(300);

  useEffect(() => {
    const onAdd = () => { log("info", `add size=${queue.size}`); setTick((n) => n + 1); };
    const onActive = () => { log("info", `active pending=${queue.pending}`); setTick((n) => n + 1); };
    const onNext = () => setTick((n) => n + 1);
    const onIdle = () => log("success", "idle 队列空闲");
    const onEmpty = () => log("warn", "empty 等待队列为空");
    queue.on("add", onAdd);
    queue.on("active", onActive);
    queue.on("next", onNext);
    queue.on("idle", onIdle);
    queue.on("empty", onEmpty);
    return () => {
      queue.off("add", onAdd); queue.off("active", onActive); queue.off("next", onNext); queue.off("idle", onIdle); queue.off("empty", onEmpty);
    };
  }, [log, queue]);

  void tick;

  return (
    <PageLayout title="8. 事件监听" description="监听队列生命周期事件。" api="queue.on('add'|'active'|'next'|'idle'|'empty')" docLink="https://github.com/sindresorhus/p-queue#events">
      <Section title="控制"><div className="flex gap-2"><Button onClick={() => { for (let i = 0; i < 8; i++) queue.add(() => mockTask({ id: i, duration: 700 + i * 100 })); }}>入队 8 个任务</Button><Button variant="secondary" onClick={() => clear()}>清空日志</Button></div></Section>
      <Section title="状态"><QueueStatus stats={[{ label: "队列中", value: queue.size }, { label: "运行中", value: queue.pending }, { label: "暂停中", value: queue.isPaused }, { label: "日志数", value: logs.length }]} /></Section>
      <LogPanel logs={logs} maxHeight={460} />
    </PageLayout>
  );
}
