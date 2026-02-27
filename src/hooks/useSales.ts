import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query'
import { supabase } from '@/lib/supabase'
import type { Venda, VendaCompleta } from '@/types'

export interface SalesFilters {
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
        .select('*, clientes(nome, telefone), itens_venda(*, produtos(nome, preco))')
        .order('data_venda', { ascending: false })

      if (filters?.canal) query = query.eq('canal', filters.canal)
      if (filters?.status) query = query.eq('status', filters.status)
      if (filters?.dateRange?.start) query = query.gte('data_venda', filters.dateRange.start)
      if (filters?.dateRange?.end) query = query.lte('data_venda', filters.dateRange.end)

      const { data, error } = await query
      if (error) throw error
      return (data ?? []) as VendaCompleta[]
    },
  })
}

export function useSale(id: string | undefined) {
  return useQuery({
    queryKey: ['vendas', id],
    queryFn: async () => {
      const { data, error } = await supabase
        .from('vendas')
        .select('*, clientes(*), itens_venda(*, produtos(*))')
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
    mutationFn: async (sale: Omit<Venda, 'id' | 'numero_venda' | 'created_at' | 'updated_at'> & { itens: any[] }) => {
      // Nota: No Supabase, idealmente usaríamos uma function (RPC) para garantir atomicidade
      // mas aqui faremos o insert da venda. O trigger trg_deduzir_estoque cuida do estoque.
      const { data: vendaData, error } = await supabase
        .from('vendas')
        .insert({
          cliente_id: sale.cliente_id,
          funcionario_id: sale.funcionario_id,
          canal: sale.canal,
          subtotal: sale.subtotal,
          desconto: sale.desconto,
          taxa_entrega: sale.taxa_entrega,
          taxa_plataforma: sale.taxa_plataforma,
          total: sale.total,
          forma_pagamento: sale.forma_pagamento,
          observacoes: sale.observacoes,
          status: sale.status || 'pendente',
          data_venda: sale.data_venda || new Date().toISOString(),
          data_entrega: sale.data_entrega ?? null
        })
        .select()
        .single()

      if (error) throw error
      const data = vendaData as Venda

      if (sale.itens && sale.itens.length > 0) {
        const itens = sale.itens.map(item => ({
          ...item,
          venda_id: data.id
        }))
        const { error: itemsError } = await supabase.from('itens_venda').insert(itens)
        if (itemsError) throw itemsError
      }

      return data as Venda
    },
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ['vendas'] })
      qc.invalidateQueries({ queryKey: ['dashboard-kpis'] })
      qc.invalidateQueries({ queryKey: ['finance-transactions'] })
    },
  })
}

export function useUpdateSale() {
  const qc = useQueryClient()
  return useMutation({
    mutationFn: async ({ id, ...updates }: { id: string } & Partial<Venda>) => {
      const { data, error } = await supabase
        .from('vendas')
        .update(updates)
        .eq('id', id)
        .select()
        .single()
      if (error) throw error
      return data as Venda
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
    mutationFn: async ({ id, status }: { id: string; status: Venda['status'] }) => {
      const { data, error } = await supabase
        .from('vendas')
        .update({ status })
        .eq('id', id)
        .select()
        .single()
      if (error) throw error
      return data as Venda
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
      const { error } = await supabase.from('vendas').update({ status: 'cancelada' }).eq('id', id)
      if (error) throw error
    },
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ['vendas'] })
      qc.invalidateQueries({ queryKey: ['dashboard-kpis'] })
    },
  })
}
