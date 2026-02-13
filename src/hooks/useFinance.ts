import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query'
import { supabase } from '@/lib/supabase'
import type { LancamentoFinanceiro, PeriodFilter } from '@/types'

export const CATEGORIAS_FINANCEIRAS = {
  venda: 'Venda',
  ingrediente: 'Ingrediente',
  embalagem: 'Embalagem',
  aluguel: 'Aluguel',
  energia: 'Energia',
  agua: 'Agua',
  gas: 'Gas',
  funcionario: 'Funcionario',
  marketing: 'Marketing',
  equipamento: 'Equipamento',
  ifood_taxa: 'Taxa iFood',
  mercado_livre_taxa: 'Taxa Mercado Livre',
  imposto: 'Imposto',
  outro: 'Outro',
} as const

export function useFinanceTransactions(period?: PeriodFilter) {
  return useQuery({
    queryKey: ['finance-transactions', period],
    queryFn: async () => {
      let query = supabase
        .from('lancamentos_financeiros')
        .select('*')
        .order('data_lancamento', { ascending: false })

      if (period) {
        query = query
          .gte('data_lancamento', period.startDate)
          .lte('data_lancamento', period.endDate)
      }

      const { data, error } = await query
      if (error) throw error
      return data as LancamentoFinanceiro[]
    },
  })
}

export function useCreateTransaction() {
  const qc = useQueryClient()
  return useMutation({
    mutationFn: async (transaction: Omit<LancamentoFinanceiro, 'id' | 'created_at' | 'updated_at'>) => {
      const { data, error } = await supabase
        .from('lancamentos_financeiros')
        .insert(transaction as any)
        .select()
        .single()

      if (error) throw error
      return data
    },
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ['finance-transactions'] })
    },
  })
}

export function useUpdateTransaction() {
  const qc = useQueryClient()
  return useMutation({
    mutationFn: async ({ id, ...transaction }: Partial<LancamentoFinanceiro> & { id: string }) => {
      const { data, error } = await supabase
        .from('lancamentos_financeiros')
        .update(transaction as any)
        .eq('id', id)
        .select()
        .single()

      if (error) throw error
      return data
    },
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ['finance-transactions'] })
    },
  })
}

export function useDeleteTransaction() {
  const qc = useQueryClient()
  return useMutation({
    mutationFn: async (id: string) => {
      const { error } = await supabase
        .from('lancamentos_financeiros')
        .delete()
        .eq('id', id)

      if (error) throw error
    },
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ['finance-transactions'] })
    },
  })
}
