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
            // 1. Criar usuário no Supabase Auth com metadados
            // O trigger no banco (004_auth_trigger.sql) criará o perfil automaticamente,
            // mas faremos uma inserção explícita como garantia/fallback para o telefone.
            const { data: authData, error: authError } = await supabase.auth.signUp({
                email,
                password,
                options: {
                    data: {
                        nome: name
                    }
                }
            })

            if (authError) throw authError
            if (!authData.user) throw new Error('Erro ao criar usuário')

            // 2. Garantir que o perfil existe na tabela 'funcionarios' (Fallback/Garantia)
            // O trigger já deve ter feito isso, mas aqui garantimos o campo 'telefone'
            // e evitamos problemas se o trigger falhar.
            const { error: profileError } = await supabase
                .from('funcionarios')
                .upsert({
                    user_id: authData.user.id,
                    nome: name,
                    email: email,
                    telefone: phone,
                    papel: 'admin', // Primeiro usuário costuma ser admin
                    salario: null,
                    ativo: true
                }, { onConflict: 'email' })

            if (profileError) {
                console.warn('Erro ao criar perfil detalhado, mas a conta foi criada:', profileError)
            }

            if (authData.session) {
                // Email confirmation desativado — usuário já está logado
                toast.success('Conta criada com sucesso! Bem-vindo!')
                navigate('/')
            } else {
                // Email confirmation ativado — precisa confirmar o e-mail
                toast.success('Conta criada! Verifique seu e-mail para confirmar o cadastro antes de fazer login.')
                navigate('/login')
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
                <div className="absolute inset-0 bg-gradient-to-br from-zinc-950 via-blue-950 to-indigo-950" />

                {/* Decorative Pattern - Tech Grid Like */}
                <div className="absolute inset-0 opacity-10">
                    <div className="absolute top-20 left-16 w-36 h-36 border border-white/20" />
                    <div className="absolute top-48 right-12 w-52 h-52 border border-white/10" />
                    <div className="absolute bottom-32 left-1/3 w-28 h-28 border border-white/15" />
                    <div className="absolute bottom-16 right-20 w-44 h-44 border border-white/10" />
                </div>

                {/* Content */}
                <div className="relative z-10 flex flex-col items-center justify-center w-full px-12">
                    <div className="mb-8 flex h-24 w-24 items-center justify-center rounded-xl bg-white/5 backdrop-blur-md border border-white/10 shadow-2xl">
                        <CakeSlice className="h-12 w-12 text-blue-400" />
                    </div>
                    <h1 className="text-5xl font-bold text-white tracking-tighter mb-3 uppercase">
                        Bolo da Madre
                    </h1>
                    <p className="text-lg text-blue-200/60 font-medium mb-8 uppercase tracking-widest">
                        Sistema de Gestão
                    </p>
                    <div className="w-12 h-1 bg-blue-500 rounded-full mb-8" />
                    <div className="space-y-4 text-center max-w-sm">
                        {[
                            'Gestão de estoque automatizada',
                            'Insights com inteligência artificial',
                            'Painel financeiro em tempo real',
                        ].map((text) => (
                            <div key={text} className="flex items-center gap-3 text-white/50">
                                <Sparkles className="h-5 w-5 text-blue-400 shrink-0" />
                                <span className="text-xs uppercase tracking-wider">{text}</span>
                            </div>
                        ))}
                    </div>
                </div>
                <div className="absolute bottom-0 left-0 right-0 h-32 bg-gradient-to-t from-zinc-950 to-transparent" />
            </div>

            {/* Right Form Panel */}
            <div className="flex w-full items-center justify-center bg-background px-6 py-12 lg:w-1/2">
                <div className="w-full max-w-md">
                    {/* Mobile Logo */}
                    <div className="mb-8 text-center lg:hidden">
                        <div className="mx-auto mb-4 flex h-16 w-16 items-center justify-center rounded-2xl bg-primary">
                            <CakeSlice className="h-8 w-8 text-primary-foreground" />
                        </div>
                        <h1 className="text-2xl font-bold text-foreground">Bolo da Madre</h1>
                        <p className="text-muted-foreground">Crie sua conta</p>
                    </div>

                    {/* Form Card */}
                    <div className="rounded-2xl border bg-card p-8 shadow-lg">
                        <div className="mb-6">
                            <h2 className="text-2xl font-bold text-card-foreground">Criar Conta</h2>
                            <p className="mt-1 text-sm text-muted-foreground">Preencha seus dados para começar</p>
                        </div>

                        <form onSubmit={handleSubmit} className="space-y-4">
                            {/* Nome */}
                            <div>
                                <label className="mb-1.5 block text-sm font-medium text-foreground">Nome Completo</label>
                                <div className="relative">
                                    <User className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
                                    <input
                                        type="text"
                                        value={name}
                                        onChange={(e) => setName(e.target.value)}
                                        required
                                        className="w-full rounded-xl border bg-background pl-10 pr-4 py-3 text-sm outline-none transition-all focus:border-primary focus:ring-2 focus:ring-primary/20"
                                        placeholder="Seu nome completo"
                                    />
                                </div>
                            </div>

                            {/* Email */}
                            <div>
                                <label className="mb-1.5 block text-sm font-medium text-foreground">E-mail</label>
                                <div className="relative">
                                    <Mail className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
                                    <input
                                        type="email"
                                        value={email}
                                        onChange={(e) => setEmail(e.target.value)}
                                        required
                                        className="w-full rounded-xl border bg-background pl-10 pr-4 py-3 text-sm outline-none transition-all focus:border-primary focus:ring-2 focus:ring-primary/20"
                                        placeholder="seu@email.com"
                                    />
                                </div>
                            </div>

                            {/* Telefone */}
                            <div>
                                <label className="mb-1.5 block text-sm font-medium text-foreground">Telefone</label>
                                <div className="relative">
                                    <Phone className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
                                    <input
                                        type="tel"
                                        value={phone}
                                        onChange={(e) => setPhone(e.target.value)}
                                        className="w-full rounded-xl border bg-background pl-10 pr-4 py-3 text-sm outline-none transition-all focus:border-primary focus:ring-2 focus:ring-primary/20"
                                        placeholder="(11) 99999-9999"
                                    />
                                </div>
                            </div>

                            {/* Senha */}
                            <div>
                                <label className="mb-1.5 block text-sm font-medium text-foreground">Senha</label>
                                <div className="relative">
                                    <Lock className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
                                    <input
                                        type={showPassword ? 'text' : 'password'}
                                        value={password}
                                        onChange={(e) => setPassword(e.target.value)}
                                        required
                                        className="w-full rounded-xl border bg-background pl-10 pr-12 py-3 text-sm outline-none transition-all focus:border-primary focus:ring-2 focus:ring-primary/20"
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

                            {/* Confirmar Senha */}
                            <div>
                                <label className="mb-1.5 block text-sm font-medium text-foreground">Confirmar Senha</label>
                                <div className="relative">
                                    <Lock className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
                                    <input
                                        type={showPassword ? 'text' : 'password'}
                                        value={confirmPassword}
                                        onChange={(e) => setConfirmPassword(e.target.value)}
                                        required
                                        className="w-full rounded-xl border bg-background pl-10 pr-4 py-3 text-sm outline-none transition-all focus:border-primary focus:ring-2 focus:ring-primary/20"
                                        placeholder="Confirme sua senha"
                                    />
                                </div>
                            </div>

                            <button
                                type="submit"
                                disabled={loading}
                                className="w-full rounded-xl bg-primary px-4 py-3 text-sm font-semibold text-primary-foreground transition-all hover:bg-primary/90 hover:shadow-lg disabled:opacity-50 active:scale-[0.98] flex items-center justify-center gap-2"
                            >
                                {loading ? (
                                    <>
                                        <span className="h-4 w-4 animate-spin rounded-full border-2 border-primary-foreground border-t-transparent" />
                                        Criando conta...
                                    </>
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
