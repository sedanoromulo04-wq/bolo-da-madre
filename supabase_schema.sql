-- Habilitar extensão para UUIDs
CREATE EXTENSION IF NOT EXISTS "uuid-ossp";

-- Criar ENUMs
CREATE TYPE public.canal_venda AS ENUM ('ifood', 'site', 'loja_fisica', 'mercado_livre');
CREATE TYPE public.status_venda AS ENUM ('pendente', 'confirmada', 'em_producao', 'pronta', 'entregue', 'cancelada');
CREATE TYPE public.tipo_movimento_estoque AS ENUM ('entrada', 'saida', 'ajuste', 'producao');
CREATE TYPE public.tipo_financeiro AS ENUM ('receita', 'despesa');
CREATE TYPE public.categoria_financeira AS ENUM ('venda', 'ingrediente', 'embalagem', 'aluguel', 'energia', 'agua', 'gas', 'funcionario', 'marketing', 'equipamento', 'ifood_taxa', 'mercado_livre_taxa', 'imposto', 'outro');
CREATE TYPE public.unidade AS ENUM ('kg', 'g', 'l', 'ml', 'un');
CREATE TYPE public.papel_usuario AS ENUM ('admin', 'caixa', 'cozinheira');
CREATE TYPE public.forma_pagamento AS ENUM ('dinheiro', 'pix', 'credito', 'debito', 'ifood', 'mercado_livre');

-- Criar Tabelas

-- 1. Categorias
CREATE TABLE public.categorias (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    nome TEXT NOT NULL,
    descricao TEXT,
    ativo BOOLEAN NOT NULL DEFAULT true,
    created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
    updated_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

-- 2. Fornecedores
CREATE TABLE public.fornecedores (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    nome TEXT NOT NULL,
    telefone TEXT,
    email TEXT,
    endereco TEXT,
    cnpj TEXT,
    observacoes TEXT,
    ativo BOOLEAN NOT NULL DEFAULT true,
    created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
    updated_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

-- 3. Ingredientes
CREATE TABLE public.ingredientes (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    nome TEXT NOT NULL,
    unidade public.unidade NOT NULL,
    custo_unitario NUMERIC NOT NULL,
    estoque_atual NUMERIC NOT NULL,
    estoque_minimo NUMERIC NOT NULL,
    fornecedor_id UUID REFERENCES public.fornecedores(id) ON DELETE SET NULL,
    ativo BOOLEAN NOT NULL DEFAULT true,
    created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
    updated_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

-- 4. Produtos
CREATE TABLE public.produtos (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    nome TEXT NOT NULL,
    descricao TEXT,
    categoria_id UUID REFERENCES public.categorias(id) ON DELETE SET NULL,
    preco NUMERIC NOT NULL,
    custo_estimado NUMERIC NOT NULL,
    margem_lucro NUMERIC NOT NULL,
    tamanho TEXT,
    peso_kg NUMERIC,
    foto_url TEXT,
    ativo BOOLEAN NOT NULL DEFAULT true,
    created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
    updated_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

-- 5. Receitas
CREATE TABLE public.receitas (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    produto_id UUID REFERENCES public.produtos(id) ON DELETE CASCADE NOT NULL,
    ingrediente_id UUID REFERENCES public.ingredientes(id) ON DELETE RESTRICT NOT NULL,
    quantidade NUMERIC NOT NULL,
    unidade public.unidade NOT NULL
);

-- 6. Clientes
CREATE TABLE public.clientes (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    nome TEXT NOT NULL,
    telefone TEXT,
    email TEXT,
    endereco TEXT,
    data_nascimento DATE,
    observacoes TEXT,
    total_compras NUMERIC NOT NULL DEFAULT 0,
    quantidade_pedidos INTEGER NOT NULL DEFAULT 0,
    ultima_compra TIMESTAMPTZ,
    created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
    updated_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

-- 7. Funcionários
CREATE TABLE public.funcionarios (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    user_id UUID REFERENCES auth.users(id) ON DELETE SET NULL,
    nome TEXT NOT NULL,
    email TEXT NOT NULL UNIQUE,
    telefone TEXT,
    papel public.papel_usuario NOT NULL,
    salario NUMERIC,
    ativo BOOLEAN NOT NULL DEFAULT true,
    created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
    updated_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

-- 8. Vendas
CREATE TABLE public.vendas (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    numero_venda SERIAL,
    cliente_id UUID REFERENCES public.clientes(id) ON DELETE SET NULL,
    funcionario_id UUID REFERENCES public.funcionarios(id) ON DELETE SET NULL,
    canal public.canal_venda NOT NULL,
    status public.status_venda NOT NULL,
    subtotal NUMERIC NOT NULL,
    desconto NUMERIC NOT NULL DEFAULT 0,
    taxa_entrega NUMERIC NOT NULL DEFAULT 0,
    taxa_plataforma NUMERIC NOT NULL DEFAULT 0,
    total NUMERIC NOT NULL,
    forma_pagamento public.forma_pagamento,
    observacoes TEXT,
    data_venda TIMESTAMPTZ NOT NULL DEFAULT now(),
    data_entrega TIMESTAMPTZ,
    created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
    updated_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

-- 9. Itens Venda
CREATE TABLE public.itens_venda (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    venda_id UUID REFERENCES public.vendas(id) ON DELETE CASCADE NOT NULL,
    produto_id UUID REFERENCES public.produtos(id) ON DELETE RESTRICT NOT NULL,
    quantidade NUMERIC NOT NULL,
    preco_unitario NUMERIC NOT NULL,
    custo_unitario NUMERIC NOT NULL,
    subtotal NUMERIC NOT NULL
);

-- 10. Movimentações de Estoque
CREATE TABLE public.movimentacoes_estoque (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    ingrediente_id UUID REFERENCES public.ingredientes(id) ON DELETE CASCADE NOT NULL,
    tipo public.tipo_movimento_estoque NOT NULL,
    quantidade NUMERIC NOT NULL,
    custo_total NUMERIC,
    referencia_id UUID,
    observacao TEXT,
    funcionario_id UUID REFERENCES public.funcionarios(id) ON DELETE SET NULL,
    created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

-- 11. Compras
CREATE TABLE public.compras (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    fornecedor_id UUID REFERENCES public.fornecedores(id) ON DELETE RESTRICT NOT NULL,
    numero_nota TEXT,
    total NUMERIC NOT NULL,
    data_compra TIMESTAMPTZ NOT NULL DEFAULT now(),
    observacoes TEXT,
    created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

-- 12. Itens Compra
CREATE TABLE public.itens_compra (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    compra_id UUID REFERENCES public.compras(id) ON DELETE CASCADE NOT NULL,
    ingrediente_id UUID REFERENCES public.ingredientes(id) ON DELETE RESTRICT NOT NULL,
    quantidade NUMERIC NOT NULL,
    preco_unitario NUMERIC NOT NULL,
    subtotal NUMERIC NOT NULL
);

-- 13. Lançamentos Financeiros
CREATE TABLE public.lancamentos_financeiros (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    tipo public.tipo_financeiro NOT NULL,
    categoria public.categoria_financeira NOT NULL,
    descricao TEXT NOT NULL,
    valor NUMERIC NOT NULL,
    data_lancamento TIMESTAMPTZ NOT NULL DEFAULT now(),
    data_pagamento TIMESTAMPTZ,
    pago BOOLEAN NOT NULL DEFAULT false,
    referencia_id UUID,
    observacoes TEXT,
    created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
    updated_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

-- 14. Ai Conversas
CREATE TABLE public.ai_conversas (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    funcionario_id UUID REFERENCES public.funcionarios(id) ON DELETE CASCADE,
    titulo TEXT,
    created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
    updated_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

-- 15. Ai Mensagens
CREATE TABLE public.ai_mensagens (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    conversa_id UUID REFERENCES public.ai_conversas(id) ON DELETE CASCADE NOT NULL,
    role TEXT NOT NULL,
    content TEXT NOT NULL,
    metadata JSONB,
    created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

-- Configurações de Segurança (Row Level Security - RLS)

-- Para evitar erros iniciais com RLS ativo, estamos desabilitando ou criando policies permissivas.
-- Aviso: Você deve revisar e garantir permissões apenas para "authenticated" e depois amarrar aos perfis de funcionário,
-- mas por hora, queremos focar em fazer tudo funcionar no Front-End e Back-End.

-- Políticas que garantem que todos com a chave anônima possam criar/ler dados
-- Cuidado: apenas em ambiente dev ou para inicialização.
-- Desabilitar RLS em todas tabelas no ambiente de teste
ALTER TABLE public.categorias DISABLE ROW LEVEL SECURITY;
ALTER TABLE public.fornecedores DISABLE ROW LEVEL SECURITY;
ALTER TABLE public.ingredientes DISABLE ROW LEVEL SECURITY;
ALTER TABLE public.produtos DISABLE ROW LEVEL SECURITY;
ALTER TABLE public.receitas DISABLE ROW LEVEL SECURITY;
ALTER TABLE public.clientes DISABLE ROW LEVEL SECURITY;
ALTER TABLE public.funcionarios DISABLE ROW LEVEL SECURITY;
ALTER TABLE public.vendas DISABLE ROW LEVEL SECURITY;
ALTER TABLE public.itens_venda DISABLE ROW LEVEL SECURITY;
ALTER TABLE public.movimentacoes_estoque DISABLE ROW LEVEL SECURITY;
ALTER TABLE public.compras DISABLE ROW LEVEL SECURITY;
ALTER TABLE public.itens_compra DISABLE ROW LEVEL SECURITY;
ALTER TABLE public.lancamentos_financeiros DISABLE ROW LEVEL SECURITY;
ALTER TABLE public.ai_conversas DISABLE ROW LEVEL SECURITY;
ALTER TABLE public.ai_mensagens DISABLE ROW LEVEL SECURITY;
