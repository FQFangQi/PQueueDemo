"use client";
import Link from "next/link";
import { usePathname } from "next/navigation";
import clsx from "clsx";
import { features } from "@/lib/features";

export function Sidebar() {
  const pathname = usePathname();

  return (
    <aside className="w-64 shrink-0 border-r border-zinc-200 dark:border-zinc-800 bg-zinc-50 dark:bg-zinc-950 overflow-y-auto">
      <div className="p-4 border-b border-zinc-200 dark:border-zinc-800">
        <Link href="/" className="block">
          <div className="text-lg font-bold text-zinc-900 dark:text-zinc-100">
            p-queue Demo
          </div>
          <div className="text-xs text-zinc-500 mt-0.5">入门学习手册</div>
        </Link>
      </div>
      <nav className="p-2">
        {features.map((f) => {
          const active = pathname === f.path;
          return (
            <Link
              key={f.path}
              href={f.path}
              className={clsx(
                "block px-3 py-2 rounded-md text-sm mb-0.5 transition-colors",
                active
                  ? "bg-blue-600 text-white font-medium"
                  : "text-zinc-700 dark:text-zinc-300 hover:bg-zinc-200 dark:hover:bg-zinc-800"
              )}
            >
              {f.title}
            </Link>
          );
        })}
      </nav>
    </aside>
  );
}
