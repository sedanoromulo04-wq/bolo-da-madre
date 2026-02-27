import { NavLink } from 'react-router-dom'
import {
  LayoutDashboard, ShoppingCart, Warehouse,
  DollarSign, Users, Truck, UserCog, Settings,
  Sun, Moon, CakeSlice, LogOut, Menu, X, Tag, FlaskConical,
  BarChart3, AlertTriangle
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
  const { funcionario, signOut, isDemoMode } = useAuth()
  const permissions = usePermissions()
  const [mobileOpen, setMobileOpen] = useState(false)
  const { resolvedTheme, setTheme } = useTheme()
  const isDark = resolvedTheme === 'dark'

  const visibleItems = navItems.filter((item) => permissions[item.permission])

  const sidebarContent = (
    <div
      className="flex h-full flex-col border-r bg-[var(--color-sidebar-bg)] border-[var(--color-sidebar-border)]"
    >
      {/* Logo */}
      <div
        className="flex items-center gap-3 px-5 py-5 border-b border-[var(--color-sidebar-border)]"
      >
        <div
          className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl text-xl shadow-sm bg-gradient-to-br from-rose-500/20 to-rose-600/10 border border-rose-500/20"
        >
          🎂
        </div>
        <div className="min-w-0">
          <h1
            className="truncate text-sm font-bold leading-tight text-[var(--color-sidebar-active-foreground)]"
          >
            Bolo da Madre
          </h1>
          <p
            className="text-[10px] uppercase tracking-wider font-semibold text-[var(--color-sidebar-section)]"
          >
            Gestão Premium
          </p>
        </div>
      </div>

      {/* Nav */}
      <nav className="flex-1 overflow-y-auto px-3 py-4 space-y-1">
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
                  ? 'bg-[var(--color-sidebar-active)] text-[var(--color-sidebar-active-foreground)] font-semibold shadow-sm'
                  : 'text-[var(--color-sidebar-foreground)] hover:bg-[var(--color-sidebar-hover)] hover:translate-x-0.5'
              )
            }
          >
            {({ isActive }) => (
              <>
                <span
                  className={cn(
                    "flex h-7 w-7 shrink-0 items-center justify-center rounded-lg transition-colors",
                    isActive ? "bg-[var(--color-sidebar-active-foreground)] text-[var(--color-sidebar-active)]" : "text-[var(--color-sidebar-section)] group-hover:text-[var(--color-sidebar-foreground)]"
                  )}
                >
                  <item.icon size={15} />
                </span>
                <span className="flex-1 truncate">{item.label}</span>
                {isActive && (
                  <span
                    className="h-1.5 w-1.5 rounded-full shrink-0 bg-[var(--color-sidebar-active-foreground)]"
                  />
                )}
              </>
            )}
          </NavLink>
        ))}
      </nav>

      {/* Footer */}
      <div
        className="border-t border-[var(--color-sidebar-border)] px-3 pb-4 pt-3"
      >
        {/* User info */}
        <div
          className="mb-3 flex items-center gap-3 rounded-xl px-3 py-2.5 bg-muted/50 border border-border/50"
        >
          <div
            className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full text-sm font-bold bg-primary/10 text-primary"
          >
            {funcionario?.nome?.charAt(0)?.toUpperCase() || 'U'}
          </div>
          <div className="flex-1 min-w-0">
            <p
              className="text-sm font-semibold truncate text-foreground"
            >
              {funcionario?.nome || 'Usuário'}
            </p>
            <p
              className="text-[11px] capitalize truncate text-muted-foreground"
            >
              {funcionario?.papel === 'admin'
                ? 'Administrador'
                : funcionario?.papel === 'caixa'
                  ? 'Caixa'
                  : 'Cozinheiro(a)'}
            </p>
          </div>
        </div>

        {/* Demo mode banner */}
        {isDemoMode && (
          <div className="mb-2 flex items-center gap-1.5 rounded-lg border border-amber-300/50 bg-amber-50 px-3 py-1.5 dark:border-amber-700/40 dark:bg-amber-900/20">
            <AlertTriangle size={12} className="shrink-0 text-amber-600 dark:text-amber-400" />
            <p className="text-[10px] font-semibold text-amber-700 dark:text-amber-300">Modo Demo — dados não salvos</p>
          </div>
        )}

        {/* Actions */}
        <div className="flex gap-1.5">
          <button
            onClick={() => setTheme(isDark ? 'light' : 'dark')}
            title={isDark ? 'Modo claro' : 'Modo escuro'}
            className="flex flex-1 items-center justify-center gap-1.5 rounded-lg py-2 text-xs font-medium transition-all hover:opacity-80 text-[var(--color-sidebar-foreground)] bg-muted/50 hover:bg-muted"
          >
            {isDark ? <Sun size={14} /> : <Moon size={14} />}
            {isDark ? 'Claro' : 'Escuro'}
          </button>
          <button
            onClick={() => signOut()}
            title="Sair"
            className="flex flex-1 items-center justify-center gap-1.5 rounded-lg py-2 text-xs font-bold transition-all text-destructive bg-destructive/10 hover:bg-destructive hover:text-destructive-foreground"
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
        className="fixed left-4 top-4 z-50 flex h-10 w-10 items-center justify-center rounded-xl bg-card text-foreground shadow-md border lg:hidden"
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

