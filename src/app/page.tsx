import Link from "next/link";
import { features } from "@/lib/features";

export default function Home() {
  return (
    <div className="flex-1 overflow-y-auto">
      <div className="max-w-5xl mx-auto p-8 space-y-8">
        <header className="space-y-3">
          <h1 className="text-4xl font-bold tracking-tight">
            p-queue 入门学习手册
          </h1>
          <p className="text-lg text-zinc-600 dark:text-zinc-400">
            通过 11 个可视化 Demo，系统掌握{" "}
            <code className="px-1.5 py-0.5 rounded bg-zinc-100 dark:bg-zinc-800 font-mono text-base">
              p-queue
            </code>{" "}
            的全部核心能力：并发、优先级、限流、暂停、超时、取消、事件。
          </p>
          <div className="flex flex-wrap gap-2 pt-2">
            <a
              href="https://github.com/sindresorhus/p-queue"
              target="_blank"
              rel="noreferrer"
              className="px-3 py-1.5 rounded-md bg-zinc-900 text-white text-sm hover:bg-zinc-700 dark:bg-zinc-100 dark:text-zinc-900 dark:hover:bg-zinc-300"
            >
              GitHub ↗
            </a>
            <a
              href="https://www.npmjs.com/package/p-queue"
              target="_blank"
              rel="noreferrer"
              className="px-3 py-1.5 rounded-md border border-zinc-300 dark:border-zinc-700 text-sm hover:bg-zinc-100 dark:hover:bg-zinc-800"
            >
              npm ↗
            </a>
          </div>
        </header>

        <section className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {features.map((f) => (
            <Link
              key={f.path}
              href={f.path}
              className="group rounded-xl border border-zinc-200 dark:border-zinc-800 bg-white dark:bg-zinc-900 p-5 hover:border-blue-500 dark:hover:border-blue-500 transition-colors"
            >
              <div className="flex items-start justify-between">
                <h3 className="font-semibold text-lg group-hover:text-blue-600">
                  {f.title}
                </h3>
                <span className="text-zinc-400 group-hover:text-blue-500">
                  →
                </span>
              </div>
              <p className="mt-1 text-sm text-zinc-600 dark:text-zinc-400">
                {f.desc}
              </p>
              <code className="mt-3 inline-block text-[11px] px-2 py-0.5 rounded bg-zinc-100 dark:bg-zinc-800 font-mono text-zinc-700 dark:text-zinc-300">
                {f.api}
              </code>
            </Link>
          ))}
        </section>

        <footer className="text-center text-xs text-zinc-500 pt-6">
          基于 Next.js {`{App Router}`} + TypeScript + Tailwind CSS 构建
        </footer>
      </div>
    </div>
  );
}
