import { createContext, useContext, useState, type ReactNode } from 'react'
import type { User, Session } from '@supabase/supabase-js'
import type { Funcionario } from '@/types'

interface AuthContextType {
  user: User | null
  session: Session | null
  funcionario: Funcionario | null
  loading: boolean
  signIn: (email: string, password: string) => Promise<void>
  signOut: () => Promise<void>
}

const AuthContext = createContext<AuthContextType | undefined>(undefined)

// Mock admin user — bypasses Supabase auth entirely
const MOCK_USER = {
  id: 'dev-admin-id',
  email: 'sedanoromulo04@gmail.com',
  aud: 'authenticated',
  role: 'authenticated',
  app_metadata: {},
  user_metadata: { full_name: 'Romulo Sedano' },
  created_at: new Date().toISOString(),
} as unknown as User

const MOCK_FUNCIONARIO: Funcionario = {
  id: 'dev-func-id',
  user_id: 'dev-admin-id',
  nome: 'Romulo Sedano',
  email: 'sedanoromulo04@gmail.com',
  telefone: null,
  papel: 'admin',
  salario: 0,
  ativo: true,
  created_at: new Date().toISOString(),
  updated_at: new Date().toISOString(),
}

export function AuthProvider({ children }: { children: ReactNode }) {
  // Auto-authenticated as admin — no login required
  const [user] = useState<User | null>(MOCK_USER)
  const [session] = useState<Session | null>(null)
  const [funcionario] = useState<Funcionario | null>(MOCK_FUNCIONARIO)
  const [loading] = useState(false)

  async function signIn(_email: string, _password: string) {
    // No-op in dev mode
  }

  async function signOut() {
    // No-op in dev mode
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
