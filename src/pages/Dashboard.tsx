import {
  TrendingUp,
  TrendingDown,
  DollarSign,
  ShoppingCart,
  Receipt,
  AlertTriangle,
  Sparkles,
  ArrowRight,
  ArrowUpRight,
  Package,
  Calendar,
} from 'lucide-react'
import {
  AreaChart,
  Area,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
} from 'recharts'
import { useDashboardKpis } from '@/hooks/useDashboardKpis'
import { useAiInsights } from '@/hooks/useAiInsights'
import { useSales } from '@/hooks/useSales'
import { formatCurrency, formatPercent, formatDate, formatNumber } from '@/lib/formatters'
import { CANAIS_VENDA, STATUS_VENDA } from '@/lib/constants'
import { cn } from '@/lib/utils'
import { Link } from 'react-router-dom'

// ─── KPI Card (Stitch style: white bg, icon in colored circle) ──────────────

interface KpiCardProps {
  title: string
  value: string
  icon: React.ElementType
  trend?: number
  trendLabel?: string
  iconBg: string
  iconColor: string
}

function KpiCard({ title, value, icon: Icon, trend, trendLabel, iconBg, iconColor }: KpiCardProps) {
  const isPositive = trend !== undefined && trend >= 0

  return (
    <div className="rounded-2xl border bg-card p-5 shadow-sm transition-all hover:shadow-md hover:-translate-y-0.5">
      <div className="flex items-start justify-between">
        <div className="flex-1">
          <p className="text-xs font-medium text-muted-foreground">{title}</p>
          <p className="mt-2 text-2xl font-bold tracking-tight text-foreground">{value}</p>
          {trend !== undefined && (
            <div className={cn(
              'mt-2 inline-flex items-center gap-1 text-xs font-medium',
              isPositive ? 'text-green-600' : 'text-red-600'
            )}>
              {isPositive ? <TrendingUp size={12} /> : <TrendingDown size={12} />}
              {isPositive ? '+' : ''}{trend.toFixed(1)}% {trendLabel}
            </div>
          )}
        </div>
        <div
          className="flex h-12 w-12 items-center justify-center rounded-2xl"
          style={{ background: iconBg }}
        >
          <Icon className="h-6 w-6" style={{ color: iconColor }} />
        </div>
      </div>
    </div>
  )
}

// ─── Insight Card (Stitch style: clean, no emojis) ──────────────────────────

interface InsightCardProps {
  type: 'positive' | 'warning' | 'opportunity'
  title: string
  description: string
  metric?: string
  action?: string
}

function InsightCard({ type, title, description, action }: InsightCardProps) {
  const styles = {
    positive: {
      bg: 'bg-green-50 dark:bg-green-950/20',
      border: 'border-green-200 dark:border-green-900/30',
      icon: <TrendingUp size={16} className="text-green-600" />,
      titleColor: 'text-green-800 dark:text-green-300',
    },
    warning: {
      bg: 'bg-amber-50 dark:bg-amber-950/20',
      border: 'border-amber-200 dark:border-amber-900/30',
      icon: <AlertTriangle size={16} className="text-amber-600" />,
      titleColor: 'text-amber-800 dark:text-amber-300',
    },
    opportunity: {
      bg: 'bg-blue-50 dark:bg-blue-950/20',
      border: 'border-blue-200 dark:border-blue-900/30',
      icon: <Sparkles size={16} className="text-blue-600" />,
      titleColor: 'text-blue-800 dark:text-blue-300',
    },
  }
  const s = styles[type]

  return (
    <div className={cn('rounded-xl border p-4', s.border, s.bg)}>
      <div className="flex items-start gap-3">
        <div className="mt-0.5 shrink-0">{s.icon}</div>
        <div>
          <h4 className={cn('text-sm font-semibold', s.titleColor)}>{title}</h4>
          <p className="mt-1 text-xs leading-relaxed text-muted-foreground">{description}</p>
          {action && (
            <button className="mt-2 inline-flex items-center gap-1 text-xs font-medium text-primary hover:underline">
              {action}
              <ArrowRight size={11} />
            </button>
          )}
        </div>
      </div>
    </div>
  )
}

// ─── Dashboard (Stitch style) ───────────────────────────────────────────────

export default function Dashboard() {
  const now = new Date()
  const currentMonth = now.getMonth() + 1
  const currentYear = now.getFullYear()

  const { data: kpiData, isLoading: kpiLoading } = useDashboardKpis(currentMonth, currentYear)
  const { data: insightsRaw, isLoading: insightsLoading } = useAiInsights()
  const { data: recentSalesData } = useSales()

  const insights = (insightsRaw || []).slice(0, 3)
  const recentSales = (recentSalesData || []).slice(0, 5)

  const kpis = kpiData
  const receitaTrend = kpis?.receitaMesAnterior && kpis.receitaMesAnterior > 0
    ? ((kpis.receitaMes - kpis.receitaMesAnterior) / kpis.receitaMesAnterior) * 100
    : 0

  // Build sparkline data from recent sales (last 14 days)
  const salesByDay = (recentSalesData || []).reduce<Record<string, number>>((acc, sale) => {
    const day = sale.data_venda?.slice(0, 10) || ''
    acc[day] = (acc[day] || 0) + sale.total
    return acc
  }, {})
  const chartData = Object.entries(salesByDay)
    .sort(([a], [b]) => a.localeCompare(b))
    .slice(-14)
    .map(([date, value]) => ({
      dia: new Date(date + 'T12:00:00').toLocaleDateString('pt-BR', { day: '2-digit', month: '2-digit' }),
      vendas: value,
    }))

  if (kpiLoading) {
    return (
      <div className="flex h-64 items-center justify-center">
        <div className="flex flex-col items-center gap-3">
          <div className="h-10 w-10 animate-spin rounded-full border-4 border-primary border-t-transparent" />
          <p className="text-sm text-muted-foreground">Carregando dados…</p>
        </div>
      </div>
    )
  }

  const dayOfWeek = now.toLocaleDateString('pt-BR', { weekday: 'long' })
  const dateStr = now.toLocaleDateString('pt-BR', { day: '2-digit', month: 'long', year: 'numeric' })
  const currentDateStr = `${dayOfWeek.charAt(0).toUpperCase() + dayOfWeek.slice(1)}, ${dateStr}`

  return (
    <div className="space-y-6 animate-fade-in">
      {/* Header */}
      <div className="flex flex-col gap-1 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-foreground">Dashboard</h1>
          <div className="mt-1 flex items-center gap-1.5 text-sm text-muted-foreground">
            <Calendar size={14} />
            <span className="capitalize">{currentDateStr}</span>
          </div>
        </div>
        <Link
          to="/vendas"
          className="inline-flex items-center gap-2 rounded-xl bg-primary px-4 py-2.5 text-sm font-semibold text-primary-foreground shadow-sm hover:bg-primary/90 transition-all hover:shadow-md"
        >
          <ShoppingCart size={16} />
          Nova Venda
          <ArrowUpRight size={14} />
        </Link>
      </div>

      {/* KPI Cards */}
      {kpis ? (
        <div className="grid grid-cols-2 gap-4 lg:grid-cols-4">
          <KpiCard
            title="Receita do Mês"
            value={formatCurrency(kpis.receitaMes)}
            icon={DollarSign}
            trend={receitaTrend}
            trendLabel="vs. mês ant."
            iconBg="#FEF3C7"
            iconColor="#92400E"
          />
          <KpiCard
            title="Vendas"
            value={`${formatNumber(kpis.quantidadeVendas)} pedidos`}
            icon={ShoppingCart}
            iconBg="#DBEAFE"
            iconColor="#1D4ED8"
          />
          <KpiCard
            title="Ticket Médio"
            value={formatCurrency(kpis.ticketMedio)}
            icon={Receipt}
            iconBg="#DCFCE7"
            iconColor="#15803D"
          />
          <KpiCard
            title="Estoque Baixo"
            value={`${kpis.itensEstoqueBaixo} ${kpis.itensEstoqueBaixo === 1 ? 'item' : 'itens'}`}
            icon={AlertTriangle}
            iconBg={kpis.itensEstoqueBaixo > 0 ? '#FEE2E2' : '#DCFCE7'}
            iconColor={kpis.itensEstoqueBaixo > 0 ? '#DC2626' : '#15803D'}
          />
        </div>
      ) : (
        <div className="grid grid-cols-2 gap-4 lg:grid-cols-4">
          {Array.from({ length: 4 }).map((_, i) => (
            <div key={i} className="h-28 rounded-2xl border bg-muted animate-pulse" />
          ))}
        </div>
      )}

      {/* AI Insights Section */}
      <div className="rounded-2xl border bg-card p-6 shadow-sm">
        <div className="mb-4 flex items-center gap-2">
          <Sparkles className="h-5 w-5 text-amber-500" />
          <h2 className="text-lg font-semibold text-foreground">Insights da IA</h2>
        </div>
        {insightsLoading ? (
          <div className="grid grid-cols-1 gap-3 md:grid-cols-3">
            {Array.from({ length: 3 }).map((_, i) => (
              <div key={i} className="h-24 rounded-xl border bg-muted animate-pulse" />
            ))}
          </div>
        ) : insights.length > 0 ? (
          <div className="grid grid-cols-1 gap-3 md:grid-cols-3">
            {insights.map((insight, idx) => (
              <InsightCard key={idx} {...insight} />
            ))}
          </div>
        ) : (
          <div className="grid grid-cols-1 gap-3 md:grid-cols-3">
            <InsightCard
              type="positive"
              title="Vendas em alta"
              description="Seu faturamento cresceu acima da média nesta semana. Considere aumentar a produção para o final de semana."
            />
            <InsightCard
              type="warning"
              title="Alerta de Insumos"
              description="O insumo 'Farinha de Trigo' atingiu o nível crítico. O fornecedor principal entrega em 48h."
            />
            <InsightCard
              type="opportunity"
              title="Oportunidade Sazonal"
              description="Feriado se aproxima: Sugerimos promover o 'Bolo de Milho Cremoso' para encomendas antecipadas."
            />
          </div>
        )}
      </div>

      {/* Main content grid */}
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-3">
        {/* Chart - 2 cols */}
        <div className="lg:col-span-2 rounded-2xl border bg-card p-6 shadow-sm">
          <div className="mb-4 flex items-center justify-between">
            <div>
              <h2 className="text-base font-semibold text-foreground">Receita Recente</h2>
              <p className="text-xs text-muted-foreground mt-0.5">Receita por dia (últimas vendas)</p>
            </div>
          </div>
          {chartData.length > 0 ? (
            <ResponsiveContainer width="100%" height={240}>
              <AreaChart data={chartData} margin={{ top: 4, right: 4, left: 0, bottom: 0 }}>
                <defs>
                  <linearGradient id="gradAmber" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#B45309" stopOpacity={0.25} />
                    <stop offset="95%" stopColor="#B45309" stopOpacity={0} />
                  </linearGradient>
                </defs>
                <CartesianGrid strokeDasharray="3 3" stroke="var(--color-border)" />
                <XAxis
                  dataKey="dia"
                  tick={{ fontSize: 11, fill: 'var(--color-muted-foreground)' }}
                  axisLine={false}
                  tickLine={false}
                />
                <YAxis
                  tick={{ fontSize: 11, fill: 'var(--color-muted-foreground)' }}
                  axisLine={false}
                  tickLine={false}
                  tickFormatter={(v) => `R$${(v / 1000).toFixed(0)}k`}
                />
                <Tooltip
                  contentStyle={{
                    background: 'var(--color-card)',
                    border: '1px solid var(--color-border)',
                    borderRadius: '12px',
                    boxShadow: '0 8px 32px rgba(0,0,0,0.12)',
                    fontSize: '12px',
                  }}
                  formatter={(v: number) => [formatCurrency(v), 'Receita']}
                />
                <Area
                  type="monotone"
                  dataKey="vendas"
                  stroke="#B45309"
                  strokeWidth={2.5}
                  fill="url(#gradAmber)"
                  dot={false}
                  activeDot={{ r: 5, fill: '#B45309', stroke: '#fff', strokeWidth: 2 }}
                />
              </AreaChart>
            </ResponsiveContainer>
          ) : (
            <div className="flex h-60 items-center justify-center">
              <div className="text-center">
                <Package className="mx-auto h-10 w-10 text-muted-foreground/30" />
                <p className="mt-2 text-sm text-muted-foreground">Sem dados de vendas ainda</p>
              </div>
            </div>
          )}
        </div>

        {/* Recent Sales — Stitch style: card list */}
        <div className="rounded-2xl border bg-card shadow-sm overflow-hidden">
          <div className="flex items-center justify-between border-b px-5 py-4">
            <h3 className="text-base font-semibold text-foreground">Vendas Recentes</h3>
            <Link
              to="/vendas"
              className="inline-flex items-center gap-1 text-xs font-medium text-primary hover:underline"
            >
              Ver tudo
              <ArrowRight size={12} />
            </Link>
          </div>

          {recentSales.length === 0 ? (
            <div className="flex flex-col items-center justify-center py-12 px-5">
              <ShoppingCart className="h-10 w-10 text-muted-foreground/30" />
              <p className="mt-3 text-sm text-muted-foreground">Nenhuma venda registrada ainda.</p>
              <Link to="/vendas" className="mt-3 text-sm font-medium text-primary hover:underline">
                Criar primeira venda →
              </Link>
            </div>
          ) : (
            <div className="divide-y">
              {recentSales.map((sale) => {
                const statusInfo = STATUS_VENDA[sale.status as keyof typeof STATUS_VENDA]
                return (
                  <div key={sale.id} className="flex items-center justify-between px-5 py-3.5 hover:bg-muted/50 transition-colors">
                    <div className="flex-1 min-w-0">
                      <p className="text-sm font-medium text-foreground truncate">
                        {sale.clientes?.nome || 'Cliente Final'}
                      </p>
                      <p className="text-xs text-muted-foreground mt-0.5">
                        {sale.data_venda ? formatDate(sale.data_venda, 'dd/MM HH:mm') : '—'}
                      </p>
                    </div>
                    <div className="text-right shrink-0 ml-3">
                      <p className="text-sm font-semibold text-foreground">{formatCurrency(sale.total)}</p>
                      {statusInfo && (
                        <span className={cn('text-[10px] font-medium', statusInfo.color)}>
                          {statusInfo.label}
                        </span>
                      )}
                    </div>
                  </div>
                )
              })}
            </div>
          )}
        </div>
      </div>
    </div>
  )
}
