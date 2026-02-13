import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query'
import { supabase } from '@/lib/supabase'
import type { Cliente, VendaCompleta } from '@/types'

export function useCustomers(filters?: { search?: string }) {
  return useQuery({
    queryKey: ['clientes', filters],
    queryFn: async () => {
      let query = supabase
        .from('clientes')
        .select('*')
        .order('nome')

      if (filters?.search) {
        query = query.ilike('nome', `%${filters.search}%`)
      }

      const { data, error } = await query
      if (error) throw error
      return data as Cliente[]
    },
  })
}

export function useCustomer(id: string | undefined) {
  return useQuery({
    queryKey: ['clientes', id],
    queryFn: async () => {
      const { data, error } = await supabase
        .from('clientes')
        .select('*')
        .eq('id', id!)
        .single()

      if (error) throw error
      return data as Cliente
    },
    enabled: !!id,
  })
}

export function useCustomerHistory(clienteId: string | undefined) {
  return useQuery({
    queryKey: ['clientes', clienteId, 'vendas'],
    queryFn: async () => {
      const { data, error } = await supabase
        .from('vendas')
        .select('*, itens_venda(*, produtos(*)), clientes(*)')
        .eq('cliente_id', clienteId!)
        .order('data_venda', { ascending: false })

      if (error) throw error
      return data as VendaCompleta[]
    },
    enabled: !!clienteId,
  })
}

export function useCreateCustomer() {
  const qc = useQueryClient()
  return useMutation({
    mutationFn: async (
      customer: Omit<
        Cliente,
        'id' | 'created_at' | 'updated_at' | 'total_compras' | 'quantidade_pedidos' | 'ultima_compra'
      >
    ) => {
      const { data, error } = await supabase
        .from('clientes')
        .insert(customer)
        .select()
        .single()

      if (error) throw error
      return data
    },
    onSuccess: () => qc.invalidateQueries({ queryKey: ['clientes'] }),
  })
}

export function useUpdateCustomer() {
  const qc = useQueryClient()
  return useMutation({
    mutationFn: async ({
      id,
      ...updates
    }: { id: string } & Partial<Cliente>) => {
      const { data, error } = await supabase
        .from('clientes')
        .update(updates)
        .eq('id', id)
        .select()
        .single()

      if (error) throw error
      return data
    },
    onSuccess: () => qc.invalidateQueries({ queryKey: ['clientes'] }),
  })
}

export function useDeleteCustomer() {
  const qc = useQueryClient()
  return useMutation({
    mutationFn: async (id: string) => {
      const { error } = await supabase
        .from('clientes')
        .delete()
        .eq('id', id)

      if (error) throw error
    },
    onSuccess: () => qc.invalidateQueries({ queryKey: ['clientes'] }),
  })
}
