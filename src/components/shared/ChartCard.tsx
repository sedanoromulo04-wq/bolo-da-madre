import type { ReactNode } from 'react'
import { cn } from '@/lib/utils'

interface ChartCardProps {
  title: string
  subtitle?: string
  children: ReactNode
  className?: string
}

export function ChartCard({
  title,
  subtitle,
  children,
  className,
}: ChartCardProps) {
  return (
    <div
      className={cn(
        'rounded-xl border bg-card p-6 text-card-foreground shadow-sm',
        className
      )}
    >
      <div className="mb-4 space-y-1">
        <h3 className="text-lg font-semibold leading-none tracking-tight">
          {title}
        </h3>
        {subtitle && (
          <p className="text-sm text-muted-foreground">{subtitle}</p>
        )}
      </div>
      <div className="w-full">{children}</div>
    </div>
  )
}
