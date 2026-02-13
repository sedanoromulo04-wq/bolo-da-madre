import { useQuery } from '@tanstack/react-query'
import { supabase } from '@/lib/supabase'
import type { AiInsight } from '@/types'

export function useAiInsights() {
  return useQuery({
    queryKey: ['ai-insights'],
    queryFn: async () => {
      const { data, error } = await supabase.functions.invoke('ai-insights')

      if (error) throw error

      return (data?.insights || data || []) as AiInsight[]
    },
    staleTime: 5 * 60 * 1000, // 5 minutes
  })
}
