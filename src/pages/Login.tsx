import { useState, type FormEvent } from 'react'
import { useNavigate, Link } from 'react-router-dom'
import { useAuth } from '@/hooks/useAuth'
import { Eye, EyeOff, Mail, Lock } from 'lucide-react'

// Bakery background image — same used in the Stitch reference design
const BAKERY_BG =
  "https://lh3.googleusercontent.com/aida-public/AB6AXuDDo49wFdB190AAN0-02EEepY6rdLSsEJ4er4IhzyY4E9yFUzSIeOSfHgqD2cywxKN6jehVo1nhjxe8l9T3_K3aURj0Hhze-3Q9OaEo2myve75VOvI8DYx91c2TLHuA33Ob7WbZVyRm3FSM21j1qX8d8lXiZG2vdfhKAaXutAmBnJQIpq3JN34-LKK24W2JnzJTaOBsZWMv_H1dkCz7pferm98k3hiSXUYO97QtWDITCG2enWMu1N8b3juqVc-WGeWPaLMj3ZXyZDk"

export default function Login() {
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [showPassword, setShowPassword] = useState(false)
  const [error, setError] = useState('')
  const [loading, setLoading] = useState(false)
  const { signIn } = useAuth()
  const navigate = useNavigate()

  async function handleSubmit(e: FormEvent) {
    e.preventDefault()
    setError('')
    setLoading(true)

    try {
      await signIn(email, password)
      navigate('/')
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Erro ao fazer login')
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="flex min-h-screen w-full">

      {/* ── Left Hero Panel ───────────────────────────────────────────── */}
      <div className="relative hidden lg:flex lg:w-1/2 flex-col items-center justify-center overflow-hidden">

        {/* Background photo */}
        <div
          className="absolute inset-0 bg-cover bg-center"
          style={{ backgroundImage: `url('${BAKERY_BG}')` }}
        />

        {/* Gradient overlay */}
        <div
          className="absolute inset-0"
          style={{
            background:
              'linear-gradient(to bottom right, rgba(145,64,13,0.88), rgba(67,30,6,0.93))',
          }}
        />

        {/* Content */}
        <div className="relative z-10 px-12 text-center text-white">
          {/* Icon */}
          <div className="mb-6 flex justify-center">
            <div className="flex h-24 w-24 items-center justify-center rounded-full border border-white/20 bg-white/10 text-5xl shadow-2xl backdrop-blur-sm">
              🎂
            </div>
          </div>

          <h1 className="mb-4 text-6xl font-black tracking-tight drop-shadow-md">
            Bolo da Madre
          </h1>
          <p className="inline-block border-t border-white/30 pt-4 text-xl font-light uppercase tracking-widest opacity-90">
            Sistema de Gestão Inteligente
          </p>

          {/* Feature icons */}
          <div className="mt-16 flex flex-wrap justify-center gap-10 opacity-75">
            {[
              { icon: '📈', label: 'Vendas' },
              { icon: '📦', label: 'Estoque' },
              { icon: '👥', label: 'Equipe' },
            ].map(({ icon, label }) => (
              <div key={label} className="flex flex-col items-center gap-2">
                <span className="text-2xl">{icon}</span>
                <span className="text-[11px] font-semibold uppercase tracking-wider">{label}</span>
              </div>
            ))}
          </div>
        </div>

        {/* Decorative bottom-left */}
        <div className="absolute bottom-8 left-8 text-9xl opacity-10 select-none">
          🌿
        </div>
      </div>

      {/* ── Right Form Panel ──────────────────────────────────────────── */}
      <div
        className="flex w-full lg:w-1/2 flex-col items-center justify-center p-6"
        style={{ background: '#FFFBF5' }}
      >
        {/* Mobile brand (only on small screens) */}
        <div className="mb-10 text-center lg:hidden">
          <h1 className="text-4xl font-black" style={{ color: '#91400D' }}>
            Bolo da Madre
          </h1>
          <p className="text-sm text-slate-500">Sistema de Gestão</p>
        </div>

        <div className="w-full max-w-[440px]">
          {/* Login Card — glassmorphism */}
          <div
            className="rounded-2xl p-8 shadow-2xl md:p-10"
            style={{
              background: 'rgba(255,255,255,0.75)',
              backdropFilter: 'blur(12px)',
              WebkitBackdropFilter: 'blur(12px)',
              border: '1px solid rgba(255,255,255,0.4)',
              boxShadow: '0 25px 50px -12px rgba(145,64,13,0.12)',
            }}
          >
            <div className="mb-8">
              <h2 className="text-3xl font-bold text-slate-900">
                Bem-vindo de volta
              </h2>
              <p className="mt-1 text-slate-500">
                Acesse sua conta para gerenciar sua padaria
              </p>
            </div>

            {error && (
              <div className="mb-4 rounded-lg border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700">
                {error}
              </div>
            )}

            <form onSubmit={handleSubmit} className="space-y-5">
              {/* Email */}
              <div className="space-y-1.5">
                <label
                  htmlFor="email"
                  className="ml-1 block text-sm font-semibold text-slate-700"
                >
                  E-mail
                </label>
                <div className="group relative">
                  <div className="absolute inset-y-0 left-0 flex items-center pl-4 text-slate-400 pointer-events-none transition-colors group-focus-within:text-amber-700">
                    <Mail size={18} />
                  </div>
                  <input
                    id="email"
                    type="email"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    placeholder="seu@email.com"
                    required
                    className="block w-full rounded-xl border border-slate-200 bg-white py-3.5 pl-11 pr-4 text-sm outline-none transition-all placeholder:text-slate-400 focus:border-amber-700 focus:ring-2"
                    style={{ '--tw-ring-color': 'rgba(145,64,13,0.15)' } as React.CSSProperties}
                  />
                </div>
              </div>

              {/* Password */}
              <div className="space-y-1.5">
                <div className="ml-1 flex items-center justify-between">
                  <label
                    htmlFor="password"
                    className="text-sm font-semibold text-slate-700"
                  >
                    Senha
                  </label>
                  <button
                    type="button"
                    className="text-xs font-medium hover:underline"
                    style={{ color: '#91400D' }}
                  >
                    Esqueceu a senha?
                  </button>
                </div>
                <div className="group relative">
                  <div className="absolute inset-y-0 left-0 flex items-center pl-4 text-slate-400 pointer-events-none transition-colors group-focus-within:text-amber-700">
                    <Lock size={18} />
                  </div>
                  <input
                    id="password"
                    type={showPassword ? 'text' : 'password'}
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    placeholder="••••••••"
                    required
                    className="block w-full rounded-xl border border-slate-200 bg-white py-3.5 pl-11 pr-12 text-sm outline-none transition-all placeholder:text-slate-400 focus:border-amber-700 focus:ring-2"
                    style={{ '--tw-ring-color': 'rgba(145,64,13,0.15)' } as React.CSSProperties}
                  />
                  <button
                    type="button"
                    onClick={() => setShowPassword(!showPassword)}
                    className="absolute inset-y-0 right-0 flex items-center pr-4 text-slate-400 hover:text-slate-600 transition-colors"
                  >
                    {showPassword ? <EyeOff size={18} /> : <Eye size={18} />}
                  </button>
                </div>
              </div>

              {/* Submit */}
              <button
                type="submit"
                disabled={loading}
                className="mt-2 flex w-full items-center justify-center gap-2 rounded-xl py-4 text-sm font-bold text-white shadow-lg transition-all active:scale-[0.98] hover:-translate-y-0.5 disabled:opacity-50"
                style={{
                  background: '#91400D',
                  boxShadow: '0 10px 25px -8px rgba(145,64,13,0.35)',
                }}
              >
                {loading ? (
                  <>
                    <span className="h-4 w-4 animate-spin rounded-full border-2 border-white border-t-transparent" />
                    Entrando...
                  </>
                ) : (
                  'Entrar'
                )}
              </button>
            </form>

            {/* Divider */}
            <div className="relative my-8">
              <div className="absolute inset-0 flex items-center">
                <div className="w-full border-t border-slate-200" />
              </div>
              <div className="relative flex justify-center text-xs uppercase">
                <span className="bg-white px-4 text-slate-500">ou continue com</span>
              </div>
            </div>

            {/* Register link */}
            <p className="text-center text-sm text-slate-600">
              Não tem uma conta?{' '}
              <Link
                to="/register"
                className="font-bold hover:underline underline-offset-4"
                style={{ color: '#91400D' }}
              >
                Registre-se
              </Link>
            </p>
          </div>

          {/* Footer decorative icons */}
          <div className="mt-10 flex items-center justify-center gap-6 text-slate-300">
            <span className="text-3xl">🎂</span>
            <span className="text-3xl">🍪</span>
            <span className="text-3xl">🍰</span>
          </div>
        </div>
      </div>
    </div>
  )
}
