import { createClient } from 'https://esm.sh/@supabase/supabase-js@2'

const corsHeaders = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Headers': 'authorization, x-client-info, apikey, content-type',
}

interface ChatRequest {
  message: string
  conversationHistory: Array<{ role: string; content: string }>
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

    const { message, conversationHistory }: ChatRequest = await req.json()

    // Fetch business context based on the question
    const context = await fetchBusinessContext(supabase, message)

    const systemPrompt = `Voce e o assistente de IA da loja "Bolo da Madre", uma loja de bolos artesanais.
Seu papel e ajudar o dono a entender o negocio, analisar dados e tomar decisoes melhores.
Responda sempre em portugues brasileiro, de forma clara e objetiva.
Use numeros e dados concretos quando disponiveis.
Formate valores monetarios como R$ X.XXX,XX.
Seja proativo em sugerir acoes e melhorias.

DADOS ATUAIS DO NEGOCIO:
${JSON.stringify(context, null, 2)}`

    const messages = [
      ...conversationHistory.map((m) => ({
        role: m.role as 'user' | 'assistant',
        content: m.content,
      })),
      { role: 'user' as const, content: message },
    ]

    const response = await fetch('https://api.anthropic.com/v1/messages', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'x-api-key': anthropicApiKey,
        'anthropic-version': '2023-06-01',
      },
      body: JSON.stringify({
        model: 'claude-sonnet-4-20250514',
        max_tokens: 2048,
        system: systemPrompt,
        messages,
      }),
    })

    const data = await response.json()

    if (!response.ok) {
      throw new Error(data.error?.message || 'Anthropic API error')
    }

    const reply = data.content[0]?.text || 'Desculpe, nao consegui processar sua pergunta.'

    return new Response(
      JSON.stringify({ reply, usage: data.usage }),
      { headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
    )
  } catch (error) {
    return new Response(
      JSON.stringify({ error: error.message }),
      { status: 500, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
    )
  }
})

async function fetchBusinessContext(supabase: any, message: string) {
  const context: Record<string, any> = {}
  const now = new Date()
  const startOfMonth = new Date(now.getFullYear(), now.getMonth(), 1).toISOString()
  const endOfMonth = new Date(now.getFullYear(), now.getMonth() + 1, 0).toISOString()

  // Always include monthly KPIs
  const { data: vendasMes } = await supabase
    .from('vendas')
    .select('total, canal, status')
    .gte('data_venda', startOfMonth)
    .lte('data_venda', endOfMonth)
    .eq('status', 'confirmada')

  if (vendasMes) {
    context.resumo_mes = {
      total_vendas: vendasMes.length,
      receita_total: vendasMes.reduce((s: number, v: any) => s + Number(v.total), 0),
      por_canal: vendasMes.reduce((acc: Record<string, number>, v: any) => {
        acc[v.canal] = (acc[v.canal] || 0) + Number(v.total)
        return acc
      }, {}),
    }
  }

  // Stock context
  if (message.match(/estoque|ingrediente|faltar|comprar|acabar/i)) {
    const { data: ingredientes } = await supabase
      .from('ingredientes')
      .select('nome, unidade, estoque_atual, estoque_minimo, custo_unitario')
      .eq('ativo', true)
      .order('estoque_atual', { ascending: true })
      .limit(20)

    context.estoque = ingredientes

    const { data: baixoEstoque } = await supabase
      .from('ingredientes')
      .select('nome, unidade, estoque_atual, estoque_minimo')
      .eq('ativo', true)
      .lt('estoque_atual', supabase.rpc ? 0 : 999999)

    if (baixoEstoque) {
      context.baixo_estoque = baixoEstoque.filter(
        (i: any) => Number(i.estoque_atual) < Number(i.estoque_minimo)
      )
    }
  }

  // Sales/products context
  if (message.match(/venda|produto|bolo|mais vendido|popular|melhor/i)) {
    const { data: topProdutos } = await supabase
      .from('itens_venda')
      .select('produto_id, quantidade, produtos(nome, preco)')
      .limit(50)

    if (topProdutos) {
      const grouped = topProdutos.reduce((acc: Record<string, any>, item: any) => {
        const nome = item.produtos?.nome || 'Desconhecido'
        if (!acc[nome]) acc[nome] = { nome, quantidade: 0, receita: 0 }
        acc[nome].quantidade += Number(item.quantidade)
        acc[nome].receita += Number(item.quantidade) * Number(item.produtos?.preco || 0)
        return acc
      }, {})
      context.top_produtos = Object.values(grouped)
        .sort((a: any, b: any) => b.quantidade - a.quantidade)
        .slice(0, 10)
    }
  }

  // Financial context
  if (message.match(/lucro|margem|custo|despesa|financeiro|dre|gasto|dinheiro/i)) {
    const { data: lancamentos } = await supabase
      .from('lancamentos_financeiros')
      .select('tipo, categoria, valor')
      .gte('data_lancamento', startOfMonth)
      .lte('data_lancamento', endOfMonth)

    if (lancamentos) {
      const receitas = lancamentos.filter((l: any) => l.tipo === 'receita')
      const despesas = lancamentos.filter((l: any) => l.tipo === 'despesa')
      context.financeiro = {
        receita_total: receitas.reduce((s: number, l: any) => s + Number(l.valor), 0),
        despesa_total: despesas.reduce((s: number, l: any) => s + Number(l.valor), 0),
        despesas_por_categoria: despesas.reduce((acc: Record<string, number>, l: any) => {
          acc[l.categoria] = (acc[l.categoria] || 0) + Number(l.valor)
          return acc
        }, {}),
      }
    }
  }

  // Customer context
  if (message.match(/cliente|comprador|fiel|frequente/i)) {
    const { data: topClientes } = await supabase
      .from('clientes')
      .select('nome, total_compras, quantidade_pedidos, ultima_compra')
      .order('total_compras', { ascending: false })
      .limit(10)

    context.top_clientes = topClientes
  }

  return context
}
