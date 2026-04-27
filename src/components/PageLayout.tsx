"use client";
import type { ReactNode } from "react";

interface Props {
  title: string;
  description: string;
  api?: string;
  docLink?: string;
  children: ReactNode;
}

export function PageLayout({
  title,
  description,
  api,
  docLink,
  children,
}: Props) {
  return (
    <div className="flex-1 overflow-y-auto">
      <div className="max-w-5xl mx-auto p-6 space-y-6">
        <header className="space-y-2">
          <h1 className="text-2xl font-bold">{title}</h1>
          <p className="text-zinc-600 dark:text-zinc-400">{description}</p>
          {api && (
            <div className="inline-flex flex-wrap items-center gap-2 text-xs">
              <span className="text-zinc-500">核心 API：</span>
              <code className="px-2 py-0.5 rounded bg-zinc-100 dark:bg-zinc-800 font-mono">
                {api}
              </code>
              {docLink && (
                <a
                  href={docLink}
                  target="_blank"
                  rel="noreferrer"
                  className="text-blue-600 hover:underline"
                >
                  文档 ↗
                </a>
              )}
            </div>
          )}
        </header>
        <div className="space-y-6">{children}</div>
      </div>
    </div>
  );
}

export function Section({
  title,
  children,
}: {
  title?: string;
  children: ReactNode;
}) {
  return (
    <section className="rounded-xl border border-zinc-200 dark:border-zinc-800 bg-white dark:bg-zinc-900 p-4 space-y-3">
      {title && (
        <h2 className="text-sm font-semibold text-zinc-700 dark:text-zinc-300 border-b border-zinc-100 dark:border-zinc-800 pb-2">
          {title}
        </h2>
      )}
      {children}
    </section>
  );
}
