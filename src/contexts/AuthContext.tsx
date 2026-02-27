import { createContext, useContext, useState, useEffect, type ReactNode } from 'react'
import { supabase } from '@/lib/supabase'
import type { Funcionario } from '@/types'

const SUPABASE_TIMEOUT_MS = 7000

const DEMO_FUNCIONARIO: Funcionario = {
  id: 'demo',
  user_id: 'demo',
  nome: 'Administrador (Demo)',
  email: 'demo@bolodamadre.com',
  telefone: '(11) 99999-0000',
  papel: 'admin',
  salario: null,
  ativo: true,
  created_at: new Date().toISOString(),
  updated_at: new Date().toISOString(),
}

interface AuthContextType {
  funcionario: Funcionario | null
  loading: boolean
  isDemoMode: boolean
  signIn: (email: string, password: string) => Promise<void>
  signOut: () => void
}

const AuthContext = createContext<AuthContextType | undefined>(undefined)

function withTimeout<T>(promise: Promise<T>, ms: number, fallback: T): Promise<T> {
  return Promise.race([
    promise,
    new Promise<T>(resolve => setTimeout(() => resolve(fallback), ms)),
  ])
}

export function AuthProvider({ children }: { children: ReactNode }) {
  const [funcionario, setFuncionario] = useState<Funcionario | null>(null)
  const [loading, setLoading] = useState(true)
  const [isDemoMode, setIsDemoMode] = useState(false)

  async function loadFuncionario(userId: string): Promise<Funcionario | null> {
    const load = async (): Promise<Funcionario | null> => {
      // 1. Tenta encontrar pelo user_id
      const { data: byUserId } = await supabase
        .from('funcionarios').select('*').eq('user_id', userId).eq('ativo', true).maybeSingle()
      if (byUserId) return byUserId as Funcionario

      // 2. Aguarda o trigger e tenta novamente
      await new Promise(r => setTimeout(r, 1500))
      const { data: retry } = await supabase
        .from('funcionarios').select('*').eq('user_id', userId).eq('ativo', true).maybeSingle()
      if (retry) return retry as Funcionario

      // 3. Busca por email (trigger pode não ter rodado / user_id nulo)
      const { data: { user } } = await supabase.auth.getUser()
      if (user?.email) {
        const { data: byEmail } = await supabase
          .from('funcionarios').select('*').eq('email', user.email).maybeSingle()
        if (byEmail) {
          const func = byEmail as Funcionario
          await supabase.from('funcionarios').update({ user_id: userId }).eq('id', func.id)
          return { ...func, user_id: userId }
        }

        // 4. Não existe nenhum registro — cria automaticamente
        const { data: created } = await supabase
          .from('funcionarios')
          .insert({
            user_id: userId,
            nome: user.user_metadata?.nome || user.email.split('@')[0],
            email: user.email,
            papel: 'admin' as const,
            salario: null,
            telefone: null,
            ativo: true,
          })
          .select().single()
        if (created) return created as Funcionario
      }

      return null
    }

    return withTimeout(load(), SUPABASE_TIMEOUT_MS, null)
  }

  useEffect(() => {
    let mounted = true

    // Verifica sessão persistida de modo demo
    if (localStorage.getItem('bm_demo_mode') === '1') {
      setFuncionario(DEMO_FUNCIONARIO)
      setIsDemoMode(true)
      setLoading(false)
      return
    }

    const sessionFallback = { data: { session: null }, error: null }

    withTimeout(supabase.auth.getSession(), SUPABASE_TIMEOUT_MS, sessionFallback as any)
      .then(async ({ data: { session } }) => {
        if (!mounted) return

        if (session?.user) {
          const func = await loadFuncionario(session.user.id)
          if (mounted) setFuncionario(func)
        } else {
          if (mounted) setFuncionario(null)
        }
        if (mounted) setLoading(false)
      })
      .catch(() => {
        if (mounted) {
          setFuncionario(null)
          setLoading(false)
        }
      })

    const { data: { subscription } } = supabase.auth.onAuthStateChange(
      async (event, session) => {
        if (!mounted) return

        console.log('Auth state changed:', event)

        if (session?.user) {
          setLoading(true)
          const func = await loadFuncionario(session.user.id)
          if (mounted) {
            setFuncionario(func)
            setLoading(false)
          }
        } else {
          if (mounted) {
            setFuncionario(null)
            setLoading(false)
          }
        }
      }
    )

    return () => {
      mounted = false
      subscription.unsubscribe()
    }
  }, [])

  async function signIn(email: string, password: string): Promise<void> {
    // Modo demo — acesso com credenciais especiais sem Supabase
    if (email.toLowerCase() === 'demo@bolodamadre.com') {
      setFuncionario(DEMO_FUNCIONARIO)
      setIsDemoMode(true)
      localStorage.setItem('bm_demo_mode', '1')
      return
    }

    const { error } = await supabase.auth.signInWithPassword({ email, password })
    if (error) {
      if (error.message.includes('Invalid login credentials')) {
        throw new Error('E-mail ou senha incorretos. Verifique suas credenciais.')
      }
      throw new Error(error.message)
    }
  }

  async function signOut(): Promise<void> {
    localStorage.removeItem('bm_demo_mode')
    setIsDemoMode(false)
    if (!isDemoMode) {
      await supabase.auth.signOut()
    }
    setFuncionario(null)
  }

  return (
    <AuthContext.Provider value={{ funcionario, loading, isDemoMode, signIn, signOut }}>
      {children}
    </AuthContext.Provider>
  )
}

export function useAuthContext() {
  const context = useContext(AuthContext)
  if (!context) {
    throw new Error('useAuthContext must be used within AuthProvider')
  }
  return context
}
