export interface FeatureItem {
  path: string;
  title: string;
  desc: string;
  api: string;
  order: number;
}

export const features: FeatureItem[] = [
  {
    path: "/basic",
    title: "1. 基础用法",
    desc: "了解 PQueue 实例化与 queue.add() 的最小示例。",
    api: "new PQueue(), queue.add()",
    order: 1,
  },
  {
    path: "/concurrency",
    title: "2. 并发控制",
    desc: "使用 concurrency 限制同时运行的任务数量。",
    api: "concurrency",
    order: 2,
  },
  {
    path: "/priority",
    title: "3. 优先级队列",
    desc: "通过 priority 让高优任务插队执行。",
    api: "queue.add(fn, { priority })",
    order: 3,
  },
  {
    path: "/rate-limit",
    title: "4. 速率限制",
    desc: "使用 interval + intervalCap 限制执行频率。",
    api: "interval, intervalCap, carryoverConcurrencyCount",
    order: 4,
  },
  {
    path: "/pause-resume",
    title: "5. 暂停 / 恢复 / 清空",
    desc: "运行时动态控制队列的执行状态。",
    api: "queue.pause(), queue.start(), queue.clear()",
    order: 5,
  },
  {
    path: "/timeout",
    title: "6. 超时控制",
    desc: "为任务设置超时时间，防止任务卡死。",
    api: "timeout, throwOnTimeout",
    order: 6,
  },
  {
    path: "/abort",
    title: "7. 任务取消",
    desc: "使用 AbortController 单独取消某个任务。",
    api: "queue.add(fn, { signal })",
    order: 7,
  },
  {
    path: "/events",
    title: "8. 事件监听",
    desc: "监听 add / active / next / completed / error / idle / empty。",
    api: "queue.on()",
    order: 8,
  },
  {
    path: "/wait-apis",
    title: "9. 等待 API",
    desc: "使用 onIdle / onEmpty / onSizeLessThan 等待队列状态。",
    api: "queue.onIdle(), queue.onEmpty(), queue.onSizeLessThan()",
    order: 9,
  },
  {
    path: "/properties",
    title: "10. 状态属性",
    desc: "实时查看 size / pending / isPaused。",
    api: "queue.size, queue.pending, queue.isPaused",
    order: 10,
  },
  {
    path: "/real-world",
    title: "11. 综合实战",
    desc: "批量图片下载器：综合运用全部特性。",
    api: "综合",
    order: 11,
  },
];
