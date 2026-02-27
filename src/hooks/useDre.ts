import { useQuery } from '@tanstack/react-query'
import { supabase } from '@/lib/supabase'
import type { DreData, LancamentoFinanceiro } from '@/types'

export function useDre(startDate: string, endDate: string) {
  return useQuery({
    queryKey: ['dre', startDate, endDate],
    queryFn: async () => {
      // Busca todos os lançamentos financeiros no período
      const { data, error } = await supabase
        .from('lancamentos_financeiros')
        .select('*')
        .gte('data_lancamento', startDate)
        .lte('data_lancamento', endDate)
        .eq('pago', true)

      if (error) throw error

      const transactions = (data || []) as LancamentoFinanceiro[]

      // Agregação dos valores para o DRE
      const result: DreData = {
        receitaBruta: 0,
        taxasPlataforma: 0,
        descontos: 0,
        receitaLiquida: 0,
        cmv: 0,
        lucroBruto: 0,
        despesasOperacionais: {
          aluguel: 0,
          energia: 0,
          agua: 0,
          gas: 0,
          funcionarios: 0,
          marketing: 0,
          embalagens: 0,
          equipamentos: 0,
          outros: 0,
          total: 0,
        },
        resultadoOperacional: 0,
        impostos: 0,
        resultadoLiquido: 0,
        margemBruta: 0,
        margemLiquida: 0,
      }

      transactions.forEach(t => {
        const valor = Number(t.valor)
        if (t.tipo === 'receita') {
          if (t.categoria === 'venda') result.receitaBruta += valor
        } else {
          // Despesas
          if (t.categoria === 'ifood_taxa' || t.categoria === 'mercado_livre_taxa') {
            result.taxasPlataforma += valor
          } else if (t.categoria === 'imposto') {
            result.impostos += valor
          } else if (t.categoria === 'ingrediente') {
            result.cmv += valor
          } else {
            // Despesas operacionais
            const cat = t.categoria as keyof typeof result.despesasOperacionais
            if (result.despesasOperacionais.hasOwnProperty(cat)) {
              (result.despesasOperacionais as any)[cat] += valor
            } else if (t.categoria === 'embalagem') {
              result.despesasOperacionais.embalagens += valor
            } else if (t.categoria === 'equipamento') {
              result.despesasOperacionais.equipamentos += valor
            } else {
              result.despesasOperacionais.outros += valor
            }
            result.despesasOperacionais.total += valor
          }
        }
      })

      // Cálculos finais
      result.receitaLiquida = result.receitaBruta - result.taxasPlataforma - result.descontos
      result.lucroBruto = result.receitaLiquida - result.cmv
      result.resultadoOperacional = result.lucroBruto - result.despesasOperacionais.total
      result.resultadoLiquido = result.resultadoOperacional - result.impostos

      result.margemBruta = result.receitaLiquida > 0 ? (result.lucroBruto / result.receitaLiquida) * 100 : 0
      result.margemLiquida = result.receitaLiquida > 0 ? (result.resultadoLiquido / result.receitaLiquida) * 100 : 0

      return result
    },
    enabled: !!startDate && !!endDate,
  })
}
