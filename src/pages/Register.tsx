import { useState, type FormEvent } from 'react'
import { useNavigate, Link } from 'react-router-dom'
import { supabase } from '@/lib/supabase'
import { CakeSlice, Eye, EyeOff, UserPlus, Mail, Lock, User, Phone, Sparkles } from 'lucide-react'
import { toast } from 'sonner'

export default function Register() {
    const [name, setName] = useState('')
    const [email, setEmail] = useState('')
    const [phone, setPhone] = useState('')
    const [password, setPassword] = useState('')
    const [confirmPassword, setConfirmPassword] = useState('')
    const [showPassword, setShowPassword] = useState(false)
    const [loading, setLoading] = useState(false)
    const navigate = useNavigate()

    async function handleSubmit(e: FormEvent) {
        e.preventDefault()

        if (password !== confirmPassword) {
            toast.error('As senhas não coincidem')
            return
        }

        if (password.length < 6) {
            toast.error('A senha deve ter pelo menos 6 caracteres')
            return
        }

        setLoading(true)

        try {
            const { data: authData, error: authError } = await supabase.auth.signUp({
                email,
                password,
                options: {
                    data: {
                        full_name: name,
                        phone: phone,
                    },
                },
            })

            if (authError) throw authError

            if (authData.user) {
                toast.success('Cadastro realizado com sucesso!')
                navigate('/')
            }
        } catch (err) {
            toast.error(err instanceof Error ? err.message : 'Erro ao cadastrar')
        } finally {
            setLoading(false)
        }
    }

    return (
        <div className="flex min-h-screen">
            {/* Left Hero Panel */}
            <div className="hidden lg:flex lg:w-1/2 relative overflow-hidden">
                {/* Gradient Background */}
                <div className="absolute inset-0 bg-gradient-to-br from-amber-900 via-amber-800 to-stone-900" />

                {/* Decorative Pattern */}
                <div className="absolute inset-0 opacity-10">
                    <div className="absolute top-20 left-16 w-36 h-36 rounded-full border-2 border-white/20" />
                    <div className="absolute top-48 right-12 w-52 h-52 rounded-full border-2 border-white/10" />
                    <div className="absolute bottom-32 left-1/3 w-28 h-28 rounded-full border-2 border-white/15" />
                    <div className="absolute bottom-16 right-20 w-44 h-44 rounded-full border-2 border-white/10" />
                </div>

                {/* Content */}
                <div className="relative z-10 flex flex-col items-center justify-center w-full px-12">
                    {/* Logo Icon */}
                    <div className="mb-8 flex h-24 w-24 items-center justify-center rounded-3xl bg-white/10 backdrop-blur-sm border border-white/20 shadow-2xl">
                        <CakeSlice className="h-12 w-12 text-amber-200" />
                    </div>

                    {/* Title */}
                    <h1 className="text-5xl font-bold text-white tracking-tight mb-3">
                        Bolo da Madre
                    </h1>
                    <p className="text-xl text-amber-200/80 font-light mb-8">
                        Crie sua conta
                    </p>

                    {/* Divider */}
                    <div className="w-16 h-0.5 bg-amber-400/40 rounded-full mb-8" />

                    {/* Features */}
                    <div className="space-y-4 text-center max-w-sm">
                        <div className="flex items-center gap-3 text-amber-100/70">
                            <Sparkles className="h-5 w-5 text-amber-300 shrink-0" />
                            <span className="text-sm">Comece a gerenciar sua confeitaria</span>
                        </div>
                        <div className="flex items-center gap-3 text-amber-100/70">
                            <Sparkles className="h-5 w-5 text-amber-300 shrink-0" />
                            <span className="text-sm">Setup rápido em menos de 2 minutos</span>
                        </div>
                        <div className="flex items-center gap-3 text-amber-100/70">
                            <Sparkles className="h-5 w-5 text-amber-300 shrink-0" />
                            <span className="text-sm">Acesso completo a todos os módulos</span>
                        </div>
                    </div>
                </div>

                {/* Bottom gradient fade */}
                <div className="absolute bottom-0 left-0 right-0 h-32 bg-gradient-to-t from-stone-900/50 to-transparent" />
            </div>

            {/* Right Form Panel */}
            <div className="flex w-full items-center justify-center bg-background px-6 py-12 lg:w-1/2">
                <div className="w-full max-w-md">
                    {/* Mobile Logo (shown only on small screens) */}
                    <div className="mb-8 text-center lg:hidden">
                        <div className="mx-auto mb-4 flex h-16 w-16 items-center justify-center rounded-2xl bg-primary">
                            <CakeSlice className="h-8 w-8 text-primary-foreground" />
                        </div>
                        <h1 className="text-2xl font-bold text-foreground">Bolo da Madre</h1>
                        <p className="text-muted-foreground">Crie sua conta</p>
                    </div>

                    {/* Form Card */}
                    <div className="rounded-2xl border bg-card p-8 shadow-lg backdrop-blur-sm">
                        <div className="mb-6">
                            <h2 className="text-2xl font-bold text-card-foreground">Criar Conta</h2>
                            <p className="mt-1 text-sm text-muted-foreground">Preencha seus dados para começar</p>
                        </div>

                        <form onSubmit={handleSubmit} className="space-y-4">
                            <div>
                                <label className="mb-1.5 block text-sm font-medium text-foreground">Nome Completo</label>
                                <div className="relative">
                                    <User className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
                                    <input
                                        type="text"
                                        value={name}
                                        onChange={(e) => setName(e.target.value)}
                                        required
                                        className="w-full rounded-xl border bg-background pl-10 pr-4 py-3 text-sm outline-none transition-all focus:border-primary focus:ring-2 focus:ring-primary/20 hover:border-primary/50"
                                        placeholder="Seu nome completo"
                                    />
                                </div>
                            </div>

                            <div>
                                <label className="mb-1.5 block text-sm font-medium text-foreground">E-mail</label>
                                <div className="relative">
                                    <Mail className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
                                    <input
                                        type="email"
                                        value={email}
                                        onChange={(e) => setEmail(e.target.value)}
                                        required
                                        className="w-full rounded-xl border bg-background pl-10 pr-4 py-3 text-sm outline-none transition-all focus:border-primary focus:ring-2 focus:ring-primary/20 hover:border-primary/50"
                                        placeholder="seu@email.com"
                                    />
                                </div>
                            </div>

                            <div>
                                <label className="mb-1.5 block text-sm font-medium text-foreground">Telefone</label>
                                <div className="relative">
                                    <Phone className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
                                    <input
                                        type="tel"
                                        value={phone}
                                        onChange={(e) => setPhone(e.target.value)}
                                        className="w-full rounded-xl border bg-background pl-10 pr-4 py-3 text-sm outline-none transition-all focus:border-primary focus:ring-2 focus:ring-primary/20 hover:border-primary/50"
                                        placeholder="(11) 99999-9999"
                                    />
                                </div>
                            </div>

                            <div>
                                <label className="mb-1.5 block text-sm font-medium text-foreground">Senha</label>
                                <div className="relative">
                                    <Lock className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
                                    <input
                                        type={showPassword ? 'text' : 'password'}
                                        value={password}
                                        onChange={(e) => setPassword(e.target.value)}
                                        required
                                        className="w-full rounded-xl border bg-background pl-10 pr-12 py-3 text-sm outline-none transition-all focus:border-primary focus:ring-2 focus:ring-primary/20 hover:border-primary/50"
                                        placeholder="Mínimo 6 caracteres"
                                    />
                                    <button
                                        type="button"
                                        onClick={() => setShowPassword(!showPassword)}
                                        className="absolute right-3 top-1/2 -translate-y-1/2 text-muted-foreground hover:text-foreground transition-colors"
                                    >
                                        {showPassword ? <EyeOff size={18} /> : <Eye size={18} />}
                                    </button>
                                </div>
                            </div>

                            <div>
                                <label className="mb-1.5 block text-sm font-medium text-foreground">Confirmar Senha</label>
                                <div className="relative">
                                    <Lock className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
                                    <input
                                        type={showPassword ? 'text' : 'password'}
                                        value={confirmPassword}
                                        onChange={(e) => setConfirmPassword(e.target.value)}
                                        required
                                        className="w-full rounded-xl border bg-background pl-10 pr-4 py-3 text-sm outline-none transition-all focus:border-primary focus:ring-2 focus:ring-primary/20 hover:border-primary/50"
                                        placeholder="Confirme sua senha"
                                    />
                                </div>
                            </div>

                            <button
                                type="submit"
                                disabled={loading}
                                className="w-full rounded-xl bg-primary px-4 py-3 text-sm font-semibold text-primary-foreground transition-all hover:bg-primary/90 hover:shadow-lg hover:shadow-primary/20 disabled:opacity-50 active:scale-[0.98] flex items-center justify-center gap-2"
                            >
                                {loading ? (
                                    <span className="flex items-center justify-center gap-2">
                                        <span className="h-4 w-4 animate-spin rounded-full border-2 border-primary-foreground border-t-transparent" />
                                        Criando conta...
                                    </span>
                                ) : (
                                    <>
                                        <UserPlus size={18} />
                                        Criar Conta
                                    </>
                                )}
                            </button>
                        </form>

                        <div className="mt-8 text-center">
                            <div className="relative mb-6">
                                <div className="absolute inset-0 flex items-center">
                                    <div className="w-full border-t" />
                                </div>
                                <div className="relative flex justify-center text-xs uppercase">
                                    <span className="bg-card px-2 text-muted-foreground">ou</span>
                                </div>
                            </div>
                            <p className="text-sm text-muted-foreground">
                                Já tem uma conta?{' '}
                                <Link to="/login" className="font-semibold text-primary hover:underline">
                                    Fazer Login
                                </Link>
                            </p>
                        </div>
                    </div>
                </div>
            </div>
        </div>
    )
}
