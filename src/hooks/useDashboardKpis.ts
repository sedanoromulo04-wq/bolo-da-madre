import { useQuery } from '@tanstack/react-query'
import { supabase } from '@/lib/supabase'
import type { KpiData } from '@/types'

export function useDashboardKpis(month: number, year: number) {
  return useQuery({
    queryKey: ['dashboard-kpis', month, year],
    queryFn: async () => {
      // Current month date range
      const startDate = `${year}-${String(month).padStart(2, '0')}-01`
      const lastDay = new Date(year, month, 0).getDate()
      const endDate = `${year}-${String(month).padStart(2, '0')}-${lastDay}`

      // Previous month date range
      const prevMonth = month === 1 ? 12 : month - 1
      const prevYear = month === 1 ? year - 1 : year
      const prevStartDate = `${prevYear}-${String(prevMonth).padStart(2, '0')}-01`
      const prevLastDay = new Date(prevYear, prevMonth, 0).getDate()
      const prevEndDate = `${prevYear}-${String(prevMonth).padStart(2, '0')}-${prevLastDay}`

      // Fetch current month sales
      const { data: currentSales, error: currentError } = await supabase
        .from('vendas')
        .select('id, total')
        .gte('data_venda', startDate)
        .lte('data_venda', endDate)
        .neq('status', 'cancelada')

      if (currentError) throw currentError

      // Fetch previous month sales
      const { data: prevSales, error: prevError } = await supabase
        .from('vendas')
        .select('id, total')
        .gte('data_venda', prevStartDate)
        .lte('data_venda', prevEndDate)
        .neq('status', 'cancelada')

      if (prevError) throw prevError

      // Top selling product (by count of itens_venda in the current month)
      const { data: topProducts, error: topError } = await supabase
        .from('itens_venda')
        .select('produto_id, produtos(nome), vendas!inner(data_venda, status)')
        .gte('vendas.data_venda', startDate)
        .lte('vendas.data_venda', endDate)
        .neq('vendas.status', 'cancelada')

      if (topError) throw topError

      // Count products by product_id
      const productCounts: Record<string, { count: number; nome: string }> = {}
      for (const item of topProducts as Array<{
        produto_id: string
        produtos: { nome: string } | null
      }>) {
        if (!productCounts[item.produto_id]) {
          productCounts[item.produto_id] = {
            count: 0,
            nome: item.produtos?.nome || 'Desconhecido',
          }
        }
        productCounts[item.produto_id].count++
      }

      const topProduct = Object.values(productCounts).sort(
        (a, b) => b.count - a.count
      )[0]

      // Top canal (by count of vendas in the current month)
      const { data: canalData, error: canalError } = await supabase
        .from('vendas')
        .select('canal')
        .gte('data_venda', startDate)
        .lte('data_venda', endDate)
        .neq('status', 'cancelada')

      if (canalError) throw canalError

      const canalCounts: Record<string, number> = {}
      for (const v of canalData || []) {
        canalCounts[v.canal] = (canalCounts[v.canal] || 0) + 1
      }
      const topCanal = Object.entries(canalCounts).sort(
        (a, b) => b[1] - a[1]
      )[0]

      // Low stock count
      const { data: ingredients, error: stockError } = await supabase
        .from('ingredientes')
        .select('estoque_atual, estoque_minimo')
        .eq('ativo', true)

      if (stockError) throw stockError

      const itensEstoqueBaixo = (ingredients || []).filter(
        (i) => i.estoque_atual < i.estoque_minimo
      ).length

      // Calculate KPIs
      const receitaMes = (currentSales || []).reduce(
        (sum, s) => sum + s.total,
        0
      )
      const receitaMesAnterior = (prevSales || []).reduce(
        (sum, s) => sum + s.total,
        0
      )
      const quantidadeVendas = currentSales?.length || 0
      const ticketMedio = quantidadeVendas > 0 ? receitaMes / quantidadeVendas : 0
      const margemLucro =
        receitaMes > 0 && receitaMesAnterior > 0
          ? ((receitaMes - receitaMesAnterior) / receitaMesAnterior) * 100
          : 0

      return {
        receitaMes,
        receitaMesAnterior,
        quantidadeVendas,
        ticketMedio,
        margemLucro,
        itensEstoqueBaixo,
        topCanal: topCanal?.[0] || '-',
        topProduto: topProduct?.nome || '-',
      } as KpiData
    },
  })
}
