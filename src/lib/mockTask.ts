/**
 * 模拟异步任务：sleep 一段时间后有一定概率失败。
 * 支持 AbortSignal 取消。
 */
export interface MockTaskOptions {
  id: string | number;
  /** 任务耗时（ms），默认 1000 */
  duration?: number;
  /** 失败概率 0~1，默认 0 */
  failRate?: number;
  /** 取消信号 */
  signal?: AbortSignal;
  /** 任务开始时回调 */
  onStart?: () => void;
}

export async function mockTask({
  id,
  duration = 1000,
  failRate = 0,
  signal,
  onStart,
}: MockTaskOptions): Promise<string> {
  return new Promise((resolve, reject) => {
    if (signal?.aborted) {
      return reject(new DOMException("Aborted", "AbortError"));
    }

    onStart?.();

    const timer = setTimeout(() => {
      if (Math.random() < failRate) {
        reject(new Error(`Task ${id} failed`));
      } else {
        resolve(`Task ${id} done`);
      }
    }, duration);

    signal?.addEventListener("abort", () => {
      clearTimeout(timer);
      reject(new DOMException("Aborted", "AbortError"));
    });
  });
}

/** 生成一个随机耗时（600 ~ 1800 ms） */
export function randomDuration(min = 600, max = 1800): number {
  return Math.floor(Math.random() * (max - min)) + min;
}
