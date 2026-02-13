import { NavLink } from 'react-router-dom'
import {
  LayoutDashboard, ShoppingCart, Package, ChefHat, Warehouse,
  DollarSign, Users, Truck, UserCog, FileText, Bot, Settings,
  Sun, Moon, CakeSlice, LogOut, Menu, X
} from 'lucide-react'
import { useAuth, usePermissions } from '@/hooks/useAuth'
import { cn } from '@/lib/utils'
import { useState } from 'react'

const navGroups = [
  {
    label: 'Painel',
    items: [
      { to: '/', icon: LayoutDashboard, label: 'Dashboard', permission: 'canViewDashboard' as const },
    ],
  },
  {
    label: 'Vendas',
    items: [
      { to: '/vendas', icon: ShoppingCart, label: 'Vendas', permission: 'canManageSales' as const },
      { to: '/pdv', icon: ShoppingCart, label: 'PDV', permission: 'canUsePdv' as const },
      { to: '/clientes', icon: Users, label: 'Clientes', permission: 'canManageSales' as const },
    ],
  },
  {
    label: 'Produtos',
    items: [
      { to: '/produtos', icon: CakeSlice, label: 'Produtos', permission: 'canViewDashboard' as const },
      { to: '/categorias', icon: Package, label: 'Categorias', permission: 'canManageProducts' as const },
      { to: '/receitas', icon: ChefHat, label: 'Receitas', permission: 'canViewDashboard' as const },
      { to: '/ingredientes', icon: Package, label: 'Ingredientes', permission: 'canManageStock' as const },
    ],
  },
  {
    label: 'Estoque',
    items: [
      { to: '/estoque', icon: Warehouse, label: 'Estoque', permission: 'canManageStock' as const },
      { to: '/fornecedores', icon: Truck, label: 'Fornecedores', permission: 'canManageStock' as const },
    ],
  },
  {
    label: 'Financeiro',
    items: [
      { to: '/financeiro', icon: DollarSign, label: 'Financeiro', permission: 'canManageFinance' as const },
      { to: '/dre', icon: FileText, label: 'DRE', permission: 'canManageFinance' as const },
      { to: '/fluxo-caixa', icon: DollarSign, label: 'Fluxo de Caixa', permission: 'canManageFinance' as const },
    ],
  },
  {
    label: 'Inteligencia',
    items: [
      { to: '/ia', icon: Bot, label: 'Assistente IA', permission: 'canUseAiChat' as const },
      { to: '/relatorios', icon: FileText, label: 'Relatorios', permission: 'canViewReports' as const },
    ],
  },
  {
    label: 'Gestao',
    items: [
      { to: '/funcionarios', icon: UserCog, label: 'Funcionarios', permission: 'canManageEmployees' as const },
      { to: '/configuracoes', icon: Settings, label: 'Configuracoes', permission: 'canManageFinance' as const },
    ],
  },
]

export function Sidebar() {
  const { funcionario, signOut } = useAuth()
  const permissions = usePermissions()
  const [collapsed, setCollapsed] = useState(false)
  const [darkMode, setDarkMode] = useState(false)

  function toggleDarkMode() {
    setDarkMode(!darkMode)
    document.documentElement.classList.toggle('dark')
  }

  return (
    <>
      {/* Mobile toggle */}
      <button
        onClick={() => setCollapsed(!collapsed)}
        className="fixed top-4 left-4 z-50 rounded-lg bg-card p-2 shadow-md lg:hidden"
      >
        {collapsed ? <X size={20} /> : <Menu size={20} />}
      </button>

      {/* Overlay mobile */}
      {collapsed && (
        <div
          className="fixed inset-0 z-30 bg-black/50 lg:hidden"
          onClick={() => setCollapsed(false)}
        />
      )}

      {/* Sidebar */}
      <aside
        className={cn(
          'fixed left-0 top-0 z-40 flex h-screen w-64 flex-col border-r bg-sidebar-bg transition-transform lg:translate-x-0',
          collapsed ? 'translate-x-0' : '-translate-x-full'
        )}
      >
        {/* Logo */}
        <div className="flex items-center gap-3 border-b px-6 py-5">
          <CakeSlice className="h-8 w-8 text-primary" />
          <div>
            <h1 className="text-lg font-bold text-foreground">Bolo da Madre</h1>
            <p className="text-xs text-muted-foreground">Sistema de Gestao</p>
          </div>
        </div>

        {/* Nav */}
        <nav className="flex-1 overflow-y-auto px-3 py-4">
          {navGroups.map((group) => {
            const visibleItems = group.items.filter((item) => permissions[item.permission])
            if (visibleItems.length === 0) return null

            return (
              <div key={group.label} className="mb-4">
                <p className="mb-1 px-3 text-xs font-semibold uppercase tracking-wider text-muted-foreground">
                  {group.label}
                </p>
                {visibleItems.map((item) => (
                  <NavLink
                    key={item.to}
                    to={item.to}
                    onClick={() => setCollapsed(false)}
                    className={({ isActive }) =>
                      cn(
                        'flex items-center gap-3 rounded-lg px-3 py-2 text-sm transition-colors',
                        isActive
                          ? 'bg-sidebar-active text-sidebar-active-foreground font-medium'
                          : 'text-sidebar-foreground hover:bg-muted'
                      )
                    }
                    end={item.to === '/'}
                  >
                    <item.icon size={18} />
                    {item.label}
                  </NavLink>
                ))}
              </div>
            )
          })}
        </nav>

        {/* Footer */}
        <div className="border-t px-3 py-4">
          <div className="mb-3 flex items-center gap-3 px-3">
            <div className="flex h-8 w-8 items-center justify-center rounded-full bg-primary text-primary-foreground text-sm font-bold">
              {funcionario?.nome?.charAt(0)?.toUpperCase() || 'U'}
            </div>
            <div className="flex-1 truncate">
              <p className="text-sm font-medium truncate">{funcionario?.nome || 'Usuario'}</p>
              <p className="text-xs text-muted-foreground capitalize">{funcionario?.papel || 'admin'}</p>
            </div>
          </div>

          <div className="flex gap-2">
            <button
              onClick={toggleDarkMode}
              className="flex flex-1 items-center justify-center gap-2 rounded-lg px-3 py-2 text-sm text-muted-foreground hover:bg-muted transition-colors"
            >
              {darkMode ? <Sun size={16} /> : <Moon size={16} />}
              {darkMode ? 'Claro' : 'Escuro'}
            </button>
            <button
              onClick={signOut}
              className="flex flex-1 items-center justify-center gap-2 rounded-lg px-3 py-2 text-sm text-destructive hover:bg-destructive/10 transition-colors"
            >
              <LogOut size={16} />
              Sair
            </button>
          </div>
        </div>
      </aside>
    </>
  )
}
