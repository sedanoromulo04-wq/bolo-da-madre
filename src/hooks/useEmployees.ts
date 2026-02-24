import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query'
import { supabase } from '@/lib/supabase'
import type { Funcionario } from '@/types'

export function useEmployees(filters?: { search?: string }) {
  return useQuery({
    queryKey: ['funcionarios', filters],
    queryFn: async () => {
      let query = supabase.from('funcionarios').select('*').eq('ativo', true).order('nome')
      if (filters?.search) {
        query = query.ilike('nome', `%${filters.search}%`)
      }
      const { data, error } = await query
      if (error) throw error
      return (data ?? []) as Funcionario[]
    },
  })
}

export function useEmployee(id: string | undefined) {
  return useQuery({
    queryKey: ['funcionarios', id],
    queryFn: async () => {
      const { data, error } = await supabase
        .from('funcionarios')
        .select('*')
        .eq('id', id!)
        .single()
      if (error) throw error
      return data as Funcionario
    },
    enabled: !!id,
  })
}

export function useCreateEmployee() {
  const qc = useQueryClient()
  return useMutation({
    mutationFn: async (employee: Omit<Funcionario, 'id' | 'created_at' | 'updated_at'> & { senha?: string }) => {
      // Nota: Em um sistema real com Supabase, a criação de usuários (Auth)
      // geralmente é feita via Service Role ou convite por e-mail.
      // Aqui inserimos apenas na tabela de perfil.
      const { data, error } = await supabase
        .from('funcionarios')
        .insert({
          nome: employee.nome,
          email: employee.email,
          telefone: employee.telefone,
          papel: employee.papel || 'caixa',
          salario: employee.salario,
          ativo: employee.ativo ?? true,
          user_id: employee.user_id // Assume que o user já foi criado no Auth se houver ID
        })
        .select()
        .single()

      if (error) throw error
      return data as Funcionario
    },
    onSuccess: () => qc.invalidateQueries({ queryKey: ['funcionarios'] }),
  })
}

export function useUpdateEmployee() {
  const qc = useQueryClient()
  return useMutation({
    mutationFn: async ({ id, ...updates }: { id: string } & Partial<Funcionario>) => {
      const { data, error } = await supabase
        .from('funcionarios')
        .update(updates)
        .eq('id', id)
        .select()
        .single()
      if (error) throw error
      return data as Funcionario
    },
    onSuccess: () => qc.invalidateQueries({ queryKey: ['funcionarios'] }),
  })
}

export function useDeleteEmployee() {
  const qc = useQueryClient()
  return useMutation({
    mutationFn: async (id: string) => {
      const { error } = await supabase
        .from('funcionarios')
        .update({ ativo: false })
        .eq('id', id)
      if (error) throw error
    },
    onSuccess: () => qc.invalidateQueries({ queryKey: ['funcionarios'] }),
  })
}
