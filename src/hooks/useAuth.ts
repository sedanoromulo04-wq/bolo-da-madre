import { useAuthContext } from '@/contexts/AuthContext'

export function useAuth() {
  return useAuthContext()
}

export function useIsAdmin() {
  const { funcionario } = useAuthContext()
  return funcionario?.papel === 'admin'
}

export function useIsCaixa() {
  const { funcionario } = useAuthContext()
  return funcionario?.papel === 'caixa' || funcionario?.papel === 'admin'
}

export function useIsCozinheira() {
  const { funcionario } = useAuthContext()
  return funcionario?.papel === 'cozinheira' || funcionario?.papel === 'admin'
}

export function usePermissions() {
  const { funcionario } = useAuthContext()
  const papel = funcionario?.papel

  return {
    canManageProducts: papel === 'admin',
    canManageSales: papel === 'admin' || papel === 'caixa',
    canManageStock: papel === 'admin' || papel === 'cozinheira',
    canManageFinance: papel === 'admin',
    canManageEmployees: papel === 'admin',
    canViewDashboard: true,
    canViewReports: papel === 'admin',
    canUsePdv: papel === 'admin' || papel === 'caixa',
    canUseAiChat: true,
  }
}
