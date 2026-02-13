import { useState } from 'react'
import {
  DollarSign,
  ShoppingCart,
  Receipt,
  TrendingUp,
  AlertTriangle,
  Award,
  Lightbulb,
  ArrowRight,
} from 'lucide-react'
import {
  AreaChart,
  Area,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
} from 'recharts'
import { StatCard } from '@/components/shared/StatCard'
import { ChartCard } from '@/components/shared/ChartCard'
import { LoadingState } from '@/components/shared/LoadingState'
import { formatCurrency, formatPercent, formatDate, formatNumber } from '@/lib/formatters'
import { CANAIS_VENDA, STATUS_VENDA } from '@/lib/constants'
import { cn } from '@/lib/utils'
import type { AiInsight, KpiData } from '@/types'

// ---------------------------------------------------------------------------
// Mock hooks (will be replaced when DB is connected)
// ---------------------------------------------------------------------------

function useDashboardKpis() {
  return { data: undefined as KpiData | undefined, isLoading: false }
}

function useAiInsights() {
  return { data: undefined as AiInsight[] | undefined, isLoading: false }
}

// ---------------------------------------------------------------------------
// Mock Data
// ---------------------------------------------------------------------------

const MOCK_KPIS: KpiData = {
  receitaMes: 28750,
  receitaMesAnterior: 24300,
  quantidadeVendas: 142,
  ticketMedio: 202.46,
  margemLucro: 38.5,
  itensEstoqueBaixo: 3,
  topCanal: 'ifood',
  topProduto: 'Bolo de Chocolate',
}

const MOCK_INSIGHTS: AiInsight[] = [
  {
    type: 'positive',
    title: 'Vendas em alta',
    description: 'Suas vendas cresceram 18.3% em relacao ao mes anterior. O canal iFood lidera com 45% das vendas.',
    metric: '+18.3%',
    action: 'Continuar investindo no iFood',
  },
  {
    type: 'warning',
    title: 'Estoque baixo',
    description: '3 ingredientes estao com estoque abaixo do minimo. Faca a reposicao para evitar paradas na producao.',
    metric: '3 itens',
    action: 'Ver estoque',
  },
  {
    type: 'opportunity',
    title: 'Oportunidade de lucro',
    description: 'O Bolo Red Velvet tem margem de 52% e vendas crescentes. Considere promove-lo nos canais digitais.',
    metric: '52% margem',
    action: 'Ver produto',
  },
]

const MOCK_DAILY_SALES = Array.from({ length: 30 }, (_, i) => ({
  dia: `${String(i + 1).padStart(2, '0')}/01`,
  vendas: Math.floor(Math.random() * 800 + 400),
  pedidos: Math.floor(Math.random() * 8 + 2),
}))

const MOCK_TOP_PRODUCTS = [
  { nome: 'Bolo de Chocolate', vendas: 45 },
  { nome: 'Bolo Red Velvet', vendas: 38 },
  { nome: 'Bolo de Cenoura', vendas: 32 },
  { nome: 'Bolo de Morango', vendas: 28 },
  { nome: 'Bolo de Limao', vendas: 22 },
]

const MOCK_RECENT_SALES = [
  { id: '1', numero: 1042, data: '2025-01-15T14:30:00', cliente: 'Maria Silva', canal: 'ifood' as const, status: 'entregue' as const, total: 189.9 },
  { id: '2', numero: 1041, data: '2025-01-15T12:15:00', cliente: 'Joao Santos', canal: 'loja_fisica' as const, status: 'pronta' as const, total: 245.0 },
  { id: '3', numero: 1040, data: '2025-01-15T10:00:00', cliente: 'Ana Costa', canal: 'site' as const, status: 'em_producao' as const, total: 320.0 },
  { id: '4', numero: 1039, data: '2025-01-14T16:45:00', cliente: 'Pedro Oliveira', canal: 'mercado_livre' as const, status: 'entregue' as const, total: 150.0 },
  { id: '5', numero: 1038, data: '2025-01-14T09:30:00', cliente: 'Lucia Ferreira', canal: 'ifood' as const, status: 'entregue' as const, total: 275.5 },
]

// ---------------------------------------------------------------------------
// Component
// ---------------------------------------------------------------------------

export default function Dashboard() {
  const { data: kpiData } = useDashboardKpis()
  const { data: insightsData } = useAiInsights()

  const kpis = kpiData ?? MOCK_KPIS
  const insights = insightsData ?? MOCK_INSIGHTS

  const receitaTrend = kpis.receitaMesAnterior
    ? Number((((kpis.receitaMes - kpis.receitaMesAnterior) / kpis.receitaMesAnterior) * 100).toFixed(1))
    : 0

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col gap-1 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="text-3xl font-bold tracking-tight text-foreground">Dashboard</h1>
          <p className="text-sm text-muted-foreground">
            {formatDate(new Date(), "EEEE, dd 'de' MMMM 'de' yyyy")}
          </p>
        </div>
      </div>

      {/* KPI Cards */}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-6">
        <StatCard
          title="Receita do Mes"
          value={formatCurrency(kpis.receitaMes)}
          icon={DollarSign}
          trend={receitaTrend}
          trendLabel="vs. mes anterior"
        />
        <StatCard
          title="Vendas do Mes"
          value={formatNumber(kpis.quantidadeVendas)}
          icon={ShoppingCart}
          trend={12}
          trendLabel="vs. mes anterior"
        />
        <StatCard
          title="Ticket Medio"
          value={formatCurrency(kpis.ticketMedio)}
          icon={Receipt}
          trend={5.2}
          trendLabel="vs. mes anterior"
        />
        <StatCard
          title="Margem de Lucro"
          value={formatPercent(kpis.margemLucro)}
          icon={TrendingUp}
          trend={2.1}
          trendLabel="vs. mes anterior"
        />
        <StatCard
          title="Estoque Baixo"
          value={String(kpis.itensEstoqueBaixo)}
          icon={AlertTriangle}
          className={kpis.itensEstoqueBaixo > 0 ? 'border-red-200 dark:border-red-900/50' : ''}
        />
        <StatCard
          title="Top Produto"
          value={kpis.topProduto}
          icon={Award}
        />
      </div>

      {/* AI Insights */}
      <div className="space-y-3">
        <div className="flex items-center gap-2">
          <Lightbulb className="h-5 w-5 text-yellow-500" />
          <h2 className="text-lg font-semibold text-foreground">Insights da IA</h2>
        </div>
        <div className="grid grid-cols-1 gap-4 md:grid-cols-3">
          {insights.map((insight, idx) => (
            <div
              key={idx}
              className={cn(
                'rounded-xl border p-5 shadow-sm',
                insight.type === 'positive' && 'border-green-200 bg-green-50/50 dark:border-green-900/50 dark:bg-green-950/20',
                insight.type === 'warning' && 'border-yellow-200 bg-yellow-50/50 dark:border-yellow-900/50 dark:bg-yellow-950/20',
                insight.type === 'opportunity' && 'border-blue-200 bg-blue-50/50 dark:border-blue-900/50 dark:bg-blue-950/20'
              )}
            >
              <div className="flex items-start justify-between">
                <h3 className="font-semibold text-foreground">{insight.title}</h3>
                {insight.metric && (
                  <span
                    className={cn(
                      'rounded-full px-2 py-0.5 text-xs font-bold',
                      insight.type === 'positive' && 'bg-green-100 text-green-700 dark:bg-green-900/30 dark:text-green-400',
                      insight.type === 'warning' && 'bg-yellow-100 text-yellow-700 dark:bg-yellow-900/30 dark:text-yellow-400',
                      insight.type === 'opportunity' && 'bg-blue-100 text-blue-700 dark:bg-blue-900/30 dark:text-blue-400'
                    )}
                  >
                    {insight.metric}
                  </span>
                )}
              </div>
              <p className="mt-2 text-sm text-muted-foreground">{insight.description}</p>
              {insight.action && (
                <button
                  type="button"
                  className="mt-3 inline-flex items-center gap-1 text-sm font-medium text-primary hover:underline"
                >
                  {insight.action}
                  <ArrowRight className="h-3.5 w-3.5" />
                </button>
              )}
            </div>
          ))}
        </div>
      </div>

      {/* Charts */}
      <div className="grid grid-cols-1 gap-4 lg:grid-cols-2">
        <ChartCard title="Vendas Diarias" subtitle="Receita dos ultimos 30 dias">
          <ResponsiveContainer width="100%" height={300}>
            <AreaChart data={MOCK_DAILY_SALES}>
              <CartesianGrid strokeDasharray="3 3" className="stroke-muted" />
              <XAxis dataKey="dia" className="text-xs" tick={{ fill: 'hsl(var(--muted-foreground))' }} />
              <YAxis className="text-xs" tick={{ fill: 'hsl(var(--muted-foreground))' }} />
              <Tooltip
                contentStyle={{
                  backgroundColor: 'hsl(var(--card))',
                  border: '1px solid hsl(var(--border))',
                  borderRadius: '8px',
                }}
                formatter={(value: number) => [formatCurrency(value), 'Vendas']}
              />
              <Area
                type="monotone"
                dataKey="vendas"
                stroke="hsl(var(--primary))"
                fill="hsl(var(--primary))"
                fillOpacity={0.1}
                strokeWidth={2}
              />
            </AreaChart>
          </ResponsiveContainer>
        </ChartCard>

        <ChartCard title="Top 5 Produtos" subtitle="Mais vendidos no mes">
          <ResponsiveContainer width="100%" height={300}>
            <BarChart data={MOCK_TOP_PRODUCTS} layout="vertical">
              <CartesianGrid strokeDasharray="3 3" className="stroke-muted" />
              <XAxis type="number" tick={{ fill: 'hsl(var(--muted-foreground))' }} />
              <YAxis
                type="category"
                dataKey="nome"
                width={120}
                tick={{ fill: 'hsl(var(--muted-foreground))', fontSize: 12 }}
              />
              <Tooltip
                contentStyle={{
                  backgroundColor: 'hsl(var(--card))',
                  border: '1px solid hsl(var(--border))',
                  borderRadius: '8px',
                }}
              />
              <Bar dataKey="vendas" fill="hsl(var(--primary))" radius={[0, 4, 4, 0]} />
            </BarChart>
          </ResponsiveContainer>
        </ChartCard>
      </div>

      {/* Recent Sales */}
      <div className="rounded-xl border bg-card shadow-sm">
        <div className="border-b p-4">
          <h3 className="text-lg font-semibold text-card-foreground">Vendas Recentes</h3>
          <p className="text-sm text-muted-foreground">Ultimas 5 vendas realizadas</p>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead>
              <tr className="border-b bg-muted/50">
                <th className="px-4 py-3 text-left font-medium text-muted-foreground">#</th>
                <th className="px-4 py-3 text-left font-medium text-muted-foreground">Data</th>
                <th className="px-4 py-3 text-left font-medium text-muted-foreground">Cliente</th>
                <th className="px-4 py-3 text-left font-medium text-muted-foreground">Canal</th>
                <th className="px-4 py-3 text-left font-medium text-muted-foreground">Status</th>
                <th className="px-4 py-3 text-right font-medium text-muted-foreground">Total</th>
              </tr>
            </thead>
            <tbody>
              {MOCK_RECENT_SALES.map((sale) => (
                <tr key={sale.id} className="border-b transition-colors hover:bg-muted/50">
                  <td className="px-4 py-3 font-medium text-foreground">#{sale.numero}</td>
                  <td className="px-4 py-3 text-muted-foreground">{formatDate(sale.data, "dd/MM HH:mm")}</td>
                  <td className="px-4 py-3 text-foreground">{sale.cliente}</td>
                  <td className="px-4 py-3">
                    <span
                      className="inline-flex items-center rounded-full px-2 py-0.5 text-xs font-medium text-white"
                      style={{ backgroundColor: CANAIS_VENDA[sale.canal].color }}
                    >
                      {CANAIS_VENDA[sale.canal].label}
                    </span>
                  </td>
                  <td className="px-4 py-3">
                    <span
                      className={cn(
                        'inline-flex items-center rounded-full px-2 py-0.5 text-xs font-medium',
                        STATUS_VENDA[sale.status].color
                      )}
                    >
                      {STATUS_VENDA[sale.status].label}
                    </span>
                  </td>
                  <td className="px-4 py-3 text-right font-medium text-foreground">
                    {formatCurrency(sale.total)}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  )
}
