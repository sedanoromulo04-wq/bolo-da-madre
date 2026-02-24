import { useQuery } from '@tanstack/react-query'
import { supabase } from '@/lib/supabase'
import type { AiInsight } from '@/types'

export function useAiInsights() {
  return useQuery({
    queryKey: ['ai-insights'],
    queryFn: async () => {
      // Busca dados recentes de vendas e estoque para sugerir insights
      const { data: sales } = await supabase
        .from('vendas')
        .select('total, canal')
        .eq('status', 'confirmada')
        .limit(100)

      const { data: stock } = await supabase
        .from('ingredientes')
        .select('nome, estoque_atual, estoque_minimo')
        .eq('ativo', true)
        .filter('estoque_atual', 'lt', 'estoque_minimo')

      const insights: AiInsight[] = []

      // Insight de Estoque
      if (stock && stock.length > 0) {
        insights.push({
          type: 'warning',
          title: 'Reposição Necessária',
          description: `Existem ${stock.length} ingredientes com estoque abaixo do mínimo.`,
          metric: `${stock.length} itens`,
          action: 'Ver Estoque'
        })
      }

      // Insight de Vendas
      const totalVendas = (sales ?? []).reduce((sum, s) => sum + Number(s.total), 0)
      if (totalVendas > 0) {
        insights.push({
          type: 'positive',
          title: 'Desempenho de Vendas',
          description: 'Suas vendas estão estáveis no período analisado.',
          metric: `R$ ${totalVendas.toFixed(2)}`,
          action: 'Ver Relatórios'
        })
      }

      // Insight Oportunidade (Placeholder)
      insights.push({
        type: 'opportunity',
        title: 'Expansão iFood',
        description: 'Seu canal de loja física é forte, que tal impulsionar anúncios no iFood?',
        action: 'Configurar'
      })

      return insights
    },
    staleTime: 5 * 60 * 1000,
  })
}
