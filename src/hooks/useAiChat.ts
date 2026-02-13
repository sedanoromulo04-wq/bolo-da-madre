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
      return data as AiConversa[]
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
      return data as AiMensagem[]
    },
    enabled: !!conversaId,
  })
}

export function useCreateConversation() {
  const qc = useQueryClient()
  return useMutation({
    mutationFn: async (
      conversa: Omit<AiConversa, 'id' | 'created_at' | 'updated_at'>
    ) => {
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
    mutationFn: async ({
      conversaId,
      content,
    }: {
      conversaId: string
      content: string
    }) => {
      // 1. Save user message
      const { error: userMsgError } = await supabase
        .from('ai_mensagens')
        .insert({
          conversa_id: conversaId,
          role: 'user' as const,
          content,
          metadata: null,
        })

      if (userMsgError) throw userMsgError

      // 2. Call AI edge function
      const { data: aiResponse, error: aiError } = await supabase.functions.invoke(
        'ai-chat',
        {
          body: { conversaId, message: content },
        }
      )

      if (aiError) throw aiError

      const assistantContent = aiResponse?.response || aiResponse?.message || ''

      // 3. Save assistant response
      const { data: savedMessage, error: saveMsgError } = await supabase
        .from('ai_mensagens')
        .insert({
          conversa_id: conversaId,
          role: 'assistant' as const,
          content: assistantContent,
          metadata: aiResponse?.metadata || null,
        })
        .select()
        .single()

      if (saveMsgError) throw saveMsgError

      return savedMessage as AiMensagem
    },
    onSuccess: (_data, variables) => {
      qc.invalidateQueries({
        queryKey: ['ai-mensagens', variables.conversaId],
      })
      qc.invalidateQueries({ queryKey: ['ai-conversas'] })
    },
  })
}
