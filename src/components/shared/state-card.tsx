import type { ReactNode } from "react";

export const stateLinkClass = "mt-2 inline-flex h-11 items-center justify-center rounded-full border border-border px-6 text-sm font-semibold text-foreground transition-colors hover:border-border-strong hover:text-primary-text focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary focus-visible:ring-offset-2 focus-visible:ring-offset-background";

/** حالت خطا/خالی مشترک فهرست‌ها (دسته، برند و ...). */
export function StateCard({ icon, title, hint, action }: { icon: ReactNode; title: string; hint: string; action: ReactNode }) {
  return (
    <div className="mx-auto flex max-w-md flex-col items-center gap-3 rounded-3xl border border-border bg-surface px-6 py-14 text-center">
      <div className="mb-1 flex h-16 w-16 items-center justify-center rounded-2xl bg-surface-secondary text-text-muted">{icon}</div>
      <h2 className="text-xl font-bold text-foreground">{title}</h2>
      <p className="text-sm leading-6 text-text-secondary">{hint}</p>
      {action}
    </div>
  );
}
