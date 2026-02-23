import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query'
import { supabase } from '@/lib/supabase'
import type { Fornecedor } from '@/types'

export function useSuppliers(filters?: { search?: string }) {
  return useQuery({
    queryKey: ['fornecedores', filters],
    queryFn: async () => {
      let query = supabase
        .from('fornecedores')
        .select('*')
        .eq('ativo', true)
        .order('nome')

      if (filters?.search) {
        query = query.ilike('nome', `%${filters.search}%`)
      }

      const { data, error } = await query
      if (error) throw error
      return data as Fornecedor[]
    },
  })
}

export function useSupplier(id: string | undefined) {
  return useQuery({
    queryKey: ['fornecedores', id],
    queryFn: async () => {
      const { data, error } = await supabase
        .from('fornecedores')
        .select('*')
        .eq('id', id!)
        .single()

      if (error) throw error
      return data as Fornecedor
    },
    enabled: !!id,
  })
}

export function useCreateSupplier() {
  const qc = useQueryClient()
  return useMutation({
    mutationFn: async (
      supplier: Omit<Fornecedor, 'id' | 'created_at' | 'updated_at'>
    ) => {
      const { data, error } = await supabase
        .from('fornecedores')
        .insert(supplier)
        .select()
        .single()

      if (error) throw error
      return data
    },
    onSuccess: () => qc.invalidateQueries({ queryKey: ['fornecedores'] }),
  })
}

export function useUpdateSupplier() {
  const qc = useQueryClient()
  return useMutation({
    mutationFn: async ({
      id,
      ...updates
    }: { id: string } & Partial<Fornecedor>) => {
      const { data, error } = await supabase
        .from('fornecedores')
        .update(updates as any)
        .eq('id', id)
        .select()
        .single()

      if (error) throw error
      return data
    },
    onSuccess: () => qc.invalidateQueries({ queryKey: ['fornecedores'] }),
  })
}

export function useDeleteSupplier() {
  const qc = useQueryClient()
  return useMutation({
    mutationFn: async (id: string) => {
      const { error } = await supabase
        .from('fornecedores')
        .update({ ativo: false })
        .eq('id', id)

      if (error) throw error
    },
    onSuccess: () => qc.invalidateQueries({ queryKey: ['fornecedores'] }),
  })
}
