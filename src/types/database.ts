// Helper: adiciona index signature para satisfazer Record<string, unknown>
// exigido pelo GenericTable do @supabase/postgrest-js v2.95+
type DR<T extends object> = T & Record<string, unknown>

// Estrutura completa exigida pelo @supabase/supabase-js v2
export type Database = {
  public: {
    Tables: {
      categorias: {
        Row: DR<Categoria>
        Insert: DR<Omit<Categoria, 'id' | 'created_at' | 'updated_at'>>
        Update: DR<Partial<Omit<Categoria, 'id'>>>
        Relationships: []
      }
      ingredientes: {
        Row: DR<Ingrediente>
        Insert: DR<Omit<Ingrediente, 'id' | 'created_at' | 'updated_at'>>
        Update: DR<Partial<Omit<Ingrediente, 'id'>>>
        Relationships: []
      }
      produtos: {
        Row: DR<Produto>
        Insert: DR<Omit<Produto, 'id' | 'created_at' | 'updated_at'>>
        Update: DR<Partial<Omit<Produto, 'id'>>>
        Relationships: []
      }
      receitas: {
        Row: DR<Receita>
        Insert: DR<Omit<Receita, 'id'>>
        Update: DR<Partial<Omit<Receita, 'id'>>>
        Relationships: []
      }
      fornecedores: {
        Row: DR<Fornecedor>
        Insert: DR<Omit<Fornecedor, 'id' | 'created_at' | 'updated_at'>>
        Update: DR<Partial<Omit<Fornecedor, 'id'>>>
        Relationships: []
      }
      clientes: {
        Row: DR<Cliente>
        Insert: DR<Omit<Cliente, 'id' | 'created_at' | 'updated_at' | 'total_compras' | 'quantidade_pedidos' | 'ultima_compra'>>
        Update: DR<Partial<Omit<Cliente, 'id'>>>
        Relationships: []
      }
      funcionarios: {
        Row: DR<Funcionario>
        Insert: DR<Omit<Funcionario, 'id' | 'created_at' | 'updated_at'>>
        Update: DR<Partial<Omit<Funcionario, 'id'>>>
        Relationships: []
      }
      vendas: {
        Row: DR<Venda>
        Insert: DR<Omit<Venda, 'id' | 'numero_venda' | 'created_at' | 'updated_at'>>
        Update: DR<Partial<Omit<Venda, 'id' | 'numero_venda'>>>
        Relationships: []
      }
      itens_venda: {
        Row: DR<ItemVenda>
        Insert: DR<Omit<ItemVenda, 'id'>>
        Update: DR<Partial<Omit<ItemVenda, 'id'>>>
        Relationships: []
      }
      movimentacoes_estoque: {
        Row: DR<MovimentacaoEstoque>
        Insert: DR<Omit<MovimentacaoEstoque, 'id' | 'created_at'>>
        Update: DR<Partial<Omit<MovimentacaoEstoque, 'id'>>>
        Relationships: []
      }
      compras: {
        Row: DR<Compra>
        Insert: DR<Omit<Compra, 'id' | 'created_at'>>
        Update: DR<Partial<Omit<Compra, 'id'>>>
        Relationships: []
      }
      itens_compra: {
        Row: DR<ItemCompra>
        Insert: DR<Omit<ItemCompra, 'id'>>
        Update: DR<Partial<Omit<ItemCompra, 'id'>>>
        Relationships: []
      }
      lancamentos_financeiros: {
        Row: DR<LancamentoFinanceiro>
        Insert: DR<Omit<LancamentoFinanceiro, 'id' | 'created_at' | 'updated_at'>>
        Update: DR<Partial<Omit<LancamentoFinanceiro, 'id'>>>
        Relationships: []
      }
      ai_conversas: {
        Row: DR<AiConversa>
        Insert: DR<Omit<AiConversa, 'id' | 'created_at' | 'updated_at'>>
        Update: DR<Partial<Omit<AiConversa, 'id'>>>
        Relationships: []
      }
      ai_mensagens: {
        Row: DR<AiMensagem>
        Insert: DR<Omit<AiMensagem, 'id' | 'created_at'>>
        Update: DR<Partial<Omit<AiMensagem, 'id'>>>
        Relationships: []
      }
    }
    Views: Record<string, never>
    Functions: Record<string, never>
    Enums: {
      canal_venda: 'ifood' | 'site' | 'loja_fisica' | 'mercado_livre'
      status_venda: 'pendente' | 'confirmada' | 'em_producao' | 'pronta' | 'entregue' | 'cancelada'
      tipo_movimento_estoque: 'entrada' | 'saida' | 'ajuste' | 'producao'
      tipo_financeiro: 'receita' | 'despesa'
      categoria_financeira: 'venda' | 'ingrediente' | 'embalagem' | 'aluguel' | 'energia' | 'agua' | 'gas' | 'funcionario' | 'marketing' | 'equipamento' | 'ifood_taxa' | 'mercado_livre_taxa' | 'imposto' | 'outro'
      unidade: 'kg' | 'g' | 'l' | 'ml' | 'un'
      papel_usuario: 'admin' | 'caixa' | 'cozinheira'
      forma_pagamento: 'dinheiro' | 'pix' | 'credito' | 'debito' | 'ifood' | 'mercado_livre'
    }
    CompositeTypes: Record<string, never>
  }
}

export interface Categoria {
  id: string
  nome: string
  descricao: string | null
  ativo: boolean
  created_at: string
  updated_at: string
}

export interface Ingrediente {
  id: string
  nome: string
  unidade: 'kg' | 'g' | 'l' | 'ml' | 'un'
  custo_unitario: number
  estoque_atual: number
  estoque_minimo: number
  fornecedor_id: string | null
  ativo: boolean
  created_at: string
  updated_at: string
}

export interface Produto {
  id: string
  nome: string
  descricao: string | null
  categoria_id: string | null
  preco: number
  custo_estimado: number
  margem_lucro: number
  tamanho: string | null
  peso_kg: number | null
  foto_url: string | null
  ativo: boolean
  created_at: string
  updated_at: string
}

export interface Receita {
  id: string
  produto_id: string
  ingrediente_id: string
  quantidade: number
  unidade: 'kg' | 'g' | 'l' | 'ml' | 'un'
}

export interface Fornecedor {
  id: string
  nome: string
  telefone: string | null
  email: string | null
  endereco: string | null
  cnpj: string | null
  observacoes: string | null
  ativo: boolean
  created_at: string
  updated_at: string
}

export interface Cliente {
  id: string
  nome: string
  telefone: string | null
  email: string | null
  endereco: string | null
  data_nascimento: string | null
  observacoes: string | null
  total_compras: number
  quantidade_pedidos: number
  ultima_compra: string | null
  created_at: string
  updated_at: string
}

export interface Funcionario {
  id: string
  user_id: string | null  // Mantido no tipo para compatibilidade, mas não existe no banco
  nome: string
  email: string
  telefone: string | null
  papel: 'admin' | 'caixa' | 'cozinheira'
  salario: number | null
  ativo: boolean
  created_at: string
  updated_at: string
}

export interface Venda {
  id: string
  numero_venda: number
  cliente_id: string | null
  funcionario_id: string | null
  canal: 'ifood' | 'site' | 'loja_fisica' | 'mercado_livre'
  status: 'pendente' | 'confirmada' | 'em_producao' | 'pronta' | 'entregue' | 'cancelada'
  subtotal: number
  desconto: number
  taxa_entrega: number
  taxa_plataforma: number
  total: number
  forma_pagamento: 'dinheiro' | 'pix' | 'credito' | 'debito' | 'ifood' | 'mercado_livre' | null
  observacoes: string | null
  data_venda: string
  data_entrega: string | null
  created_at: string
  updated_at: string
}

export interface ItemVenda {
  id: string
  venda_id: string
  produto_id: string
  quantidade: number
  preco_unitario: number
  custo_unitario: number
  subtotal: number
}

export interface MovimentacaoEstoque {
  id: string
  ingrediente_id: string
  tipo: 'entrada' | 'saida' | 'ajuste' | 'producao'
  quantidade: number
  custo_total: number | null
  referencia_id: string | null
  observacao: string | null
  funcionario_id: string | null
  created_at: string
}

export interface Compra {
  id: string
  fornecedor_id: string
  numero_nota: string | null
  total: number
  data_compra: string
  observacoes: string | null
  created_at: string
}

export interface ItemCompra {
  id: string
  compra_id: string
  ingrediente_id: string
  quantidade: number
  preco_unitario: number
  subtotal: number
}

export interface LancamentoFinanceiro {
  id: string
  tipo: 'receita' | 'despesa'
  categoria: string
  descricao: string
  valor: number
  data_lancamento: string
  data_pagamento: string | null
  pago: boolean
  referencia_id: string | null
  observacoes: string | null
  created_at: string
  updated_at: string
}

export interface AiConversa {
  id: string
  funcionario_id: string | null
  titulo: string | null
  created_at: string
  updated_at: string
}

export interface AiMensagem {
  id: string
  conversa_id: string
  role: 'user' | 'assistant'
  content: string
  metadata: Record<string, unknown> | null
  created_at: string
}

// Joined types
export interface ProdutoComCategoria extends Produto {
  categorias: { nome: string } | null
}

export interface VendaCompleta extends Venda {
  itens_venda: (ItemVenda & { produtos: Produto })[]
  clientes: Cliente | null
}

export interface ReceitaComIngrediente extends Receita {
  ingredientes: Ingrediente
}

export interface CompraComFornecedor extends Compra {
  fornecedores: Fornecedor
  itens_compra: (ItemCompra & { ingredientes: Ingrediente })[]
}

export interface MovimentacaoEstoqueComRelacoes extends MovimentacaoEstoque {
  ingredientes: { id: string; nome: string; unidade: string } | null
  funcionarios: { nome: string } | null
}
