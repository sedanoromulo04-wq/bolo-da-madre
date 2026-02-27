import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query'
import { supabase } from '@/lib/supabase'
import type { AiConversa, AiMensagem } from '@/types'

export function useConversations() {
  return useQuery({
    queryKey: ['ai-conversas'],
    queryFn: async () => {
      const { data, error } = await supabase
        .from('ai_conversas')
        .select('*')
        .order('updated_at', { ascending: false })

      if (error) throw error
      return (data ?? []) as AiConversa[]
    },
  })
}

export function useMessages(conversaId: string | undefined) {
  return useQuery({
    queryKey: ['ai-mensagens', conversaId],
    queryFn: async () => {
      const { data, error } = await supabase
        .from('ai_mensagens')
        .select('*')
        .eq('conversa_id', conversaId!)
        .order('created_at', { ascending: true })

      if (error) throw error
      return (data ?? []) as AiMensagem[]
    },
    enabled: !!conversaId,
  })
}

export function useCreateConversation() {
  const qc = useQueryClient()
  return useMutation({
    mutationFn: async (conversa: Omit<AiConversa, 'id' | 'created_at' | 'updated_at'>) => {
      const { data, error } = await supabase
        .from('ai_conversas')
        .insert(conversa)
        .select()
        .single()

      if (error) throw error
      return data as AiConversa
    },
    onSuccess: () => qc.invalidateQueries({ queryKey: ['ai-conversas'] }),
  })
}

export function useSendMessage() {
  const qc = useQueryClient()
  return useMutation({
    mutationFn: async ({ conversaId, content }: { conversaId: string; content: string }) => {
      // 1. Salva a mensagem do usuário
      const { data: userMsg, error: userError } = await supabase
        .from('ai_mensagens')
        .insert({
          conversa_id: conversaId,
          role: 'user' as const,
          content,
          metadata: null
        })
        .select()
        .single()

      if (userError) throw userError

      // Nota: Em um sistema real, aqui chamaríamos uma Edge Function ou API de IA
      // Por enquanto, simulamos uma resposta ou salvamos no banco se houver processamento assíncrono
      return userMsg as AiMensagem
    },
    onSuccess: (_data, variables) => {
      qc.invalidateQueries({ queryKey: ['ai-mensagens', variables.conversaId] })
      qc.invalidateQueries({ queryKey: ['ai-conversas'] })
    },
  })
}
