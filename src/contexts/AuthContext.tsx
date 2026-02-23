import { createContext, useContext, useState, useEffect, type ReactNode } from 'react'
import type { User, Session } from '@supabase/supabase-js'
import { supabase } from '@/lib/supabase'
import type { Funcionario } from '@/types'

// ─── Modo Desenvolvimento (sem Supabase) ────────────────────────────────────
// Quando as variáveis de ambiente não estão configuradas, o sistema entra em
// modo de bypass: simula um usuário admin logado automaticamente.
const DEV_BYPASS = !import.meta.env.VITE_SUPABASE_URL || !import.meta.env.VITE_SUPABASE_ANON_KEY

const DEV_USER: Funcionario = {
  id: 'dev-admin',
  user_id: null,
  nome: 'Administrador (Dev)',
  email: 'dev@boladamadre.local',
  telefone: null,
  papel: 'admin',
  salario: null,
  ativo: true,
  created_at: new Date().toISOString(),
  updated_at: new Date().toISOString(),
}
// ───────────────────────────────────────────────────────────────────────────

interface AuthContextType {
  user: User | null
  session: Session | null
  funcionario: Funcionario | null
  loading: boolean
  signIn: (email: string, password: string) => Promise<void>
  signOut: () => Promise<void>
}

const AuthContext = createContext<AuthContextType | undefined>(undefined)

// Tipo intermediário para o registro bruto do banco
interface FuncionarioRecord {
  id: string
  nome: string
  email: string
  telefone: string | null
  papel: string
  salario: number | null
  ativo: boolean
  created_at: string | null
  updated_at: string | null
}

export function AuthProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<User | null>(null)
  const [session, setSession] = useState<Session | null>(null)
  const [funcionario, setFuncionario] = useState<Funcionario | null>(DEV_BYPASS ? DEV_USER : null)
  const [loading, setLoading] = useState(!DEV_BYPASS)

  async function fetchFuncionario(email: string) {
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    const { data } = await (supabase as any)
      .from('funcionarios')
      .select('id, nome, email, telefone, papel, salario, ativo, created_at, updated_at')
      .eq('email', email)
      .eq('ativo', true)
      .maybeSingle()

    const record = data as FuncionarioRecord | null

    if (record) {
      setFuncionario({
        id: record.id,
        user_id: null,
        nome: record.nome,
        email: record.email,
        telefone: record.telefone ?? null,
        papel: (['admin', 'caixa', 'cozinheira'].includes(record.papel)
          ? record.papel
          : 'admin') as 'admin' | 'caixa' | 'cozinheira',
        salario: record.salario ?? null,
        ativo: record.ativo,
        created_at: record.created_at ?? new Date().toISOString(),
        updated_at: record.updated_at ?? new Date().toISOString(),
      })
    } else {
      setFuncionario({
        id: 'temp-' + email,
        user_id: null,
        nome: email.split('@')[0],
        email,
        telefone: null,
        papel: 'admin',
        salario: null,
        ativo: true,
        created_at: new Date().toISOString(),
        updated_at: new Date().toISOString(),
      })
    }
  }

  useEffect(() => {
    // Em modo dev bypass, não conecta ao Supabase
    if (DEV_BYPASS) return

    supabase.auth.getSession().then(({ data: { session } }) => {
      setSession(session)
      setUser(session?.user ?? null)
      if (session?.user?.email) {
        fetchFuncionario(session.user.email).finally(() => setLoading(false))
      } else {
        setLoading(false)
      }
    })

    const { data: { subscription } } = supabase.auth.onAuthStateChange(async (_event, session) => {
      setSession(session)
      setUser(session?.user ?? null)
      if (session?.user?.email) {
        await fetchFuncionario(session.user.email)
      } else {
        setFuncionario(null)
      }
      setLoading(false)
    })

    return () => subscription.unsubscribe()
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [])

  async function signIn(email: string, password: string) {
    // Em modo dev bypass, qualquer credencial funciona
    if (DEV_BYPASS) {
      setFuncionario({ ...DEV_USER, email, nome: email.split('@')[0] })
      return
    }
    const { error } = await supabase.auth.signInWithPassword({ email, password })
    if (error) throw error
  }

  async function signOut() {
    if (DEV_BYPASS) {
      setFuncionario(DEV_USER) // mantém logado em dev
      return
    }
    await supabase.auth.signOut()
    setUser(null)
    setSession(null)
    setFuncionario(null)
  }

  return (
    <AuthContext.Provider value={{ user, session, funcionario, loading, signIn, signOut }}>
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
