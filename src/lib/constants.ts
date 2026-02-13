export const CANAIS_VENDA = {
  ifood: { label: 'iFood', color: '#EA1D2C' },
  site: { label: 'Site', color: '#3B82F6' },
  loja_fisica: { label: 'Loja Fisica', color: '#10B981' },
  mercado_livre: { label: 'Mercado Livre', color: '#FFE600' },
} as const

export const STATUS_VENDA = {
  pendente: { label: 'Pendente', color: 'bg-yellow-100 text-yellow-800' },
  confirmada: { label: 'Confirmada', color: 'bg-blue-100 text-blue-800' },
  em_producao: { label: 'Em Producao', color: 'bg-purple-100 text-purple-800' },
  pronta: { label: 'Pronta', color: 'bg-green-100 text-green-800' },
  entregue: { label: 'Entregue', color: 'bg-emerald-100 text-emerald-800' },
  cancelada: { label: 'Cancelada', color: 'bg-red-100 text-red-800' },
} as const

export const FORMAS_PAGAMENTO = {
  dinheiro: { label: 'Dinheiro', icon: 'Banknote' },
  pix: { label: 'PIX', icon: 'QrCode' },
  credito: { label: 'Credito', icon: 'CreditCard' },
  debito: { label: 'Debito', icon: 'CreditCard' },
  ifood: { label: 'iFood', icon: 'Smartphone' },
  mercado_livre: { label: 'Mercado Livre', icon: 'ShoppingBag' },
} as const

export const UNIDADES_MEDIDA = {
  kg: 'Quilograma',
  g: 'Grama',
  l: 'Litro',
  ml: 'Mililitro',
  un: 'Unidade',
} as const

export const PAPEIS_USUARIO = {
  admin: { label: 'Administrador', description: 'Acesso total' },
  caixa: { label: 'Caixa', description: 'Vendas e produtos' },
  cozinheira: { label: 'Cozinheira', description: 'Estoque e receitas' },
} as const

export const CATEGORIAS_FINANCEIRAS = {
  venda: 'Venda',
  ingrediente: 'Ingrediente',
  embalagem: 'Embalagem',
  aluguel: 'Aluguel',
  energia: 'Energia',
  agua: 'Agua',
  gas: 'Gas',
  funcionario: 'Funcionario',
  marketing: 'Marketing',
  equipamento: 'Equipamento',
  ifood_taxa: 'Taxa iFood',
  mercado_livre_taxa: 'Taxa Mercado Livre',
  imposto: 'Imposto',
  outro: 'Outro',
} as const

export type CanalVenda = keyof typeof CANAIS_VENDA
export type StatusVenda = keyof typeof STATUS_VENDA
export type FormaPagamento = keyof typeof FORMAS_PAGAMENTO
export type UnidadeMedida = keyof typeof UNIDADES_MEDIDA
export type PapelUsuario = keyof typeof PAPEIS_USUARIO
export type CategoriaFinanceira = keyof typeof CATEGORIAS_FINANCEIRAS
