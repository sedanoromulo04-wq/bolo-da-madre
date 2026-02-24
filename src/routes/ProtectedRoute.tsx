import { Navigate } from 'react-router-dom'
import { useAuth } from '@/hooks/useAuth'

export function ProtectedRoute({ children }: { children: React.ReactNode }) {
  const { funcionario, loading } = useAuth()

  if (loading) {
    return (
      <div
        className="flex h-screen flex-col items-center justify-center gap-5"
        style={{ background: 'var(--color-background)' }}
      >
        {/* Logo */}
        <div
          className="flex h-16 w-16 items-center justify-center rounded-2xl text-3xl shadow-lg"
          style={{
            background: 'linear-gradient(135deg, rgba(145,64,13,0.15) 0%, rgba(180,83,9,0.08) 100%)',
            border: '1px solid rgba(145,64,13,0.15)',
          }}
        >
          🎂
        </div>

        {/* Spinner */}
        <div className="relative flex h-8 w-8 items-center justify-center">
          <div
            className="absolute h-8 w-8 animate-spin rounded-full border-2 border-t-transparent"
            style={{ borderColor: 'rgba(145,64,13,0.15)', borderTopColor: 'transparent' }}
          />
          <div
            className="h-8 w-8 animate-spin rounded-full border-2 border-t-transparent"
            style={{
              borderColor: 'transparent',
              borderTopColor: '#91400D',
              animationDuration: '0.7s',
            }}
          />
        </div>

        <p className="text-sm font-medium" style={{ color: 'var(--color-muted-foreground)' }}>
          Carregando...
        </p>
      </div>
    )
  }

  if (!funcionario) {
    return <Navigate to="/login" replace />
  }

  return <>{children}</>
}
