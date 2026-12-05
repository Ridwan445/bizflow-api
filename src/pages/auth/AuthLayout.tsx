import type { ReactNode } from 'react'
import { Logo } from '../../components/brand/Logo'

export function AuthLayout({ children }: { children: ReactNode }) {
  return (
    <div className="relative flex min-h-screen flex-col items-center justify-center bg-canvas px-4 py-10">
      <div aria-hidden="true" className="pointer-events-none absolute inset-0 overflow-hidden">
        <div className="absolute -top-48 left-1/2 h-96 w-[680px] -translate-x-1/2 rounded-full bg-brand/10 blur-3xl" />
        <div className="absolute -bottom-24 right-0 h-72 w-72 rounded-full bg-teal/10 blur-3xl" />
      </div>

      <div className="relative w-full max-w-[430px]">
        <div className="mb-6 flex flex-col items-center text-center">
          <Logo size={40} />
          <p className="mt-3 text-xs font-medium uppercase tracking-[0.14em] text-ink-faint">
            Inventory &amp; business management
          </p>
        </div>

        <div className="rounded-xl border border-line bg-surface p-6 shadow-raised sm:p-8">{children}</div>

        <p className="mt-5 text-center text-[11px] text-ink-faint">
          © 2026 BizFlow · Demo environment, authentication is simulated
        </p>
      </div>
    </div>
  )
}
