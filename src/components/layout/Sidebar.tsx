import { NavLink } from 'react-router-dom'
import {
  LayoutDashboard, ShoppingCart, Warehouse,
  DollarSign, Users, Truck, UserCog, Settings,
  Sun, Moon, CakeSlice, LogOut, Menu, X, Tag, FlaskConical,
  BarChart3
} from 'lucide-react'
import { useAuth, usePermissions } from '@/hooks/useAuth'
import { cn } from '@/lib/utils'
import { useState } from 'react'

const navItems = [
  { to: '/', icon: LayoutDashboard, label: 'Dashboard', permission: 'canViewDashboard' as const },
  { to: '/produtos', icon: CakeSlice, label: 'Produtos', permission: 'canViewDashboard' as const },
  { to: '/vendas', icon: ShoppingCart, label: 'Vendas', permission: 'canManageSales' as const },
  { to: '/clientes', icon: Users, label: 'Clientes', permission: 'canManageSales' as const },
  { to: '/estoque', icon: Warehouse, label: 'Estoque', permission: 'canManageStock' as const },
  { to: '/ingredientes', icon: FlaskConical, label: 'Ingredientes', permission: 'canManageStock' as const },
  { to: '/categorias', icon: Tag, label: 'Categorias', permission: 'canManageProducts' as const },
  { to: '/fornecedores', icon: Truck, label: 'Fornecedores', permission: 'canManageStock' as const },
  { to: '/funcionarios', icon: UserCog, label: 'Funcionários', permission: 'canManageEmployees' as const },
  { to: '/financeiro', icon: DollarSign, label: 'Financeiro', permission: 'canManageFinance' as const },
  { to: '/relatorios', icon: BarChart3, label: 'Relatórios', permission: 'canViewReports' as const },
  { to: '/configuracoes', icon: Settings, label: 'Configurações', permission: 'canManageFinance' as const },
]

export function Sidebar() {
  const { funcionario, signOut } = useAuth()
  const permissions = usePermissions()
  const [mobileOpen, setMobileOpen] = useState(false)
  const [darkMode, setDarkMode] = useState(false)

  function toggleDarkMode() {
    setDarkMode(!darkMode)
    document.documentElement.classList.toggle('dark')
  }

  const visibleItems = navItems.filter((item) => permissions[item.permission])

  const sidebarContent = (
    <div className="flex h-full flex-col" style={{ background: 'var(--color-sidebar-bg)' }}>
      {/* Logo */}
      <div className="flex items-center gap-3 px-5 py-5 border-b" style={{ borderColor: 'var(--color-sidebar-border)' }}>
        <div
          className="flex h-10 w-10 items-center justify-center rounded-xl shadow-lg"
          style={{ background: 'linear-gradient(135deg, #B45309, #D97706)' }}
        >
          <CakeSlice className="h-5 w-5 text-white" />
        </div>
        <div>
          <h1 className="text-sm font-bold leading-tight" style={{ color: '#FEF3C7' }}>
            Bolo da Madre
          </h1>
          <p className="text-[11px]" style={{ color: 'var(--color-sidebar-section)' }}>
            Gestão de Padaria
          </p>
        </div>
      </div>

      {/* Nav — flat list like Stitch */}
      <nav className="flex-1 overflow-y-auto px-3 py-4 space-y-0.5">
        {visibleItems.map((item) => (
          <NavLink
            key={item.to}
            to={item.to}
            onClick={() => setMobileOpen(false)}
            className={({ isActive }) =>
              cn(
                'group flex items-center gap-3 rounded-lg px-3 py-2.5 text-[13px] font-medium transition-all duration-150',
                isActive
                  ? 'text-amber-50 shadow-sm'
                  : 'hover:text-white'
              )
            }
            style={({ isActive }) => ({
              background: isActive
                ? 'linear-gradient(135deg, rgba(180,83,9,0.9), rgba(217,119,6,0.7))'
                : 'transparent',
              color: isActive ? '#FEF9C3' : 'var(--color-sidebar-foreground)',
            })}
            end={item.to === '/'}
          >
            {({ isActive }) => (
              <>
                <item.icon
                  size={18}
                  className={cn(
                    'shrink-0 transition-colors',
                    isActive ? 'text-amber-200' : 'text-amber-700/60 group-hover:text-amber-400'
                  )}
                />
                <span className="flex-1">{item.label}</span>
              </>
            )}
          </NavLink>
        ))}
      </nav>

      {/* Footer */}
      <div className="border-t px-3 pb-4 pt-3" style={{ borderColor: 'var(--color-sidebar-border)' }}>
        {/* User info */}
        <div className="mb-3 flex items-center gap-3 rounded-lg px-3 py-2.5"
          style={{ background: 'rgba(255,255,255,0.05)' }}
        >
          <div
            className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full text-sm font-bold"
            style={{ background: 'linear-gradient(135deg, #B45309, #D97706)', color: '#FEF9C3' }}
          >
            {funcionario?.nome?.charAt(0)?.toUpperCase() || 'U'}
          </div>
          <div className="flex-1 min-w-0">
            <p className="text-sm font-medium truncate" style={{ color: '#F5DEB3' }}>
              {funcionario?.nome || 'Usuário'}
            </p>
            <p className="text-xs capitalize" style={{ color: 'var(--color-sidebar-section)' }}>
              {funcionario?.papel === 'admin' ? 'Gerente de Loja' : funcionario?.papel === 'caixa' ? 'Caixa' : 'Cozinheiro(a)'}
            </p>
          </div>
        </div>

        {/* Actions */}
        <div className="flex gap-1.5">
          <button
            onClick={toggleDarkMode}
            title={darkMode ? 'Modo claro' : 'Modo escuro'}
            className="flex flex-1 items-center justify-center gap-1.5 rounded-lg py-2 text-xs transition-all"
            style={{ color: 'var(--color-sidebar-foreground)', background: 'rgba(255,255,255,0.04)' }}
            onMouseEnter={(e) => Object.assign(e.currentTarget.style, { background: 'rgba(255,255,255,0.10)' })}
            onMouseLeave={(e) => Object.assign(e.currentTarget.style, { background: 'rgba(255,255,255,0.04)' })}
          >
            {darkMode ? <Sun size={14} /> : <Moon size={14} />}
            {darkMode ? 'Claro' : 'Escuro'}
          </button>
          <button
            onClick={() => signOut()}
            title="Sair"
            className="flex flex-1 items-center justify-center gap-1.5 rounded-lg py-2 text-xs transition-all"
            style={{ color: '#FCA5A5', background: 'rgba(239,68,68,0.05)' }}
            onMouseEnter={(e) => Object.assign(e.currentTarget.style, { background: 'rgba(239,68,68,0.15)', color: '#FCA5A5' })}
            onMouseLeave={(e) => Object.assign(e.currentTarget.style, { background: 'rgba(239,68,68,0.05)', color: '#FCA5A5' })}
          >
            <LogOut size={14} />
            Sair
          </button>
        </div>
      </div>
    </div>
  )

  return (
    <>
      {/* Mobile hamburger */}
      <button
        onClick={() => setMobileOpen(!mobileOpen)}
        className="fixed left-4 top-4 z-50 flex h-10 w-10 items-center justify-center rounded-xl bg-card shadow-md border lg:hidden"
      >
        {mobileOpen ? <X size={20} /> : <Menu size={20} />}
      </button>

      {/* Mobile overlay */}
      {mobileOpen && (
        <div
          className="fixed inset-0 z-30 bg-black/60 backdrop-blur-sm lg:hidden"
          onClick={() => setMobileOpen(false)}
        />
      )}

      {/* Desktop sidebar */}
      <aside className="hidden lg:flex fixed left-0 top-0 z-40 h-screen w-60 flex-col border-r"
        style={{ borderColor: 'var(--color-sidebar-border)' }}>
        {sidebarContent}
      </aside>

      {/* Mobile sidebar */}
      <aside
        className={cn(
          'lg:hidden fixed left-0 top-0 z-40 h-screen w-64 flex-col border-r transition-transform duration-300',
          mobileOpen ? 'flex translate-x-0' : 'flex -translate-x-full'
        )}
        style={{ borderColor: 'var(--color-sidebar-border)' }}
      >
        {sidebarContent}
      </aside>
    </>
  )
}
