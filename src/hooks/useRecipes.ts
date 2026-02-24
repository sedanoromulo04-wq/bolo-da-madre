import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query'
import { supabase } from '@/lib/supabase'
import type { Receita, ReceitaComIngrediente } from '@/types'

export function useRecipesByProduct(produtoId: string | undefined) {
  return useQuery({
    queryKey: ['receitas', produtoId],
    queryFn: async () => {
      const { data, error } = await supabase
        .from('receitas')
        .select('*, ingredientes(*)')
        .eq('produto_id', produtoId!)
      if (error) throw error
      return data as ReceitaComIngrediente[]
    },
    enabled: !!produtoId,
  })
}

export function useCreateRecipeItem() {
  const qc = useQueryClient()
  return useMutation({
    mutationFn: async (item: Omit<Receita, 'id'>) => {
      const { data, error } = await supabase
        .from('receitas')
        .insert(item)
        .select()
        .single()
      if (error) throw error
      return data as Receita
    },
    onSuccess: (_data, variables) => {
      qc.invalidateQueries({ queryKey: ['receitas', variables.produto_id] })
      qc.invalidateQueries({ queryKey: ['product-cost'] })
    },
  })
}

export function useDeleteRecipeItem() {
  const qc = useQueryClient()
  return useMutation({
    mutationFn: async (id: string) => {
      const { error } = await supabase.from('receitas').delete().eq('id', id)
      if (error) throw error
    },
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ['receitas'] })
      qc.invalidateQueries({ queryKey: ['product-cost'] })
    },
  })
}

export function useProductCost(produtoId: string | undefined) {
  return useQuery({
    queryKey: ['product-cost', produtoId],
    queryFn: async () => {
      const { data, error } = await supabase
        .from('receitas')
        .select('*, ingredientes(custo_unitario)')
        .eq('produto_id', produtoId!)

      if (error) throw error

      return (data ?? []).reduce((sum, item: any) => {
        return sum + (item.quantidade * (item.ingredientes?.custo_unitario || 0))
      }, 0)
    },
    enabled: !!produtoId,
  })
}
