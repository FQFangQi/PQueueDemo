"use client";
import PQueue from "p-queue";
import { useState } from "react";
import { Button } from "@/components/Button";
import { PageLayout, Section } from "@/components/PageLayout";
import { QueueStatus } from "@/components/QueueStatus";
import { mockTask } from "@/lib/mockTask";

export default function PropertiesPage() {
  const [queue] = useState(() => new PQueue({ concurrency: 3 }));
  const [tick, setTick] = useState(0);
  const refresh = () => setTick((n) => n + 1);
  void tick;

  const add = () => {
    for (let i = 0; i < 12; i++) {
      queue.add(async () => {
        refresh();
        const res = await mockTask({ id: i, duration: 600 + i * 50 });
        refresh();
        return res;
      });
    }
    refresh();
  };

  return (
    <PageLayout title="10. 状态属性" description="实时查看 queue 的属性值。" api="size, pending, isPaused" docLink="https://github.com/sindresorhus/p-queue#size">
      <Section title="控制"><div className="flex gap-2"><Button onClick={add}>入队 12 个任务</Button><Button variant="warn" onClick={() => { queue.pause(); refresh(); }}>暂停</Button><Button variant="success" onClick={() => { queue.start(); refresh(); }}>恢复</Button><Button variant="danger" onClick={() => { queue.clear(); refresh(); }}>清空等待</Button></div></Section>
      <QueueStatus stats={[{ label: "size", value: queue.size, hint: "等待中的任务数" }, { label: "pending", value: queue.pending, hint: "运行中的任务数" }, { label: "isPaused", value: queue.isPaused }, { label: "concurrency", value: queue.concurrency }]} />
    </PageLayout>
  );
}
