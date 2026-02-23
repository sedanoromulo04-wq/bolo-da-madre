export type {
  Database,
  Categoria,
  Ingrediente,
  Produto,
  Receita,
  Fornecedor,
  Cliente,
  Funcionario,
  Venda,
  ItemVenda,
  MovimentacaoEstoque,
  Compra,
  ItemCompra,
  LancamentoFinanceiro,
  AiConversa,
  AiMensagem,
  ProdutoComCategoria,
  VendaCompleta,
  ReceitaComIngrediente,
  CompraComFornecedor,
  MovimentacaoEstoqueComRelacoes,
} from './database'

export interface AiInsight {
  type: 'positive' | 'warning' | 'opportunity'
  title: string
  description: string
  metric?: string
  action?: string
}

export interface DreData {
  receitaBruta: number
  taxasPlataforma: number
  descontos: number
  receitaLiquida: number
  cmv: number
  lucroBruto: number
  despesasOperacionais: {
    aluguel: number
    energia: number
    agua: number
    gas: number
    funcionarios: number
    marketing: number
    embalagens: number
    equipamentos: number
    outros: number
    total: number
  }
  resultadoOperacional: number
  impostos: number
  resultadoLiquido: number
  margemBruta: number
  margemLiquida: number
}

export interface KpiData {
  receitaMes: number
  receitaMesAnterior: number
  quantidadeVendas: number
  ticketMedio: number
  margemLucro: number
  itensEstoqueBaixo: number
  topCanal: string
  topProduto: string
}

export interface PeriodFilter {
  startDate: string
  endDate: string
}
