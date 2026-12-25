import type { ReactNode } from 'react'
import clsx from 'clsx'
import { AlertTriangle } from 'lucide-react'

export function Card({
  title, icon, action, className, children,
}: { title: string; icon?: ReactNode; action?: ReactNode; className?: string; children: ReactNode }) {
  return (
    <section className={clsx('animate-rise rounded-3xl border border-brand-100 bg-white p-6 shadow-[0_1px_0_rgba(67,63,98,0.04),0_12px_32px_-18px_rgba(67,63,98,0.35)]', className)}>
      <header className="mb-5 flex items-center justify-between gap-3">
        <h2 className="flex items-center gap-2.5 text-[15px] font-semibold tracking-tight text-brand-700">
          {icon && <span className="grid size-8 place-items-center rounded-xl bg-brand-50 text-brand-600">{icon}</span>}
          {title}
        </h2>
        {action}
      </header>
      {children}
    </section>
  )
}

export function Skeleton({ className }: { className?: string }) {
  return <div className={clsx('animate-pulse rounded-xl bg-brand-100/70', className)} />
}

export function ErrorNote({ children }: { children: ReactNode }) {
  return (
    <p className="flex items-start gap-2 rounded-2xl bg-bad/10 px-4 py-3 text-sm text-bad">
      <AlertTriangle className="mt-0.5 size-4 shrink-0" />
      <span>{children}</span>
    </p>
  )
}

export const errMsg = (e: unknown) => (e instanceof Error ? e.message : 'Erro desconhecido')
