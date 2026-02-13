import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query'
import { supabase } from '@/lib/supabase'
import type { Venda, VendaCompleta } from '@/types'

interface SalesFilters {
  search?: string
  canal?: Venda['canal']
  status?: Venda['status']
  dateRange?: { start: string; end: string }
}

export function useSales(filters?: SalesFilters) {
  return useQuery({
    queryKey: ['vendas', filters],
    queryFn: async () => {
      let query = supabase
        .from('vendas')
        .select('*, itens_venda(*, produtos(*)), clientes(*)')
        .order('data_venda', { ascending: false })

      if (filters?.canal) {
        query = query.eq('canal', filters.canal)
      }
      if (filters?.status) {
        query = query.eq('status', filters.status)
      }
      if (filters?.dateRange?.start) {
        query = query.gte('data_venda', filters.dateRange.start)
      }
      if (filters?.dateRange?.end) {
        query = query.lte('data_venda', filters.dateRange.end)
      }

      const { data, error } = await query
      if (error) throw error
      return data as VendaCompleta[]
    },
  })
}

export function useSale(id: string | undefined) {
  return useQuery({
    queryKey: ['vendas', id],
    queryFn: async () => {
      const { data, error } = await supabase
        .from('vendas')
        .select('*, itens_venda(*, produtos(*)), clientes(*)')
        .eq('id', id!)
        .single()

      if (error) throw error
      return data as VendaCompleta
    },
    enabled: !!id,
  })
}

export function useCreateSale() {
  const qc = useQueryClient()
  return useMutation({
    mutationFn: async (
      sale: Omit<Venda, 'id' | 'numero_venda' | 'created_at' | 'updated_at'>
    ) => {
      const { data, error } = await supabase
        .from('vendas')
        .insert(sale)
        .select()
        .single()

      if (error) throw error
      return data
    },
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ['vendas'] })
      qc.invalidateQueries({ queryKey: ['dashboard-kpis'] })
      qc.invalidateQueries({ queryKey: ['lancamentos'] })
    },
  })
}

export function useUpdateSale() {
  const qc = useQueryClient()
  return useMutation({
    mutationFn: async ({
      id,
      ...updates
    }: { id: string } & Partial<Venda>) => {
      const { data, error } = await supabase
        .from('vendas')
        .update(updates)
        .eq('id', id)
        .select()
        .single()

      if (error) throw error
      return data
    },
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ['vendas'] })
      qc.invalidateQueries({ queryKey: ['dashboard-kpis'] })
    },
  })
}

export function useUpdateSaleStatus() {
  const qc = useQueryClient()
  return useMutation({
    mutationFn: async ({
      id,
      status,
    }: {
      id: string
      status: Venda['status']
    }) => {
      const { data, error } = await supabase
        .from('vendas')
        .update({ status })
        .eq('id', id)
        .select()
        .single()

      if (error) throw error
      return data
    },
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ['vendas'] })
      qc.invalidateQueries({ queryKey: ['dashboard-kpis'] })
    },
  })
}

export function useDeleteSale() {
  const qc = useQueryClient()
  return useMutation({
    mutationFn: async (id: string) => {
      const { error } = await supabase
        .from('vendas')
        .update({ status: 'cancelada' as const })
        .eq('id', id)

      if (error) throw error
    },
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ['vendas'] })
      qc.invalidateQueries({ queryKey: ['dashboard-kpis'] })
      qc.invalidateQueries({ queryKey: ['lancamentos'] })
    },
  })
}
