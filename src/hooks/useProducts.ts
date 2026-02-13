import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query'
import { supabase } from '@/lib/supabase'
import type { Produto, ProdutoComCategoria } from '@/types'

export function useProducts(filters?: { search?: string; categoriaId?: string }) {
  return useQuery({
    queryKey: ['produtos', filters],
    queryFn: async () => {
      let query = supabase
        .from('produtos')
        .select('*, categorias(nome)')
        .eq('ativo', true)
        .order('nome')

      if (filters?.search) {
        query = query.ilike('nome', `%${filters.search}%`)
      }
      if (filters?.categoriaId) {
        query = query.eq('categoria_id', filters.categoriaId)
      }

      const { data, error } = await query
      if (error) throw error
      return data as ProdutoComCategoria[]
    },
  })
}

export function useProduct(id: string | undefined) {
  return useQuery({
    queryKey: ['produtos', id],
    queryFn: async () => {
      const { data, error } = await supabase
        .from('produtos')
        .select('*, categorias(nome)')
        .eq('id', id!)
        .single()

      if (error) throw error
      return data as ProdutoComCategoria
    },
    enabled: !!id,
  })
}

export function useCreateProduct() {
  const qc = useQueryClient()
  return useMutation({
    mutationFn: async (
      product: Omit<Produto, 'id' | 'created_at' | 'updated_at'>
    ) => {
      const { data, error } = await supabase
        .from('produtos')
        .insert(product)
        .select()
        .single()

      if (error) throw error
      return data
    },
    onSuccess: () => qc.invalidateQueries({ queryKey: ['produtos'] }),
  })
}

export function useUpdateProduct() {
  const qc = useQueryClient()
  return useMutation({
    mutationFn: async ({
      id,
      ...updates
    }: { id: string } & Partial<Produto>) => {
      const { data, error } = await supabase
        .from('produtos')
        .update(updates)
        .eq('id', id)
        .select()
        .single()

      if (error) throw error
      return data
    },
    onSuccess: () => qc.invalidateQueries({ queryKey: ['produtos'] }),
  })
}

export function useDeleteProduct() {
  const qc = useQueryClient()
  return useMutation({
    mutationFn: async (id: string) => {
      const { error } = await supabase
        .from('produtos')
        .update({ ativo: false })
        .eq('id', id)

      if (error) throw error
    },
    onSuccess: () => qc.invalidateQueries({ queryKey: ['produtos'] }),
  })
}
