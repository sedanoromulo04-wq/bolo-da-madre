-- ============================================
-- BOLO DA MADRE - Schema Completo
-- ============================================

-- ENUMS
CREATE TYPE canal_venda AS ENUM ('ifood', 'site', 'loja_fisica', 'mercado_livre');
CREATE TYPE status_venda AS ENUM ('pendente', 'confirmada', 'em_producao', 'pronta', 'entregue', 'cancelada');
CREATE TYPE tipo_movimento_estoque AS ENUM ('entrada', 'saida', 'ajuste', 'producao');
CREATE TYPE tipo_financeiro AS ENUM ('receita', 'despesa');
CREATE TYPE categoria_financeira AS ENUM (
  'venda', 'ingrediente', 'embalagem', 'aluguel', 'energia',
  'agua', 'gas', 'funcionario', 'marketing', 'equipamento',
  'ifood_taxa', 'mercado_livre_taxa', 'imposto', 'outro'
);
CREATE TYPE unidade_medida AS ENUM ('kg', 'g', 'l', 'ml', 'un');
CREATE TYPE papel_usuario AS ENUM ('admin', 'caixa', 'cozinheira');
CREATE TYPE forma_pagamento AS ENUM ('dinheiro', 'pix', 'credito', 'debito', 'ifood', 'mercado_livre');

-- ============================================
-- TABELAS PRINCIPAIS
-- ============================================

CREATE TABLE categorias (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  nome TEXT NOT NULL,
  descricao TEXT,
  ativo BOOLEAN DEFAULT true,
  created_at TIMESTAMPTZ DEFAULT now(),
  updated_at TIMESTAMPTZ DEFAULT now()
);

CREATE TABLE fornecedores (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  nome TEXT NOT NULL,
  telefone TEXT,
  email TEXT,
  endereco TEXT,
  cnpj TEXT,
  observacoes TEXT,
  ativo BOOLEAN DEFAULT true,
  created_at TIMESTAMPTZ DEFAULT now(),
  updated_at TIMESTAMPTZ DEFAULT now()
);

CREATE TABLE ingredientes (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  nome TEXT NOT NULL,
  unidade unidade_medida NOT NULL,
  custo_unitario DECIMAL(10,2) NOT NULL DEFAULT 0,
  estoque_atual DECIMAL(10,3) DEFAULT 0,
  estoque_minimo DECIMAL(10,3) DEFAULT 0,
  fornecedor_id UUID REFERENCES fornecedores(id),
  ativo BOOLEAN DEFAULT true,
  created_at TIMESTAMPTZ DEFAULT now(),
  updated_at TIMESTAMPTZ DEFAULT now()
);

CREATE TABLE produtos (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  nome TEXT NOT NULL,
  descricao TEXT,
  categoria_id UUID REFERENCES categorias(id),
  preco DECIMAL(10,2) NOT NULL,
  custo_estimado DECIMAL(10,2) DEFAULT 0,
  margem_lucro DECIMAL(5,2) DEFAULT 0,
  tamanho TEXT,
  peso_kg DECIMAL(5,2),
  foto_url TEXT,
  ativo BOOLEAN DEFAULT true,
  created_at TIMESTAMPTZ DEFAULT now(),
  updated_at TIMESTAMPTZ DEFAULT now()
);

CREATE TABLE receitas (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  produto_id UUID NOT NULL REFERENCES produtos(id) ON DELETE CASCADE,
  ingrediente_id UUID NOT NULL REFERENCES ingredientes(id),
  quantidade DECIMAL(10,3) NOT NULL,
  unidade unidade_medida NOT NULL,
  UNIQUE(produto_id, ingrediente_id)
);

CREATE TABLE clientes (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  nome TEXT NOT NULL,
  telefone TEXT,
  email TEXT,
  endereco TEXT,
  data_nascimento DATE,
  observacoes TEXT,
  total_compras DECIMAL(10,2) DEFAULT 0,
  quantidade_pedidos INTEGER DEFAULT 0,
  ultima_compra TIMESTAMPTZ,
  created_at TIMESTAMPTZ DEFAULT now(),
  updated_at TIMESTAMPTZ DEFAULT now()
);

CREATE TABLE funcionarios (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID REFERENCES auth.users(id),
  nome TEXT NOT NULL,
  email TEXT NOT NULL UNIQUE,
  telefone TEXT,
  papel papel_usuario NOT NULL DEFAULT 'caixa',
  salario DECIMAL(10,2),
  ativo BOOLEAN DEFAULT true,
  created_at TIMESTAMPTZ DEFAULT now(),
  updated_at TIMESTAMPTZ DEFAULT now()
);

-- ============================================
-- VENDAS
-- ============================================

CREATE TABLE vendas (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  numero_venda SERIAL,
  cliente_id UUID REFERENCES clientes(id),
  funcionario_id UUID REFERENCES funcionarios(id),
  canal canal_venda NOT NULL,
  status status_venda NOT NULL DEFAULT 'pendente',
  subtotal DECIMAL(10,2) NOT NULL DEFAULT 0,
  desconto DECIMAL(10,2) DEFAULT 0,
  taxa_entrega DECIMAL(10,2) DEFAULT 0,
  taxa_plataforma DECIMAL(10,2) DEFAULT 0,
  total DECIMAL(10,2) NOT NULL DEFAULT 0,
  forma_pagamento forma_pagamento,
  observacoes TEXT,
  data_venda TIMESTAMPTZ DEFAULT now(),
  data_entrega TIMESTAMPTZ,
  created_at TIMESTAMPTZ DEFAULT now(),
  updated_at TIMESTAMPTZ DEFAULT now()
);

CREATE TABLE itens_venda (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  venda_id UUID NOT NULL REFERENCES vendas(id) ON DELETE CASCADE,
  produto_id UUID NOT NULL REFERENCES produtos(id),
  quantidade INTEGER NOT NULL DEFAULT 1,
  preco_unitario DECIMAL(10,2) NOT NULL,
  custo_unitario DECIMAL(10,2) DEFAULT 0,
  subtotal DECIMAL(10,2) NOT NULL
);

-- ============================================
-- ESTOQUE
-- ============================================

CREATE TABLE movimentacoes_estoque (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  ingrediente_id UUID NOT NULL REFERENCES ingredientes(id),
  tipo tipo_movimento_estoque NOT NULL,
  quantidade DECIMAL(10,3) NOT NULL,
  custo_total DECIMAL(10,2),
  referencia_id UUID,
  observacao TEXT,
  funcionario_id UUID REFERENCES funcionarios(id),
  created_at TIMESTAMPTZ DEFAULT now()
);

CREATE TABLE compras (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  fornecedor_id UUID NOT NULL REFERENCES fornecedores(id),
  numero_nota TEXT,
  total DECIMAL(10,2) NOT NULL DEFAULT 0,
  data_compra DATE NOT NULL DEFAULT CURRENT_DATE,
  observacoes TEXT,
  created_at TIMESTAMPTZ DEFAULT now()
);

CREATE TABLE itens_compra (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  compra_id UUID NOT NULL REFERENCES compras(id) ON DELETE CASCADE,
  ingrediente_id UUID NOT NULL REFERENCES ingredientes(id),
  quantidade DECIMAL(10,3) NOT NULL,
  preco_unitario DECIMAL(10,2) NOT NULL,
  subtotal DECIMAL(10,2) NOT NULL
);

-- ============================================
-- FINANCEIRO
-- ============================================

CREATE TABLE lancamentos_financeiros (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  tipo tipo_financeiro NOT NULL,
  categoria categoria_financeira NOT NULL,
  descricao TEXT NOT NULL,
  valor DECIMAL(10,2) NOT NULL,
  data_lancamento DATE NOT NULL DEFAULT CURRENT_DATE,
  data_pagamento DATE,
  pago BOOLEAN DEFAULT false,
  referencia_id UUID,
  observacoes TEXT,
  created_at TIMESTAMPTZ DEFAULT now(),
  updated_at TIMESTAMPTZ DEFAULT now()
);

-- ============================================
-- IA / CHAT
-- ============================================

CREATE TABLE ai_conversas (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  funcionario_id UUID REFERENCES funcionarios(id),
  titulo TEXT,
  created_at TIMESTAMPTZ DEFAULT now(),
  updated_at TIMESTAMPTZ DEFAULT now()
);

CREATE TABLE ai_mensagens (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  conversa_id UUID NOT NULL REFERENCES ai_conversas(id) ON DELETE CASCADE,
  role TEXT NOT NULL CHECK (role IN ('user', 'assistant')),
  content TEXT NOT NULL,
  metadata JSONB,
  created_at TIMESTAMPTZ DEFAULT now()
);

-- ============================================
-- INDICES
-- ============================================

CREATE INDEX idx_produtos_categoria ON produtos(categoria_id);
CREATE INDEX idx_produtos_ativo ON produtos(ativo);
CREATE INDEX idx_ingredientes_fornecedor ON ingredientes(fornecedor_id);
CREATE INDEX idx_ingredientes_estoque ON ingredientes(estoque_atual, estoque_minimo);
CREATE INDEX idx_receitas_produto ON receitas(produto_id);
CREATE INDEX idx_receitas_ingrediente ON receitas(ingrediente_id);
CREATE INDEX idx_vendas_data ON vendas(data_venda);
CREATE INDEX idx_vendas_canal ON vendas(canal);
CREATE INDEX idx_vendas_status ON vendas(status);
CREATE INDEX idx_vendas_cliente ON vendas(cliente_id);
CREATE INDEX idx_itens_venda_venda ON itens_venda(venda_id);
CREATE INDEX idx_itens_venda_produto ON itens_venda(produto_id);
CREATE INDEX idx_movimentacoes_ingrediente ON movimentacoes_estoque(ingrediente_id);
CREATE INDEX idx_movimentacoes_data ON movimentacoes_estoque(created_at);
CREATE INDEX idx_compras_fornecedor ON compras(fornecedor_id);
CREATE INDEX idx_lancamentos_tipo ON lancamentos_financeiros(tipo);
CREATE INDEX idx_lancamentos_data ON lancamentos_financeiros(data_lancamento);
CREATE INDEX idx_lancamentos_categoria ON lancamentos_financeiros(categoria);
CREATE INDEX idx_ai_mensagens_conversa ON ai_mensagens(conversa_id);
CREATE INDEX idx_funcionarios_user ON funcionarios(user_id);

-- ============================================
-- FUNCTIONS
-- ============================================

-- Calcula o custo total de um produto baseado na receita
CREATE OR REPLACE FUNCTION calcular_custo_produto(p_produto_id UUID)
RETURNS DECIMAL AS $$
  SELECT COALESCE(SUM(r.quantidade * i.custo_unitario), 0)
  FROM receitas r
  JOIN ingredientes i ON i.id = r.ingrediente_id
  WHERE r.produto_id = p_produto_id;
$$ LANGUAGE SQL;

-- Atualiza custo e margem do produto quando a receita muda
CREATE OR REPLACE FUNCTION atualizar_custo_produto()
RETURNS TRIGGER AS $$
DECLARE
  v_custo DECIMAL;
  v_preco DECIMAL;
BEGIN
  SELECT calcular_custo_produto(COALESCE(NEW.produto_id, OLD.produto_id)) INTO v_custo;
  SELECT preco INTO v_preco FROM produtos WHERE id = COALESCE(NEW.produto_id, OLD.produto_id);

  UPDATE produtos SET
    custo_estimado = v_custo,
    margem_lucro = CASE WHEN v_preco > 0 THEN ((v_preco - v_custo) / v_preco * 100) ELSE 0 END,
    updated_at = now()
  WHERE id = COALESCE(NEW.produto_id, OLD.produto_id);

  RETURN COALESCE(NEW, OLD);
END;
$$ LANGUAGE plpgsql;

CREATE TRIGGER trg_atualizar_custo_receita
  AFTER INSERT OR UPDATE OR DELETE ON receitas
  FOR EACH ROW EXECUTE FUNCTION atualizar_custo_produto();

-- Deduz estoque automaticamente quando venda e confirmada
CREATE OR REPLACE FUNCTION deduzir_estoque_venda()
RETURNS TRIGGER AS $$
BEGIN
  IF NEW.status = 'confirmada' AND (OLD.status IS NULL OR OLD.status = 'pendente') THEN
    -- Cria movimentacoes de saida para cada ingrediente da receita
    INSERT INTO movimentacoes_estoque (ingrediente_id, tipo, quantidade, referencia_id, observacao)
    SELECT r.ingrediente_id, 'producao', r.quantidade * iv.quantidade, NEW.id,
           'Deducao automatica - Venda #' || NEW.numero_venda
    FROM itens_venda iv
    JOIN receitas r ON r.produto_id = iv.produto_id
    WHERE iv.venda_id = NEW.id;

    -- Atualiza estoque dos ingredientes
    UPDATE ingredientes i
    SET estoque_atual = estoque_atual - sub.total_usado,
        updated_at = now()
    FROM (
      SELECT r.ingrediente_id, SUM(r.quantidade * iv.quantidade) AS total_usado
      FROM itens_venda iv
      JOIN receitas r ON r.produto_id = iv.produto_id
      WHERE iv.venda_id = NEW.id
      GROUP BY r.ingrediente_id
    ) sub
    WHERE i.id = sub.ingrediente_id;
  END IF;
  RETURN NEW;
END;
$$ LANGUAGE plpgsql;

CREATE TRIGGER trg_deduzir_estoque
  AFTER UPDATE ON vendas
  FOR EACH ROW EXECUTE FUNCTION deduzir_estoque_venda();

-- Gera lancamento financeiro automaticamente na confirmacao da venda
CREATE OR REPLACE FUNCTION gerar_lancamento_venda()
RETURNS TRIGGER AS $$
BEGIN
  IF NEW.status = 'confirmada' AND (OLD.status IS NULL OR OLD.status = 'pendente') THEN
    -- Receita da venda
    INSERT INTO lancamentos_financeiros (tipo, categoria, descricao, valor, data_lancamento, pago, referencia_id)
    VALUES ('receita', 'venda', 'Venda #' || NEW.numero_venda || ' - ' || NEW.canal,
            NEW.total, CURRENT_DATE, true, NEW.id);

    -- Taxa da plataforma (se houver)
    IF NEW.taxa_plataforma > 0 THEN
      INSERT INTO lancamentos_financeiros (tipo, categoria, descricao, valor, data_lancamento, pago, referencia_id)
      VALUES ('despesa',
              CASE WHEN NEW.canal = 'ifood' THEN 'ifood_taxa'
                   WHEN NEW.canal = 'mercado_livre' THEN 'mercado_livre_taxa'
                   ELSE 'outro' END::categoria_financeira,
              'Taxa plataforma - Venda #' || NEW.numero_venda,
              NEW.taxa_plataforma, CURRENT_DATE, true, NEW.id);
    END IF;
  END IF;
  RETURN NEW;
END;
$$ LANGUAGE plpgsql;

CREATE TRIGGER trg_lancamento_venda
  AFTER UPDATE ON vendas
  FOR EACH ROW EXECUTE FUNCTION gerar_lancamento_venda();

-- Atualiza stats do cliente quando venda e confirmada
CREATE OR REPLACE FUNCTION atualizar_cliente_stats()
RETURNS TRIGGER AS $$
BEGIN
  IF NEW.status = 'confirmada' AND NEW.cliente_id IS NOT NULL AND (OLD.status IS NULL OR OLD.status = 'pendente') THEN
    UPDATE clientes SET
      total_compras = total_compras + NEW.total,
      quantidade_pedidos = quantidade_pedidos + 1,
      ultima_compra = now(),
      updated_at = now()
    WHERE id = NEW.cliente_id;
  END IF;
  RETURN NEW;
END;
$$ LANGUAGE plpgsql;

CREATE TRIGGER trg_atualizar_cliente
  AFTER UPDATE ON vendas
  FOR EACH ROW EXECUTE FUNCTION atualizar_cliente_stats();

-- Atualiza estoque e gera lancamento ao registrar compra
CREATE OR REPLACE FUNCTION processar_item_compra()
RETURNS TRIGGER AS $$
BEGIN
  -- Atualiza estoque do ingrediente
  UPDATE ingredientes SET
    estoque_atual = estoque_atual + NEW.quantidade,
    custo_unitario = NEW.preco_unitario,
    updated_at = now()
  WHERE id = NEW.ingrediente_id;

  -- Cria movimentacao de entrada
  INSERT INTO movimentacoes_estoque (ingrediente_id, tipo, quantidade, custo_total, referencia_id, observacao)
  VALUES (NEW.ingrediente_id, 'entrada', NEW.quantidade, NEW.subtotal, NEW.compra_id,
          'Compra de fornecedor');

  RETURN NEW;
END;
$$ LANGUAGE plpgsql;

CREATE TRIGGER trg_processar_compra
  AFTER INSERT ON itens_compra
  FOR EACH ROW EXECUTE FUNCTION processar_item_compra();

-- Gera lancamento financeiro para compras
CREATE OR REPLACE FUNCTION gerar_lancamento_compra()
RETURNS TRIGGER AS $$
BEGIN
  INSERT INTO lancamentos_financeiros (tipo, categoria, descricao, valor, data_lancamento, pago, referencia_id)
  VALUES ('despesa', 'ingrediente',
          'Compra - NF ' || COALESCE(NEW.numero_nota, 'S/N'),
          NEW.total, NEW.data_compra, true, NEW.id);
  RETURN NEW;
END;
$$ LANGUAGE plpgsql;

CREATE TRIGGER trg_lancamento_compra
  AFTER INSERT ON compras
  FOR EACH ROW EXECUTE FUNCTION gerar_lancamento_compra();

-- Updated_at trigger generico
CREATE OR REPLACE FUNCTION update_updated_at()
RETURNS TRIGGER AS $$
BEGIN
  NEW.updated_at = now();
  RETURN NEW;
END;
$$ LANGUAGE plpgsql;

CREATE TRIGGER trg_updated_categorias BEFORE UPDATE ON categorias FOR EACH ROW EXECUTE FUNCTION update_updated_at();
CREATE TRIGGER trg_updated_ingredientes BEFORE UPDATE ON ingredientes FOR EACH ROW EXECUTE FUNCTION update_updated_at();
CREATE TRIGGER trg_updated_produtos BEFORE UPDATE ON produtos FOR EACH ROW EXECUTE FUNCTION update_updated_at();
CREATE TRIGGER trg_updated_fornecedores BEFORE UPDATE ON fornecedores FOR EACH ROW EXECUTE FUNCTION update_updated_at();
CREATE TRIGGER trg_updated_clientes BEFORE UPDATE ON clientes FOR EACH ROW EXECUTE FUNCTION update_updated_at();
CREATE TRIGGER trg_updated_funcionarios BEFORE UPDATE ON funcionarios FOR EACH ROW EXECUTE FUNCTION update_updated_at();
CREATE TRIGGER trg_updated_vendas BEFORE UPDATE ON vendas FOR EACH ROW EXECUTE FUNCTION update_updated_at();
CREATE TRIGGER trg_updated_lancamentos BEFORE UPDATE ON lancamentos_financeiros FOR EACH ROW EXECUTE FUNCTION update_updated_at();
CREATE TRIGGER trg_updated_ai_conversas BEFORE UPDATE ON ai_conversas FOR EACH ROW EXECUTE FUNCTION update_updated_at();
