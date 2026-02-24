import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query'
import { supabase } from '@/lib/supabase'
import type { Ingrediente } from '@/types'

export function useIngredients(filters?: { search?: string }) {
  return useQuery({
    queryKey: ['ingredientes', filters],
    queryFn: async () => {
      let query = supabase.from('ingredientes').select('*, fornecedores(nome)').eq('ativo', true).order('nome')
      if (filters?.search) {
        query = query.ilike('nome', `%${filters.search}%`)
      }
      const { data, error } = await query
      if (error) throw error
      return (data ?? []) as (Ingrediente & { fornecedores: { nome: string } | null })[]
    },
  })
}

export function useIngredient(id: string | undefined) {
  return useQuery({
    queryKey: ['ingredientes', id],
    queryFn: async () => {
      const { data, error } = await supabase
        .from('ingredientes')
        .select('*, fornecedores(nome)')
        .eq('id', id!)
        .single()
      if (error) throw error
      return data as Ingrediente
    },
    enabled: !!id,
  })
}

export function useCreateIngredient() {
  const qc = useQueryClient()
  return useMutation({
    mutationFn: async (ingredient: Omit<Ingrediente, 'id' | 'created_at' | 'updated_at'>) => {
      const { data, error } = await supabase
        .from('ingredientes')
        .insert(ingredient)
        .select()
        .single()
      if (error) throw error
      return data as Ingrediente
    },
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ['ingredientes'] })
      qc.invalidateQueries({ queryKey: ['stock'] })
    },
  })
}

export function useUpdateIngredient() {
  const qc = useQueryClient()
  return useMutation({
    mutationFn: async ({ id, ...updates }: { id: string } & Partial<Ingrediente>) => {
      const { data, error } = await supabase
        .from('ingredientes')
        .update(updates)
        .eq('id', id)
        .select()
        .single()
      if (error) throw error
      return data as Ingrediente
    },
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ['ingredientes'] })
      qc.invalidateQueries({ queryKey: ['stock'] })
    },
  })
}

export function useDeleteIngredient() {
  const qc = useQueryClient()
  return useMutation({
    mutationFn: async (id: string) => {
      const { error } = await supabase.from('ingredientes').update({ ativo: false }).eq('id', id)
      if (error) throw error
    },
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ['ingredientes'] })
      qc.invalidateQueries({ queryKey: ['stock'] })
    },
  })
}
