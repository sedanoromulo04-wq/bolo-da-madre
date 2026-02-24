import { createContext, useContext, useState, useEffect, type ReactNode } from 'react'
import { supabase } from '@/lib/supabase'
import type { Funcionario } from '@/types'

interface AuthContextType {
  funcionario: Funcionario | null
  loading: boolean
  signIn: (email: string, password: string) => Promise<void>
  signOut: () => void
}

const AuthContext = createContext<AuthContextType | undefined>(undefined)

export function AuthProvider({ children }: { children: ReactNode }) {
  const [funcionario, setFuncionario] = useState<Funcionario | null>(null)
  const [loading, setLoading] = useState(true)

  async function loadFuncionario(userId: string, retries = 3): Promise<Funcionario | null> {
    for (let i = 0; i < retries; i++) {
      const { data, error } = await supabase
        .from('funcionarios')
        .select('*')
        .eq('user_id', userId)
        .eq('ativo', true)
        .single()

      if (data) return data as Funcionario
      if (error && error.code !== 'PGRST116') return null // PGRST116 = no rows found

      // Aguarda antes de tentar novamente (o trigger pode demorar um pouco)
      if (i < retries - 1) {
        await new Promise(resolve => setTimeout(resolve, 1000))
      }
    }
    return null
  }

  useEffect(() => {
    supabase.auth.getSession().then(async ({ data: { session } }) => {
      if (session?.user) {
        const func = await loadFuncionario(session.user.id)
        setFuncionario(func)
      }
      setLoading(false)
    })

    const { data: { subscription } } = supabase.auth.onAuthStateChange(
      async (_event, session) => {
        if (session?.user) {
          const func = await loadFuncionario(session.user.id)
          setFuncionario(func)
        } else {
          setFuncionario(null)
        }
        setLoading(false)
      }
    )

    return () => subscription.unsubscribe()
  }, [])

  async function signIn(email: string, password: string): Promise<void> {
    const { error } = await supabase.auth.signInWithPassword({ email, password })
    if (error) {
      if (error.message.includes('Invalid login credentials')) {
        throw new Error('E-mail ou senha incorretos. Verifique suas credenciais.')
      }
      throw new Error(error.message)
    }
  }

  async function signOut(): Promise<void> {
    await supabase.auth.signOut()
    setFuncionario(null)
  }

  return (
    <AuthContext.Provider value={{ funcionario, loading, signIn, signOut }}>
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
