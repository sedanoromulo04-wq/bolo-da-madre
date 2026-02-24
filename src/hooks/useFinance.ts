import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query'
import { supabase } from '@/lib/supabase'
import type { LancamentoFinanceiro, PeriodFilter } from '@/types'

export const CATEGORIAS_FINANCEIRAS = {
  venda: 'Venda',
  ingrediente: 'Ingrediente',
  embalagem: 'Embalagem',
  aluguel: 'Aluguel',
  energia: 'Energia',
  agua: 'Água',
  gas: 'Gás',
  funcionario: 'Funcionário',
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
      let query = supabase.from('lancamentos_financeiros').select('*').order('data_lancamento', { ascending: false })

      if (period?.startDate) {
        query = query.gte('data_lancamento', period.startDate)
      }
      if (period?.endDate) {
        query = query.lte('data_lancamento', period.endDate)
      }

      const { data, error } = await query
      if (error) throw error
      return (data ?? []) as LancamentoFinanceiro[]
    },
  })
}

export function useCreateTransaction() {
  const qc = useQueryClient()
  return useMutation({
    mutationFn: async (transaction: Omit<LancamentoFinanceiro, 'id' | 'created_at' | 'updated_at'>) => {
      const { data, error } = await supabase
        .from('lancamentos_financeiros')
        .insert(transaction)
        .select()
        .single()
      if (error) throw error
      return data as LancamentoFinanceiro
    },
    onSuccess: () => qc.invalidateQueries({ queryKey: ['finance-transactions'] }),
  })
}

export function useUpdateTransaction() {
  const qc = useQueryClient()
  return useMutation({
    mutationFn: async ({ id, ...updates }: Partial<LancamentoFinanceiro> & { id: string }) => {
      const { data, error } = await supabase
        .from('lancamentos_financeiros')
        .update(updates)
        .eq('id', id)
        .select()
        .single()
      if (error) throw error
      return data as LancamentoFinanceiro
    },
    onSuccess: () => qc.invalidateQueries({ queryKey: ['finance-transactions'] }),
  })
}

export function useDeleteTransaction() {
  const qc = useQueryClient()
  return useMutation({
    mutationFn: async (id: string) => {
      const { error } = await supabase.from('lancamentos_financeiros').delete().eq('id', id)
      if (error) throw error
    },
    onSuccess: () => qc.invalidateQueries({ queryKey: ['finance-transactions'] }),
  })
}
