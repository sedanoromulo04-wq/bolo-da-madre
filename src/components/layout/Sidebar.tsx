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
import { useTheme } from 'next-themes'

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
  const { resolvedTheme, setTheme } = useTheme()
  const isDark = resolvedTheme === 'dark'

  const visibleItems = navItems.filter((item) => permissions[item.permission])

  const sidebarContent = (
    <div
      className="flex h-full flex-col border-r"
      style={{
        background: 'var(--color-sidebar-bg)',
        borderColor: 'var(--color-sidebar-border)',
      }}
    >
      {/* Logo */}
      <div
        className="flex items-center gap-3 px-5 py-5 border-b"
        style={{ borderColor: 'var(--color-sidebar-border)' }}
      >
        <div
          className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl text-xl shadow-sm"
          style={{
            background: 'linear-gradient(135deg, rgba(145,64,13,0.18) 0%, rgba(180,83,9,0.10) 100%)',
            border: '1px solid rgba(145,64,13,0.15)',
          }}
        >
          🎂
        </div>
        <div className="min-w-0">
          <h1
            className="truncate text-sm font-bold leading-tight"
            style={{ color: 'var(--color-sidebar-active-foreground)' }}
          >
            Bolo da Madre
          </h1>
          <p
            className="text-[10px] uppercase tracking-wider font-semibold"
            style={{ color: 'var(--color-sidebar-section)' }}
          >
            Gestão de Confeitaria
          </p>
        </div>
      </div>

      {/* Nav */}
      <nav className="flex-1 overflow-y-auto px-3 py-4 space-y-0.5">
        {visibleItems.map((item) => (
          <NavLink
            key={item.to}
            to={item.to}
            onClick={() => setMobileOpen(false)}
            end={item.to === '/'}
            className={({ isActive }) =>
              cn(
                'group flex items-center gap-3 px-3 py-2.5 text-[13px] font-medium transition-all duration-200 rounded-xl',
                isActive
                  ? 'font-semibold shadow-sm'
                  : 'hover:translate-x-0.5'
              )
            }
            style={({ isActive }) => ({
              background: isActive
                ? 'linear-gradient(135deg, rgba(145,64,13,0.12) 0%, rgba(180,83,9,0.07) 100%)'
                : 'transparent',
              color: isActive
                ? 'var(--color-sidebar-active-foreground)'
                : 'var(--color-sidebar-foreground)',
              boxShadow: isActive ? '0 1px 4px rgba(145,64,13,0.10)' : 'none',
            })}
          >
            {({ isActive }) => (
              <>
                <span
                  className="flex h-7 w-7 shrink-0 items-center justify-center rounded-lg transition-colors"
                  style={{
                    background: isActive ? 'rgba(145,64,13,0.15)' : 'transparent',
                    color: isActive
                      ? 'var(--color-sidebar-active-foreground)'
                      : 'var(--color-sidebar-section)',
                  }}
                >
                  <item.icon size={15} />
                </span>
                <span className="flex-1 truncate">{item.label}</span>
                {isActive && (
                  <span
                    className="h-1.5 w-1.5 rounded-full shrink-0"
                    style={{ background: 'var(--color-sidebar-active-foreground)' }}
                  />
                )}
              </>
            )}
          </NavLink>
        ))}
      </nav>

      {/* Footer */}
      <div
        className="border-t px-3 pb-4 pt-3"
        style={{ borderColor: 'var(--color-sidebar-border)' }}
      >
        {/* User info */}
        <div
          className="mb-3 flex items-center gap-3 rounded-xl px-3 py-2.5"
          style={{ background: 'rgba(145,64,13,0.05)' }}
        >
          <div
            className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full text-sm font-bold"
            style={{ background: 'rgba(145,64,13,0.15)', color: '#91400D' }}
          >
            {funcionario?.nome?.charAt(0)?.toUpperCase() || 'U'}
          </div>
          <div className="flex-1 min-w-0">
            <p
              className="text-sm font-semibold truncate"
              style={{ color: 'var(--color-foreground)' }}
            >
              {funcionario?.nome || 'Usuário'}
            </p>
            <p
              className="text-[11px] capitalize truncate"
              style={{ color: 'var(--color-sidebar-section)' }}
            >
              {funcionario?.papel === 'admin'
                ? 'Gerente de Loja'
                : funcionario?.papel === 'caixa'
                  ? 'Caixa'
                  : 'Cozinheiro(a)'}
            </p>
          </div>
        </div>

        {/* Actions */}
        <div className="flex gap-1.5">
          <button
            onClick={() => setTheme(isDark ? 'light' : 'dark')}
            title={isDark ? 'Modo claro' : 'Modo escuro'}
            className="flex flex-1 items-center justify-center gap-1.5 rounded-lg py-2 text-xs font-medium transition-all hover:opacity-80"
            style={{
              color: 'var(--color-sidebar-foreground)',
              background: 'rgba(145,64,13,0.06)',
            }}
          >
            {isDark ? <Sun size={14} /> : <Moon size={14} />}
            {isDark ? 'Claro' : 'Escuro'}
          </button>
          <button
            onClick={() => signOut()}
            title="Sair"
            className="flex flex-1 items-center justify-center gap-1.5 rounded-lg py-2 text-xs font-bold transition-all"
            style={{
              color: '#91400D',
              background: 'rgba(145,64,13,0.08)',
            }}
            onMouseEnter={(e) =>
              Object.assign(e.currentTarget.style, {
                background: '#91400D',
                color: '#FFFBEB',
              })
            }
            onMouseLeave={(e) =>
              Object.assign(e.currentTarget.style, {
                background: 'rgba(145,64,13,0.08)',
                color: '#91400D',
              })
            }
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
      <aside className="hidden lg:flex fixed left-0 top-0 z-40 h-screen w-60 flex-col">
        {sidebarContent}
      </aside>

      {/* Mobile sidebar */}
      <aside
        className={cn(
          'lg:hidden fixed left-0 top-0 z-40 h-screen w-64 flex-col transition-transform duration-300',
          mobileOpen ? 'flex translate-x-0' : 'flex -translate-x-full'
        )}
      >
        {sidebarContent}
      </aside>
    </>
  )
}
