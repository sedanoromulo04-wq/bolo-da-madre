import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query'
import { supabase } from '@/lib/supabase'
import type { MovimentacaoEstoque, MovimentacaoEstoqueComRelacoes } from '@/types'

export const TIPO_MOVIMENTACAO = {
  entrada: 'Entrada',
  saida: 'Saida',
  ajuste: 'Ajuste',
  producao: 'Producao'
}

export function useStockMovements(ingredientId?: string) {
  return useQuery({
    queryKey: ['stock-movements', ingredientId],
    queryFn: async () => {
      let query = supabase
        .from('movimentacoes_estoque')
        .select(`
          *,
          ingredientes (
            id,
            nome,
            unidade
          ),
          funcionarios (
            nome
          )
        `)
        .order('created_at', { ascending: false })

      if (ingredientId) {
        query = query.eq('ingrediente_id', ingredientId)
      }

      const { data, error } = await query

      if (error) throw error
      return data as MovimentacaoEstoqueComRelacoes[]
    },
  })
}

export function useCreateStockMovement() {
  const qc = useQueryClient()
  return useMutation({
    mutationFn: async (movement: Omit<MovimentacaoEstoque, 'id' | 'created_at'>) => {
      const { data, error } = await supabase
        .from('movimentacoes_estoque')
        .insert(movement as any)
        .select()
        .single()

      if (error) throw error
      return data
    },
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ['stock-movements'] })
      qc.invalidateQueries({ queryKey: ['ingredientes'] })
    },
  })
}
