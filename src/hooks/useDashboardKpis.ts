import { useQuery } from '@tanstack/react-query'
import { supabase } from '@/lib/supabase'
import type { KpiData } from '@/types'

export function useDashboardKpis(month: number, year: number) {
  return useQuery({
    queryKey: ['dashboard-kpis', month, year],
    queryFn: async () => {
      // Data range para o mês atual
      const startDate = new Date(year, month - 1, 1).toISOString()
      const endDate = new Date(year, month, 0, 23, 59, 59).toISOString()

      // Data range para o mês anterior
      const prevMonth = month === 1 ? 12 : month - 1
      const prevYear = month === 1 ? year - 1 : year
      const prevStartDate = new Date(prevYear, prevMonth - 1, 1).toISOString()
      const prevEndDate = new Date(prevYear, prevMonth, 0, 23, 59, 59).toISOString()

      // 1. Receita do mês atual
      const { data: salesCurrentRaw } = await supabase
        .from('vendas')
        .select('total, canal, itens_venda(produto_id, produtos(nome))')
        .eq('status', 'confirmada')
        .gte('data_venda', startDate)
        .lte('data_venda', endDate)
      const salesCurrent = salesCurrentRaw as any[] | null

      // 2. Receita do mês anterior
      const { data: salesPrev } = await supabase
        .from('vendas')
        .select('total')
        .eq('status', 'confirmada')
        .gte('data_venda', prevStartDate)
        .lte('data_venda', prevEndDate)

      // 3. Itens com estoque baixo (comparação entre colunas feita no client-side)
      const { data: ingredientesData } = await supabase
        .from('ingredientes')
        .select('estoque_atual, estoque_minimo')
        .eq('ativo', true)
      const inventoryCount = (ingredientesData || []).filter(
        i => Number(i.estoque_atual) < Number(i.estoque_minimo)
      ).length

      const receitaMes = (salesCurrent ?? []).reduce((sum, s) => sum + Number(s.total), 0)
      const receitaMesAnterior = (salesPrev ?? []).reduce((sum, s) => sum + Number(s.total), 0)

      // Agregações básicas para KPIs
      const canais: Record<string, number> = {}
      const produtos: Record<string, number> = {}

      salesCurrent?.forEach(s => {
        canais[s.canal] = (canais[s.canal] || 0) + Number(s.total)
        s.itens_venda?.forEach((iv: any) => {
          const nome = iv.produtos?.nome || 'Desconhecido'
          produtos[nome] = (produtos[nome] || 0) + iv.quantidade
        })
      })

      const topCanal = Object.entries(canais).sort((a, b) => b[1] - a[1])[0]?.[0] || '-'
      const topProduto = Object.entries(produtos).sort((a, b) => b[1] - a[1])[0]?.[0] || '-'

      return {
        receitaMes,
        receitaMesAnterior,
        quantidadeVendas: salesCurrent?.length || 0,
        ticketMedio: salesCurrent?.length ? receitaMes / salesCurrent.length : 0,
        margemLucro: 0, // Cálculo mais complexo exigiria CMV
        itensEstoqueBaixo: inventoryCount || 0,
        topCanal: topCanal.toLowerCase().replace('_', ' '),
        topProduto,
      } as KpiData
    },
  })
}
