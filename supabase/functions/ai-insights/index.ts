import { createClient } from 'https://esm.sh/@supabase/supabase-js@2'

const corsHeaders = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Headers': 'authorization, x-client-info, apikey, content-type',
}

Deno.serve(async (req) => {
  if (req.method === 'OPTIONS') {
    return new Response('ok', { headers: corsHeaders })
  }

  try {
    const anthropicApiKey = Deno.env.get('ANTHROPIC_API_KEY')
    if (!anthropicApiKey) {
      return new Response(
        JSON.stringify({ error: 'ANTHROPIC_API_KEY not configured' }),
        { status: 500, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
      )
    }

    const supabaseUrl = Deno.env.get('SUPABASE_URL')!
    const supabaseServiceKey = Deno.env.get('SUPABASE_SERVICE_ROLE_KEY')!
    const supabase = createClient(supabaseUrl, supabaseServiceKey)

    const now = new Date()
    const startOfMonth = new Date(now.getFullYear(), now.getMonth(), 1).toISOString()
    const startOfLastMonth = new Date(now.getFullYear(), now.getMonth() - 1, 1).toISOString()
    const endOfLastMonth = new Date(now.getFullYear(), now.getMonth(), 0).toISOString()

    // Fetch current month data
    const [vendasMes, vendasMesAnterior, baixoEstoque, lancamentos] = await Promise.all([
      supabase
        .from('vendas')
        .select('total, canal, data_venda')
        .gte('data_venda', startOfMonth)
        .eq('status', 'confirmada'),
      supabase
        .from('vendas')
        .select('total')
        .gte('data_venda', startOfLastMonth)
        .lte('data_venda', endOfLastMonth)
        .eq('status', 'confirmada'),
      supabase
        .from('ingredientes')
        .select('nome, estoque_atual, estoque_minimo')
        .eq('ativo', true),
      supabase
        .from('lancamentos_financeiros')
        .select('tipo, categoria, valor')
        .gte('data_lancamento', startOfMonth),
    ])

    const businessData = {
      vendas_mes_atual: vendasMes.data?.length || 0,
      receita_mes_atual: vendasMes.data?.reduce((s: number, v: any) => s + Number(v.total), 0) || 0,
      receita_mes_anterior: vendasMesAnterior.data?.reduce((s: number, v: any) => s + Number(v.total), 0) || 0,
      itens_baixo_estoque: baixoEstoque.data?.filter(
        (i: any) => Number(i.estoque_atual) < Number(i.estoque_minimo)
      ) || [],
      despesas_mes: lancamentos.data
        ?.filter((l: any) => l.tipo === 'despesa')
        .reduce((s: number, l: any) => s + Number(l.valor), 0) || 0,
      vendas_por_canal: vendasMes.data?.reduce((acc: Record<string, number>, v: any) => {
        acc[v.canal] = (acc[v.canal] || 0) + 1
        return acc
      }, {}) || {},
    }

    const response = await fetch('https://api.anthropic.com/v1/messages', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'x-api-key': anthropicApiKey,
        'anthropic-version': '2023-06-01',
      },
      body: JSON.stringify({
        model: 'claude-sonnet-4-20250514',
        max_tokens: 1024,
        system: `Voce analisa dados de negocio da loja "Bolo da Madre" e gera insights acionaveis.
Retorne EXATAMENTE um JSON array com 3-5 objetos no formato:
[{"type": "positive|warning|opportunity", "title": "titulo curto", "description": "descricao detalhada", "metric": "numero relevante", "action": "acao sugerida"}]
Responda SOMENTE com o JSON, sem texto adicional. Use portugues brasileiro.`,
        messages: [{
          role: 'user',
          content: `Analise estes dados do negocio e gere insights:\n${JSON.stringify(businessData)}`,
        }],
      }),
    })

    const data = await response.json()
    const text = data.content?.[0]?.text || '[]'

    let insights
    try {
      insights = JSON.parse(text)
    } catch {
      insights = [
        {
          type: 'info',
          title: 'Analise em andamento',
          description: 'Os dados estao sendo processados. Confira novamente em alguns minutos.',
          metric: '',
          action: 'Aguardar',
        },
      ]
    }

    return new Response(
      JSON.stringify({ insights }),
      { headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
    )
  } catch (error) {
    return new Response(
      JSON.stringify({ error: error.message }),
      { status: 500, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
    )
  }
})
