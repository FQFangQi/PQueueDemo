"use client";
import PQueue from "p-queue";
import { useRef, useState } from "react";
import { Button } from "@/components/Button";
import { LogPanel } from "@/components/LogPanel";
import { PageLayout, Section } from "@/components/PageLayout";
import { QueueStatus } from "@/components/QueueStatus";
import { useLogger } from "@/hooks/useLogger";

export default function RealWorldPage() {
  const [queue] = useState(() => new PQueue({ concurrency: 3, interval: 1000, intervalCap: 5 }));
  const [total, setTotal] = useState(0);
  const [done, setDone] = useState(0);
  const [failed, setFailed] = useState(0);
  const [tick, setTick] = useState(0);
  const refresh = () => setTick((n) => n + 1);
  const { logs, log, clear } = useLogger(400);
  const ctrls = useRef(new AbortController());

  const runBatch = async () => {
    queue.clear();
    ctrls.current = new AbortController();
    setDone(0); setFailed(0);
    const urls = Array.from({ length: 20 }, (_, i) => `https://picsum.photos/200/300?random=${i + 1}`);
    setTotal(urls.length);

    await Promise.allSettled(urls.map((url, i) => queue.add(async () => {
      try {
        const res = await fetch(url, { signal: ctrls.current.signal });
        if (!res.ok) throw new Error(`HTTP ${res.status}`);
        setDone((n) => n + 1);
        log("success", `下载成功 #${i + 1}`);
      } catch (e) {
        setFailed((n) => n + 1);
        log("error", `下载失败 #${i + 1}: ${(e as Error).message}`);
      } finally {
        refresh();
      }
    })));

    log("info", "批量任务结束");
  };

  const progress = total === 0 ? 0 : Math.round(((done + failed) / total) * 100);
  void tick;

  return (
    <PageLayout title="11. 综合实战：批量下载" description="并发 + 限流 + 暂停 + 取消的组合示例。" api="concurrency + interval + intervalCap + pause/start + abort">
      <Section title="控制"><div className="flex flex-wrap gap-2"><Button onClick={runBatch}>开始 20 个下载任务</Button><Button variant="warn" onClick={() => { queue.pause(); refresh(); }}>暂停</Button><Button variant="success" onClick={() => { queue.start(); refresh(); }}>恢复</Button><Button variant="danger" onClick={() => { ctrls.current.abort(); queue.clear(); refresh(); log("warn", "已取消并清空队列"); }}>取消全部</Button><Button variant="secondary" onClick={() => clear()}>清空日志</Button></div></Section>
      <Section title="进度"><div className="space-y-2"><div className="w-full h-3 rounded bg-zinc-200 dark:bg-zinc-800 overflow-hidden"><div className="h-full bg-blue-600 transition-all" style={{ width: `${progress}%` }} /></div><div className="text-sm">{progress}%（成功 {done}，失败 {failed}，总计 {total}）</div></div></Section>
      <QueueStatus stats={[{ label: "队列中", value: queue.size }, { label: "运行中", value: queue.pending }, { label: "暂停中", value: queue.isPaused }, { label: "并发", value: queue.concurrency }]} />
      <LogPanel logs={logs} maxHeight={380} />
    </PageLayout>
  );
}
