import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query'
import { supabase } from '@/lib/supabase'
import type { Categoria } from '@/types'

export function useCategories(filters?: { search?: string }) {
  return useQuery({
    queryKey: ['categorias', filters],
    queryFn: async () => {
      let query = supabase
        .from('categorias')
        .select('*')
        .eq('ativo', true)
        .order('nome')

      if (filters?.search) {
        query = query.ilike('nome', `%${filters.search}%`)
      }

      const { data, error } = await query
      if (error) throw error
      return data as Categoria[]
    },
  })
}

export function useCategory(id: string | undefined) {
  return useQuery({
    queryKey: ['categorias', id],
    queryFn: async () => {
      const { data, error } = await supabase
        .from('categorias')
        .select('*')
        .eq('id', id!)
        .single()

      if (error) throw error
      return data as Categoria
    },
    enabled: !!id,
  })
}

export function useCreateCategory() {
  const qc = useQueryClient()
  return useMutation({
    mutationFn: async (
      category: Omit<Categoria, 'id' | 'created_at' | 'updated_at'>
    ) => {
      const { data, error } = await supabase
        .from('categorias')
        .insert(category)
        .select()
        .single()

      if (error) throw error
      return data
    },
    onSuccess: () => qc.invalidateQueries({ queryKey: ['categorias'] }),
  })
}

export function useUpdateCategory() {
  const qc = useQueryClient()
  return useMutation({
    mutationFn: async ({
      id,
      ...updates
    }: { id: string } & Partial<Categoria>) => {
      const { data, error } = await supabase
        .from('categorias')
        .update(updates)
        .eq('id', id)
        .select()
        .single()

      if (error) throw error
      return data
    },
    onSuccess: () => qc.invalidateQueries({ queryKey: ['categorias'] }),
  })
}

export function useDeleteCategory() {
  const qc = useQueryClient()
  return useMutation({
    mutationFn: async (id: string) => {
      const { error } = await supabase
        .from('categorias')
        .update({ ativo: false })
        .eq('id', id)

      if (error) throw error
    },
    onSuccess: () => qc.invalidateQueries({ queryKey: ['categorias'] }),
  })
}
