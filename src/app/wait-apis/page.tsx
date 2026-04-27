"use client";
import PQueue from "p-queue";
import { useState } from "react";
import { Button } from "@/components/Button";
import { LogPanel } from "@/components/LogPanel";
import { PageLayout, Section } from "@/components/PageLayout";
import { mockTask } from "@/lib/mockTask";
import { useLogger } from "@/hooks/useLogger";

export default function WaitApisPage() {
  const [queue] = useState(() => new PQueue({ concurrency: 2 }));
  const { logs, log, clear } = useLogger();

  const addTen = () => {
    for (let i = 1; i <= 10; i++) {
      queue.add(() => mockTask({ id: i, duration: 500 + i * 80 }));
    }
    log("info", "已入队 10 个任务");
  };

  return (
    <PageLayout title="9. 等待 API" description="通过 Promise API 等待队列状态变化。" api="onIdle(), onEmpty(), onSizeLessThan()" docLink="https://github.com/sindresorhus/p-queue#onidle">
      <Section title="控制"><div className="flex flex-wrap gap-2"><Button onClick={addTen}>入队 10 个</Button><Button variant="secondary" onClick={async () => { await queue.onEmpty(); log("success", "onEmpty: 等待队列为空（可能还有运行中）"); }}>等待 onEmpty</Button><Button variant="secondary" onClick={async () => { await queue.onIdle(); log("success", "onIdle: 所有任务都结束"); }}>等待 onIdle</Button><Button variant="secondary" onClick={async () => { await queue.onSizeLessThan(3); log("info", "onSizeLessThan(3) 已满足"); }}>等待 size &lt; 3</Button><Button variant="danger" onClick={() => { queue.clear(); clear(); }}>清空</Button></div></Section>
      <LogPanel logs={logs} maxHeight={460} />
    </PageLayout>
  );
}
