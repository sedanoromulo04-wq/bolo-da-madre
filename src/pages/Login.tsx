import { useState, type FormEvent } from 'react'
import { useNavigate, Link } from 'react-router-dom'
import { useAuth } from '@/hooks/useAuth'
import { supabase } from '@/lib/supabase'
import { Eye, EyeOff, Mail, Lock, FlaskConical } from 'lucide-react'
import { toast } from 'sonner'

// Abstract Tech background
const TECH_BG =
  "https://images.unsplash.com/photo-1550751827-4bd374c3f58b?auto=format&fit=crop&q=80&w=1920"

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
          style={{ backgroundImage: `url('${TECH_BG}')` }}
        />

        {/* Gradient overlay - Dark Night Tech */}
        <div
          className="absolute inset-0"
          style={{
            background:
              'linear-gradient(to bottom right, rgba(9,9,11,0.9), rgba(30,58,138,0.85))',
          }}
        />

        {/* Content */}
        <div className="relative z-10 px-12 text-center text-white">
          {/* Icon - Minimal Hexagon Style */}
          <div className="mb-6 flex justify-center">
            <div className="flex h-24 w-24 items-center justify-center rounded-xl border border-white/10 bg-white/5 text-5xl shadow-2xl backdrop-blur-md">
              <span className="animate-pulse">⚡</span>
            </div>
          </div>

          <h1 className="mb-2 text-6xl font-black tracking-tighter uppercase drop-shadow-lg">
            Bolo da Madre
          </h1>
          <p className="inline-block border-t border-white/10 pt-4 text-xs font-bold uppercase tracking-[0.3em] opacity-60">
            Advanced Management Engine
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
        className="flex w-full lg:w-1/2 flex-col items-center justify-center p-6 bg-background"
      >
        {/* Mobile brand (only on small screens) */}
        <div className="mb-10 text-center lg:hidden">
          <h1 className="text-4xl font-black tracking-tighter uppercase text-primary">
            Bolo da Madre
          </h1>
          <p className="text-xs uppercase tracking-widest text-muted-foreground">Tech Edition</p>
        </div>

        <div className="w-full max-w-[440px]">
          {/* Login Card — Cyber-glass */}
          <div
            className="rounded-xl p-8 shadow-2xl md:p-10 border border-border bg-card"
            style={{
              boxShadow: '0 25px 50px -12px rgba(0,0,0,0.1)',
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
                  <div className="absolute inset-y-0 left-0 flex items-center pl-4 text-muted-foreground pointer-events-none transition-colors group-focus-within:text-primary">
                    <Mail size={18} />
                  </div>
                  <input
                    id="email"
                    type="email"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    placeholder="ACCESS_ID"
                    required
                    className="block w-full rounded-lg border border-border bg-background py-3.5 pl-11 pr-4 text-sm outline-none transition-all placeholder:text-muted-foreground/30 focus:border-primary focus:ring-2 focus:ring-primary/10"
                  />
                </div>
              </div>

              {/* Password */}
              <div className="space-y-1.5">
                <div className="ml-1 flex items-center justify-between">
                  <label
                    htmlFor="password"
                    className="text-xs font-bold uppercase tracking-wider text-muted-foreground"
                  >
                    Security Key
                  </label>
                  <button
                    type="button"
                    className="text-xs font-bold uppercase tracking-wider text-primary hover:underline"
                    onClick={async () => {
                      if (!email) {
                        toast.error('Digite seu e-mail acima primeiro')
                        return
                      }
                      const { error } = await supabase.auth.resetPasswordForEmail(email, {
                        redirectTo: `${window.location.origin}/login`,
                      })
                      if (error) {
                        toast.error('Erro ao enviar e-mail: ' + error.message)
                      } else {
                        toast.success('E-mail de recuperação enviado! Verifique sua caixa de entrada.')
                      }
                    }}
                  >
                    Recovery
                  </button>
                </div>
                <div className="group relative">
                  <div className="absolute inset-y-0 left-0 flex items-center pl-4 text-muted-foreground pointer-events-none transition-colors group-focus-within:text-primary">
                    <Lock size={18} />
                  </div>
                  <input
                    id="password"
                    type={showPassword ? 'text' : 'password'}
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    placeholder="••••••••"
                    required
                    className="block w-full rounded-lg border border-border bg-background py-3.5 pl-11 pr-12 text-sm outline-none transition-all placeholder:text-muted-foreground/30 focus:border-primary focus:ring-2 focus:ring-primary/10"
                  />
                  <button
                    type="button"
                    onClick={() => setShowPassword(!showPassword)}
                    className="absolute inset-y-0 right-0 flex items-center pr-4 text-muted-foreground hover:text-foreground transition-colors"
                  >
                    {showPassword ? <EyeOff size={18} /> : <Eye size={18} />}
                  </button>
                </div>
              </div>

              {/* Submit */}
              <button
                type="submit"
                disabled={loading}
                className="mt-2 flex w-full items-center justify-center gap-2 rounded-lg bg-primary py-4 text-sm font-bold uppercase tracking-widest text-white shadow-lg shadow-primary/20 transition-all active:scale-[0.98] hover:bg-primary/90 disabled:opacity-50"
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
            <div className="relative my-6">
              <div className="absolute inset-0 flex items-center">
                <div className="w-full border-t border-slate-200" />
              </div>
              <div className="relative flex justify-center text-xs uppercase">
                <span className="bg-white px-4 text-slate-500">ou</span>
              </div>
            </div>

            {/* Demo mode button */}
            <button
              type="button"
              onClick={async () => {
                setError('')
                setLoading(true)
                try {
                  await signIn('demo@bolodamadre.com', '')
                  navigate('/')
                } catch (err) {
                  setError(err instanceof Error ? err.message : 'Erro ao entrar em modo demo')
                } finally {
                  setLoading(false)
                }
              }}
              disabled={loading}
              className="flex w-full items-center justify-center gap-2 rounded-xl border border-slate-200 bg-slate-50 py-3 text-sm font-semibold text-slate-700 transition-all hover:bg-slate-100 hover:-translate-y-0.5 disabled:opacity-50"
            >
              <FlaskConical size={16} className="text-slate-500" />
              Acessar Modo Demo
            </button>

            {/* Register link */}
            <p className="mt-5 text-center text-xs font-bold uppercase tracking-widest text-muted-foreground">
              New User?{' '}
              <Link
                to="/register"
                className="text-primary hover:underline underline-offset-4"
              >
                Create Account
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
