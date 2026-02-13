import { useQuery } from '@tanstack/react-query'
import { supabase } from '@/lib/supabase'
import type { LancamentoFinanceiro, DreData } from '@/types'

export function useDre(startDate: string, endDate: string) {
  return useQuery({
    queryKey: ['dre', startDate, endDate],
    queryFn: async () => {
      const { data, error } = await supabase
        .from('lancamentos_financeiros')
        .select('*')
        .gte('data_lancamento', startDate)
        .lte('data_lancamento', endDate)

      if (error) throw error

      const lancamentos = data as LancamentoFinanceiro[]

      const sumByCategoria = (tipo: string, categoria: string): number =>
        lancamentos
          .filter((l) => l.tipo === tipo && l.categoria === categoria)
          .reduce((sum, l) => sum + l.valor, 0)

      const sumByTipo = (tipo: string): number =>
        lancamentos
          .filter((l) => l.tipo === tipo)
          .reduce((sum, l) => sum + l.valor, 0)

      // Receitas
      const receitaBruta = sumByTipo('receita')
      const taxasPlataforma =
        sumByCategoria('despesa', 'ifood_taxa') +
        sumByCategoria('despesa', 'mercado_livre_taxa')
      const descontos = 0 // Descontos are embedded in vendas, not in lancamentos
      const receitaLiquida = receitaBruta - taxasPlataforma - descontos

      // CMV (Custo das Mercadorias Vendidas)
      const cmv =
        sumByCategoria('despesa', 'ingrediente') +
        sumByCategoria('despesa', 'embalagem')

      const lucroBruto = receitaLiquida - cmv

      // Despesas Operacionais
      const aluguel = sumByCategoria('despesa', 'aluguel')
      const energia = sumByCategoria('despesa', 'energia')
      const agua = sumByCategoria('despesa', 'agua')
      const gas = sumByCategoria('despesa', 'gas')
      const funcionarios = sumByCategoria('despesa', 'funcionario')
      const marketing = sumByCategoria('despesa', 'marketing')
      const embalagens = sumByCategoria('despesa', 'embalagem')
      const equipamentos = sumByCategoria('despesa', 'equipamento')
      const outros = sumByCategoria('despesa', 'outro')
      const totalDespesasOp =
        aluguel + energia + agua + gas + funcionarios + marketing + embalagens + equipamentos + outros

      const resultadoOperacional = lucroBruto - totalDespesasOp

      // Impostos
      const impostos = sumByCategoria('despesa', 'imposto')

      const resultadoLiquido = resultadoOperacional - impostos

      const margemBruta = receitaBruta > 0 ? (lucroBruto / receitaBruta) * 100 : 0
      const margemLiquida = receitaBruta > 0 ? (resultadoLiquido / receitaBruta) * 100 : 0

      return {
        receitaBruta,
        taxasPlataforma,
        descontos,
        receitaLiquida,
        cmv,
        lucroBruto,
        despesasOperacionais: {
          aluguel,
          energia,
          agua,
          gas,
          funcionarios,
          marketing,
          embalagens,
          equipamentos,
          outros,
          total: totalDespesasOp,
        },
        resultadoOperacional,
        impostos,
        resultadoLiquido,
        margemBruta,
        margemLiquida,
      } as DreData
    },
    enabled: !!startDate && !!endDate,
  })
}
