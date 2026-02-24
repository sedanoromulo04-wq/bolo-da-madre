import { type LucideIcon, ArrowLeft, Sparkles } from 'lucide-react'
import { Link } from 'react-router-dom'

interface ComingSoonProps {
  icon: LucideIcon
  title: string
  description: string
  features?: string[]
}

export default function ComingSoon({ icon: Icon, title, description, features }: ComingSoonProps) {
  return (
    <div className="flex min-h-[calc(100vh-8rem)] items-center justify-center p-6 animate-fade-in">
      <div className="w-full max-w-lg text-center">

        {/* Icon badge */}
        <div className="relative mx-auto mb-8 flex h-28 w-28 items-center justify-center">
          {/* Glow rings */}
          <div className="absolute inset-0 rounded-full opacity-20"
            style={{ background: 'radial-gradient(circle, var(--color-primary) 0%, transparent 70%)' }}
          />
          <div className="absolute inset-3 rounded-full border-2 opacity-15"
            style={{ borderColor: 'var(--color-primary)' }}
          />
          <div className="absolute inset-6 rounded-full border opacity-10"
            style={{ borderColor: 'var(--color-primary)' }}
          />
          {/* Icon container */}
          <div
            className="relative flex h-20 w-20 items-center justify-center rounded-2xl shadow-lg"
            style={{ background: 'var(--color-secondary)', border: '1px solid var(--color-border)' }}
          >
            <Icon
              size={36}
              style={{ color: 'var(--color-primary)' }}
              strokeWidth={1.5}
            />
          </div>
        </div>

        {/* Label */}
        <div
          className="mx-auto mb-4 inline-flex items-center gap-1.5 rounded-full px-3 py-1 text-xs font-semibold uppercase tracking-wider"
          style={{
            background: 'rgba(145,64,13,0.08)',
            color: 'var(--color-primary)',
          }}
        >
          <Sparkles size={11} />
          Em desenvolvimento
        </div>

        {/* Title */}
        <h1 className="mb-3 text-3xl font-bold tracking-tight" style={{ color: 'var(--color-foreground)' }}>
          {title}
        </h1>

        {/* Description */}
        <p className="mb-8 text-base leading-relaxed" style={{ color: 'var(--color-muted-foreground)' }}>
          {description}
        </p>

        {/* Features list */}
        {features && features.length > 0 && (
          <div
            className="mb-8 rounded-2xl p-5 text-left"
            style={{ background: 'var(--color-muted)', border: '1px solid var(--color-border)' }}
          >
            <p className="mb-3 text-xs font-semibold uppercase tracking-wider" style={{ color: 'var(--color-muted-foreground)' }}>
              O que está chegando
            </p>
            <ul className="space-y-2">
              {features.map((f) => (
                <li key={f} className="flex items-center gap-2.5 text-sm" style={{ color: 'var(--color-foreground)' }}>
                  <span
                    className="flex h-5 w-5 shrink-0 items-center justify-center rounded-full text-[10px]"
                    style={{ background: 'rgba(145,64,13,0.12)', color: 'var(--color-primary)' }}
                  >
                    ✓
                  </span>
                  {f}
                </li>
              ))}
            </ul>
          </div>
        )}

        {/* Back button */}
        <Link
          to="/"
          className="inline-flex items-center gap-2 rounded-xl px-5 py-2.5 text-sm font-semibold transition-all hover:shadow-md active:scale-[0.98]"
          style={{
            background: 'var(--color-primary)',
            color: 'var(--color-primary-foreground)',
          }}
        >
          <ArrowLeft size={16} />
          Voltar ao Dashboard
        </Link>
      </div>
    </div>
  )
}
