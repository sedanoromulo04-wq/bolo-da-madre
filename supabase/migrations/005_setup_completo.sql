-- ==========================================================
-- BOLO DA MADRE — SETUP COMPLETO (IDEMPOTENTE)
-- Execute este script no Supabase SQL Editor.
-- Pode ser rodado múltiplas vezes sem erros.
-- ==========================================================


-- ==========================================================
-- SEÇÃO 1: ENUMS (só cria se não existir)
-- ==========================================================

DO $$ BEGIN
  CREATE TYPE canal_venda AS ENUM ('ifood', 'site', 'loja_fisica', 'mercado_livre');
EXCEPTION WHEN duplicate_object THEN NULL; END $$;

DO $$ BEGIN
  CREATE TYPE status_venda AS ENUM ('pendente', 'confirmada', 'em_producao', 'pronta', 'entregue', 'cancelada');
EXCEPTION WHEN duplicate_object THEN NULL; END $$;

DO $$ BEGIN
  CREATE TYPE tipo_movimento_estoque AS ENUM ('entrada', 'saida', 'ajuste', 'producao');
EXCEPTION WHEN duplicate_object THEN NULL; END $$;

DO $$ BEGIN
  CREATE TYPE tipo_financeiro AS ENUM ('receita', 'despesa');
EXCEPTION WHEN duplicate_object THEN NULL; END $$;

DO $$ BEGIN
  CREATE TYPE categoria_financeira AS ENUM (
    'venda', 'ingrediente', 'embalagem', 'aluguel', 'energia',
    'agua', 'gas', 'funcionario', 'marketing', 'equipamento',
    'ifood_taxa', 'mercado_livre_taxa', 'imposto', 'outro'
  );
EXCEPTION WHEN duplicate_object THEN NULL; END $$;

DO $$ BEGIN
  CREATE TYPE unidade_medida AS ENUM ('kg', 'g', 'l', 'ml', 'un');
EXCEPTION WHEN duplicate_object THEN NULL; END $$;

DO $$ BEGIN
  CREATE TYPE papel_usuario AS ENUM ('admin', 'caixa', 'cozinheira');
EXCEPTION WHEN duplicate_object THEN NULL; END $$;

DO $$ BEGIN
  CREATE TYPE forma_pagamento AS ENUM ('dinheiro', 'pix', 'credito', 'debito', 'ifood', 'mercado_livre');
EXCEPTION WHEN duplicate_object THEN NULL; END $$;


-- ==========================================================
-- SEÇÃO 2: TABELAS
-- ==========================================================

CREATE TABLE IF NOT EXISTS categorias (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  nome TEXT NOT NULL,
  descricao TEXT,
  ativo BOOLEAN DEFAULT true,
  created_at TIMESTAMPTZ DEFAULT now(),
  updated_at TIMESTAMPTZ DEFAULT now()
);

CREATE TABLE IF NOT EXISTS fornecedores (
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

CREATE TABLE IF NOT EXISTS ingredientes (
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

CREATE TABLE IF NOT EXISTS produtos (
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

CREATE TABLE IF NOT EXISTS receitas (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  produto_id UUID NOT NULL REFERENCES produtos(id) ON DELETE CASCADE,
  ingrediente_id UUID NOT NULL REFERENCES ingredientes(id),
  quantidade DECIMAL(10,3) NOT NULL,
  unidade unidade_medida NOT NULL,
  UNIQUE(produto_id, ingrediente_id)
);

CREATE TABLE IF NOT EXISTS clientes (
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

CREATE TABLE IF NOT EXISTS funcionarios (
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

CREATE TABLE IF NOT EXISTS vendas (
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

CREATE TABLE IF NOT EXISTS itens_venda (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  venda_id UUID NOT NULL REFERENCES vendas(id) ON DELETE CASCADE,
  produto_id UUID NOT NULL REFERENCES produtos(id),
  quantidade INTEGER NOT NULL DEFAULT 1,
  preco_unitario DECIMAL(10,2) NOT NULL,
  custo_unitario DECIMAL(10,2) DEFAULT 0,
  subtotal DECIMAL(10,2) NOT NULL
);

CREATE TABLE IF NOT EXISTS movimentacoes_estoque (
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

CREATE TABLE IF NOT EXISTS compras (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  fornecedor_id UUID NOT NULL REFERENCES fornecedores(id),
  numero_nota TEXT,
  total DECIMAL(10,2) NOT NULL DEFAULT 0,
  data_compra DATE NOT NULL DEFAULT CURRENT_DATE,
  observacoes TEXT,
  created_at TIMESTAMPTZ DEFAULT now()
);

CREATE TABLE IF NOT EXISTS itens_compra (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  compra_id UUID NOT NULL REFERENCES compras(id) ON DELETE CASCADE,
  ingrediente_id UUID NOT NULL REFERENCES ingredientes(id),
  quantidade DECIMAL(10,3) NOT NULL,
  preco_unitario DECIMAL(10,2) NOT NULL,
  subtotal DECIMAL(10,2) NOT NULL
);

CREATE TABLE IF NOT EXISTS lancamentos_financeiros (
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

CREATE TABLE IF NOT EXISTS ai_conversas (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  funcionario_id UUID REFERENCES funcionarios(id),
  titulo TEXT,
  created_at TIMESTAMPTZ DEFAULT now(),
  updated_at TIMESTAMPTZ DEFAULT now()
);

CREATE TABLE IF NOT EXISTS ai_mensagens (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  conversa_id UUID NOT NULL REFERENCES ai_conversas(id) ON DELETE CASCADE,
  role TEXT NOT NULL CHECK (role IN ('user', 'assistant')),
  content TEXT NOT NULL,
  metadata JSONB,
  created_at TIMESTAMPTZ DEFAULT now()
);


-- ==========================================================
-- SEÇÃO 2B: GARANTIR CONSTRAINTS (caso tabela já exista sem elas)
-- ==========================================================

-- Garante UNIQUE em funcionarios.email (Spring Boot cria VARCHAR sem constraint)
DO $$ BEGIN
  IF NOT EXISTS (
    SELECT 1 FROM pg_constraint
    WHERE conname = 'funcionarios_email_key'
      AND conrelid = 'public.funcionarios'::regclass
  ) THEN
    ALTER TABLE public.funcionarios ADD CONSTRAINT funcionarios_email_key UNIQUE (email);
  END IF;
END $$;

-- Garante coluna user_id em funcionarios (pode não existir se criada pelo JPA)
DO $$ BEGIN
  IF NOT EXISTS (
    SELECT 1 FROM information_schema.columns
    WHERE table_schema = 'public'
      AND table_name = 'funcionarios'
      AND column_name = 'user_id'
  ) THEN
    ALTER TABLE public.funcionarios ADD COLUMN user_id UUID REFERENCES auth.users(id);
  END IF;
END $$;

-- Garante coluna ativo em funcionarios
DO $$ BEGIN
  IF NOT EXISTS (
    SELECT 1 FROM information_schema.columns
    WHERE table_schema = 'public'
      AND table_name = 'funcionarios'
      AND column_name = 'ativo'
  ) THEN
    ALTER TABLE public.funcionarios ADD COLUMN ativo BOOLEAN DEFAULT true;
  END IF;
END $$;

-- Garante DEFAULT gen_random_uuid() nas colunas id (Spring Boot JPA não define defaults)
ALTER TABLE public.funcionarios            ALTER COLUMN id SET DEFAULT gen_random_uuid();
ALTER TABLE public.categorias              ALTER COLUMN id SET DEFAULT gen_random_uuid();
ALTER TABLE public.fornecedores            ALTER COLUMN id SET DEFAULT gen_random_uuid();
ALTER TABLE public.ingredientes            ALTER COLUMN id SET DEFAULT gen_random_uuid();
ALTER TABLE public.produtos                ALTER COLUMN id SET DEFAULT gen_random_uuid();
ALTER TABLE public.clientes                ALTER COLUMN id SET DEFAULT gen_random_uuid();
ALTER TABLE public.vendas                  ALTER COLUMN id SET DEFAULT gen_random_uuid();
ALTER TABLE public.itens_venda             ALTER COLUMN id SET DEFAULT gen_random_uuid();
ALTER TABLE public.movimentacoes_estoque   ALTER COLUMN id SET DEFAULT gen_random_uuid();
ALTER TABLE public.compras                 ALTER COLUMN id SET DEFAULT gen_random_uuid();
ALTER TABLE public.itens_compra            ALTER COLUMN id SET DEFAULT gen_random_uuid();
ALTER TABLE public.lancamentos_financeiros ALTER COLUMN id SET DEFAULT gen_random_uuid();
ALTER TABLE public.ai_conversas            ALTER COLUMN id SET DEFAULT gen_random_uuid();
ALTER TABLE public.ai_mensagens            ALTER COLUMN id SET DEFAULT gen_random_uuid();


-- ==========================================================
-- SEÇÃO 3: ÍNDICES
-- ==========================================================

CREATE INDEX IF NOT EXISTS idx_produtos_categoria ON produtos(categoria_id);
CREATE INDEX IF NOT EXISTS idx_produtos_ativo ON produtos(ativo);
CREATE INDEX IF NOT EXISTS idx_ingredientes_fornecedor ON ingredientes(fornecedor_id);
CREATE INDEX IF NOT EXISTS idx_ingredientes_estoque ON ingredientes(estoque_atual, estoque_minimo);
CREATE INDEX IF NOT EXISTS idx_receitas_produto ON receitas(produto_id);
CREATE INDEX IF NOT EXISTS idx_receitas_ingrediente ON receitas(ingrediente_id);
CREATE INDEX IF NOT EXISTS idx_vendas_data ON vendas(data_venda);
CREATE INDEX IF NOT EXISTS idx_vendas_canal ON vendas(canal);
CREATE INDEX IF NOT EXISTS idx_vendas_status ON vendas(status);
CREATE INDEX IF NOT EXISTS idx_vendas_cliente ON vendas(cliente_id);
CREATE INDEX IF NOT EXISTS idx_itens_venda_venda ON itens_venda(venda_id);
CREATE INDEX IF NOT EXISTS idx_itens_venda_produto ON itens_venda(produto_id);
CREATE INDEX IF NOT EXISTS idx_movimentacoes_ingrediente ON movimentacoes_estoque(ingrediente_id);
CREATE INDEX IF NOT EXISTS idx_movimentacoes_data ON movimentacoes_estoque(created_at);
CREATE INDEX IF NOT EXISTS idx_compras_fornecedor ON compras(fornecedor_id);
CREATE INDEX IF NOT EXISTS idx_lancamentos_tipo ON lancamentos_financeiros(tipo);
CREATE INDEX IF NOT EXISTS idx_lancamentos_data ON lancamentos_financeiros(data_lancamento);
CREATE INDEX IF NOT EXISTS idx_lancamentos_categoria ON lancamentos_financeiros(categoria);
CREATE INDEX IF NOT EXISTS idx_ai_mensagens_conversa ON ai_mensagens(conversa_id);
CREATE INDEX IF NOT EXISTS idx_funcionarios_user ON funcionarios(user_id);


-- ==========================================================
-- SEÇÃO 4: FUNÇÕES AUXILIARES
-- ==========================================================

-- Calcula custo total de um produto com base na receita
CREATE OR REPLACE FUNCTION calcular_custo_produto(p_produto_id UUID)
RETURNS DECIMAL AS $$
  SELECT COALESCE(SUM(r.quantidade * i.custo_unitario), 0)
  FROM receitas r
  JOIN ingredientes i ON i.id = r.ingrediente_id
  WHERE r.produto_id = p_produto_id;
$$ LANGUAGE SQL SECURITY DEFINER;

-- Verifica se o usuário autenticado é admin
CREATE OR REPLACE FUNCTION is_admin()
RETURNS BOOLEAN AS $$
  SELECT EXISTS (
    SELECT 1 FROM funcionarios
    WHERE user_id = auth.uid() AND papel = 'admin' AND ativo = true
  );
$$ LANGUAGE SQL SECURITY DEFINER;

-- Retorna o papel do usuário autenticado (retorna TEXT para compatibilidade com varchar)
CREATE OR REPLACE FUNCTION get_user_papel()
RETURNS TEXT AS $$
  SELECT papel::TEXT FROM funcionarios
  WHERE user_id = auth.uid() AND ativo = true
  LIMIT 1;
$$ LANGUAGE SQL SECURITY DEFINER;

-- Atualiza updated_at automaticamente
CREATE OR REPLACE FUNCTION update_updated_at()
RETURNS TRIGGER AS $$
BEGIN
  NEW.updated_at = now();
  RETURN NEW;
END;
$$ LANGUAGE plpgsql;


-- ==========================================================
-- SEÇÃO 5: TRIGGER — updated_at automático
-- ==========================================================

DROP TRIGGER IF EXISTS trg_updated_categorias ON categorias;
CREATE TRIGGER trg_updated_categorias
  BEFORE UPDATE ON categorias FOR EACH ROW EXECUTE FUNCTION update_updated_at();

DROP TRIGGER IF EXISTS trg_updated_ingredientes ON ingredientes;
CREATE TRIGGER trg_updated_ingredientes
  BEFORE UPDATE ON ingredientes FOR EACH ROW EXECUTE FUNCTION update_updated_at();

DROP TRIGGER IF EXISTS trg_updated_produtos ON produtos;
CREATE TRIGGER trg_updated_produtos
  BEFORE UPDATE ON produtos FOR EACH ROW EXECUTE FUNCTION update_updated_at();

DROP TRIGGER IF EXISTS trg_updated_fornecedores ON fornecedores;
CREATE TRIGGER trg_updated_fornecedores
  BEFORE UPDATE ON fornecedores FOR EACH ROW EXECUTE FUNCTION update_updated_at();

DROP TRIGGER IF EXISTS trg_updated_clientes ON clientes;
CREATE TRIGGER trg_updated_clientes
  BEFORE UPDATE ON clientes FOR EACH ROW EXECUTE FUNCTION update_updated_at();

DROP TRIGGER IF EXISTS trg_updated_funcionarios ON funcionarios;
CREATE TRIGGER trg_updated_funcionarios
  BEFORE UPDATE ON funcionarios FOR EACH ROW EXECUTE FUNCTION update_updated_at();

DROP TRIGGER IF EXISTS trg_updated_vendas ON vendas;
CREATE TRIGGER trg_updated_vendas
  BEFORE UPDATE ON vendas FOR EACH ROW EXECUTE FUNCTION update_updated_at();

DROP TRIGGER IF EXISTS trg_updated_lancamentos ON lancamentos_financeiros;
CREATE TRIGGER trg_updated_lancamentos
  BEFORE UPDATE ON lancamentos_financeiros FOR EACH ROW EXECUTE FUNCTION update_updated_at();

DROP TRIGGER IF EXISTS trg_updated_ai_conversas ON ai_conversas;
CREATE TRIGGER trg_updated_ai_conversas
  BEFORE UPDATE ON ai_conversas FOR EACH ROW EXECUTE FUNCTION update_updated_at();


-- ==========================================================
-- SEÇÃO 6: TRIGGER — Autenticação: criar perfil automaticamente
-- Quando alguém se registra no Supabase Auth, cria o funcionário.
-- ==========================================================

CREATE OR REPLACE FUNCTION public.handle_new_user()
RETURNS trigger AS $$
BEGIN
  INSERT INTO public.funcionarios (user_id, nome, email, papel, ativo)
  VALUES (
    new.id,
    COALESCE(new.raw_user_meta_data->>'nome', 'Novo Funcionário'),
    new.email,
    'admin',
    true
  )
  ON CONFLICT (email) DO UPDATE
    SET user_id = EXCLUDED.user_id,
        ativo   = true;
  RETURN new;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

DROP TRIGGER IF EXISTS on_auth_user_created ON auth.users;
CREATE TRIGGER on_auth_user_created
  AFTER INSERT ON auth.users
  FOR EACH ROW EXECUTE FUNCTION public.handle_new_user();


-- ==========================================================
-- SEÇÃO 7: TRIGGER — Receita → Atualizar custo e margem do produto
-- Toda vez que a receita de um produto muda, recalcula custo e margem.
-- ==========================================================

CREATE OR REPLACE FUNCTION atualizar_custo_produto()
RETURNS TRIGGER AS $$
DECLARE
  v_produto_id UUID;
  v_custo      DECIMAL;
  v_preco      DECIMAL;
BEGIN
  v_produto_id := COALESCE(NEW.produto_id, OLD.produto_id);
  v_custo      := calcular_custo_produto(v_produto_id);

  SELECT preco INTO v_preco FROM produtos WHERE id = v_produto_id;

  UPDATE produtos SET
    custo_estimado = v_custo,
    margem_lucro   = CASE WHEN v_preco > 0
                          THEN ROUND(((v_preco - v_custo) / v_preco * 100), 2)
                          ELSE 0 END,
    updated_at = now()
  WHERE id = v_produto_id;

  RETURN COALESCE(NEW, OLD);
END;
$$ LANGUAGE plpgsql;

DROP TRIGGER IF EXISTS trg_atualizar_custo_receita ON receitas;
CREATE TRIGGER trg_atualizar_custo_receita
  AFTER INSERT OR UPDATE OR DELETE ON receitas
  FOR EACH ROW EXECUTE FUNCTION atualizar_custo_produto();


-- ==========================================================
-- SEÇÃO 8: TRIGGER — Venda confirmada → Deduzir estoque
-- Ao confirmar uma venda, desconta os ingredientes usados nas receitas.
-- ==========================================================

CREATE OR REPLACE FUNCTION deduzir_estoque_venda()
RETURNS TRIGGER AS $$
BEGIN
  IF NEW.status = 'confirmada' AND (OLD IS NULL OR OLD.status != 'confirmada') THEN

    -- Registra movimentações de saída por ingrediente
    INSERT INTO movimentacoes_estoque
      (ingrediente_id, tipo, quantidade, referencia_id, observacao)
    SELECT
      r.ingrediente_id,
      'producao',
      SUM(r.quantidade * iv.quantidade),
      NEW.id,
      'Dedução automática - Venda #' || NEW.numero_venda
    FROM itens_venda iv
    JOIN receitas r ON r.produto_id = iv.produto_id
    WHERE iv.venda_id = NEW.id
    GROUP BY r.ingrediente_id;

    -- Atualiza estoque dos ingredientes
    UPDATE ingredientes i
    SET estoque_atual = estoque_atual - sub.total_usado,
        updated_at    = now()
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

DROP TRIGGER IF EXISTS trg_deduzir_estoque ON vendas;
CREATE TRIGGER trg_deduzir_estoque
  AFTER UPDATE ON vendas
  FOR EACH ROW EXECUTE FUNCTION deduzir_estoque_venda();


-- ==========================================================
-- SEÇÃO 9: TRIGGER — Venda confirmada → Gerar lançamento financeiro
-- Cria automaticamente receita (e taxa de plataforma) no financeiro.
-- ==========================================================

CREATE OR REPLACE FUNCTION gerar_lancamento_venda()
RETURNS TRIGGER AS $$
BEGIN
  IF NEW.status = 'confirmada' AND (OLD IS NULL OR OLD.status != 'confirmada') THEN

    -- Receita principal da venda
    INSERT INTO lancamentos_financeiros
      (tipo, categoria, descricao, valor, data_lancamento, pago, referencia_id)
    VALUES (
      'receita', 'venda',
      'Venda #' || NEW.numero_venda || ' (' || NEW.canal || ')',
      NEW.total,
      CURRENT_DATE,
      true,
      NEW.id
    );

    -- Taxa de plataforma (iFood / Mercado Livre), se houver
    IF NEW.taxa_plataforma > 0 THEN
      INSERT INTO lancamentos_financeiros
        (tipo, categoria, descricao, valor, data_lancamento, pago, referencia_id)
      VALUES (
        'despesa',
        CASE
          WHEN NEW.canal = 'ifood'         THEN 'ifood_taxa'
          WHEN NEW.canal = 'mercado_livre' THEN 'mercado_livre_taxa'
          ELSE 'outro'
        END::categoria_financeira,
        'Taxa plataforma - Venda #' || NEW.numero_venda,
        NEW.taxa_plataforma,
        CURRENT_DATE,
        true,
        NEW.id
      );
    END IF;

  END IF;
  RETURN NEW;
END;
$$ LANGUAGE plpgsql;

DROP TRIGGER IF EXISTS trg_lancamento_venda ON vendas;
CREATE TRIGGER trg_lancamento_venda
  AFTER UPDATE ON vendas
  FOR EACH ROW EXECUTE FUNCTION gerar_lancamento_venda();


-- ==========================================================
-- SEÇÃO 10: TRIGGER — Venda confirmada → Atualizar stats do cliente
-- ==========================================================

CREATE OR REPLACE FUNCTION atualizar_cliente_stats()
RETURNS TRIGGER AS $$
BEGIN
  IF NEW.status = 'confirmada'
     AND NEW.cliente_id IS NOT NULL
     AND (OLD IS NULL OR OLD.status != 'confirmada') THEN

    UPDATE clientes SET
      total_compras      = total_compras + NEW.total,
      quantidade_pedidos = quantidade_pedidos + 1,
      ultima_compra      = now(),
      updated_at         = now()
    WHERE id = NEW.cliente_id;

  END IF;
  RETURN NEW;
END;
$$ LANGUAGE plpgsql;

DROP TRIGGER IF EXISTS trg_atualizar_cliente ON vendas;
CREATE TRIGGER trg_atualizar_cliente
  AFTER UPDATE ON vendas
  FOR EACH ROW EXECUTE FUNCTION atualizar_cliente_stats();


-- ==========================================================
-- SEÇÃO 11: TRIGGER — Compra registrada → Atualizar estoque + lançamento
-- ==========================================================

CREATE OR REPLACE FUNCTION processar_item_compra()
RETURNS TRIGGER AS $$
BEGIN
  -- Atualiza estoque e custo unitário do ingrediente
  UPDATE ingredientes SET
    estoque_atual  = estoque_atual + NEW.quantidade,
    custo_unitario = NEW.preco_unitario,
    updated_at     = now()
  WHERE id = NEW.ingrediente_id;

  -- Registra movimentação de entrada
  INSERT INTO movimentacoes_estoque
    (ingrediente_id, tipo, quantidade, custo_total, referencia_id, observacao)
  VALUES (
    NEW.ingrediente_id, 'entrada', NEW.quantidade, NEW.subtotal,
    NEW.compra_id, 'Compra de fornecedor'
  );

  RETURN NEW;
END;
$$ LANGUAGE plpgsql;

DROP TRIGGER IF EXISTS trg_processar_compra ON itens_compra;
CREATE TRIGGER trg_processar_compra
  AFTER INSERT ON itens_compra
  FOR EACH ROW EXECUTE FUNCTION processar_item_compra();


CREATE OR REPLACE FUNCTION gerar_lancamento_compra()
RETURNS TRIGGER AS $$
BEGIN
  INSERT INTO lancamentos_financeiros
    (tipo, categoria, descricao, valor, data_lancamento, pago, referencia_id)
  VALUES (
    'despesa', 'ingrediente',
    'Compra - NF ' || COALESCE(NEW.numero_nota, 'S/N'),
    NEW.total, NEW.data_compra, true, NEW.id
  );
  RETURN NEW;
END;
$$ LANGUAGE plpgsql;

DROP TRIGGER IF EXISTS trg_lancamento_compra ON compras;
CREATE TRIGGER trg_lancamento_compra
  AFTER INSERT ON compras
  FOR EACH ROW EXECUTE FUNCTION gerar_lancamento_compra();


-- ==========================================================
-- SEÇÃO 12: ROW LEVEL SECURITY (RLS)
-- ==========================================================

ALTER TABLE categorias              ENABLE ROW LEVEL SECURITY;
ALTER TABLE ingredientes            ENABLE ROW LEVEL SECURITY;
ALTER TABLE produtos                ENABLE ROW LEVEL SECURITY;
ALTER TABLE receitas                ENABLE ROW LEVEL SECURITY;
ALTER TABLE fornecedores            ENABLE ROW LEVEL SECURITY;
ALTER TABLE clientes                ENABLE ROW LEVEL SECURITY;
ALTER TABLE funcionarios            ENABLE ROW LEVEL SECURITY;
ALTER TABLE vendas                  ENABLE ROW LEVEL SECURITY;
ALTER TABLE itens_venda             ENABLE ROW LEVEL SECURITY;
ALTER TABLE movimentacoes_estoque   ENABLE ROW LEVEL SECURITY;
ALTER TABLE compras                 ENABLE ROW LEVEL SECURITY;
ALTER TABLE itens_compra            ENABLE ROW LEVEL SECURITY;
ALTER TABLE lancamentos_financeiros ENABLE ROW LEVEL SECURITY;
ALTER TABLE ai_conversas            ENABLE ROW LEVEL SECURITY;
ALTER TABLE ai_mensagens            ENABLE ROW LEVEL SECURITY;

-- ---- LEITURA: qualquer autenticado pode ler ----

DROP POLICY IF EXISTS "Autenticados leem categorias"    ON categorias;
CREATE POLICY "Autenticados leem categorias"    ON categorias
  FOR SELECT USING (auth.role() = 'authenticated');

DROP POLICY IF EXISTS "Autenticados leem ingredientes"  ON ingredientes;
CREATE POLICY "Autenticados leem ingredientes"  ON ingredientes
  FOR SELECT USING (auth.role() = 'authenticated');

DROP POLICY IF EXISTS "Autenticados leem produtos"      ON produtos;
CREATE POLICY "Autenticados leem produtos"      ON produtos
  FOR SELECT USING (auth.role() = 'authenticated');

DROP POLICY IF EXISTS "Autenticados leem receitas"      ON receitas;
CREATE POLICY "Autenticados leem receitas"      ON receitas
  FOR SELECT USING (auth.role() = 'authenticated');

DROP POLICY IF EXISTS "Autenticados leem fornecedores"  ON fornecedores;
CREATE POLICY "Autenticados leem fornecedores"  ON fornecedores
  FOR SELECT USING (auth.role() = 'authenticated');

DROP POLICY IF EXISTS "Autenticados leem clientes"      ON clientes;
CREATE POLICY "Autenticados leem clientes"      ON clientes
  FOR SELECT USING (auth.role() = 'authenticated');

DROP POLICY IF EXISTS "Autenticados leem funcionarios"  ON funcionarios;
CREATE POLICY "Autenticados leem funcionarios"  ON funcionarios
  FOR SELECT USING (auth.role() = 'authenticated');

DROP POLICY IF EXISTS "Autenticados leem vendas"        ON vendas;
CREATE POLICY "Autenticados leem vendas"        ON vendas
  FOR SELECT USING (auth.role() = 'authenticated');

DROP POLICY IF EXISTS "Autenticados leem itens_venda"   ON itens_venda;
CREATE POLICY "Autenticados leem itens_venda"   ON itens_venda
  FOR SELECT USING (auth.role() = 'authenticated');

DROP POLICY IF EXISTS "Autenticados leem movimentacoes" ON movimentacoes_estoque;
CREATE POLICY "Autenticados leem movimentacoes" ON movimentacoes_estoque
  FOR SELECT USING (auth.role() = 'authenticated');

DROP POLICY IF EXISTS "Autenticados leem compras"       ON compras;
CREATE POLICY "Autenticados leem compras"       ON compras
  FOR SELECT USING (auth.role() = 'authenticated');

DROP POLICY IF EXISTS "Autenticados leem itens_compra"  ON itens_compra;
CREATE POLICY "Autenticados leem itens_compra"  ON itens_compra
  FOR SELECT USING (auth.role() = 'authenticated');

DROP POLICY IF EXISTS "Autenticados leem lancamentos"   ON lancamentos_financeiros;
CREATE POLICY "Autenticados leem lancamentos"   ON lancamentos_financeiros
  FOR SELECT USING (auth.role() = 'authenticated');

DROP POLICY IF EXISTS "Autenticados leem ai_conversas"  ON ai_conversas;
CREATE POLICY "Autenticados leem ai_conversas"  ON ai_conversas
  FOR SELECT USING (auth.role() = 'authenticated');

DROP POLICY IF EXISTS "Autenticados leem ai_mensagens"  ON ai_mensagens;
CREATE POLICY "Autenticados leem ai_mensagens"  ON ai_mensagens
  FOR SELECT USING (auth.role() = 'authenticated');

-- ---- ESCRITA: Admin tem controle total ----

DROP POLICY IF EXISTS "Admin gerencia categorias"    ON categorias;
CREATE POLICY "Admin gerencia categorias"    ON categorias
  FOR ALL USING (is_admin());

DROP POLICY IF EXISTS "Admin gerencia produtos"      ON produtos;
CREATE POLICY "Admin gerencia produtos"      ON produtos
  FOR ALL USING (is_admin());

DROP POLICY IF EXISTS "Admin gerencia receitas"      ON receitas;
CREATE POLICY "Admin gerencia receitas"      ON receitas
  FOR ALL USING (is_admin());

DROP POLICY IF EXISTS "Admin gerencia fornecedores"  ON fornecedores;
CREATE POLICY "Admin gerencia fornecedores"  ON fornecedores
  FOR ALL USING (is_admin());

DROP POLICY IF EXISTS "Admin gerencia funcionarios"  ON funcionarios;
CREATE POLICY "Admin gerencia funcionarios"  ON funcionarios
  FOR ALL USING (is_admin());

DROP POLICY IF EXISTS "Admin gerencia lancamentos"   ON lancamentos_financeiros;
CREATE POLICY "Admin gerencia lancamentos"   ON lancamentos_financeiros
  FOR ALL USING (is_admin());

-- Permitir que o trigger (SECURITY DEFINER) insira o perfil no registro
DROP POLICY IF EXISTS "Proprio usuario cria perfil"  ON funcionarios;
CREATE POLICY "Proprio usuario cria perfil"  ON funcionarios
  FOR INSERT WITH CHECK (auth.uid() = user_id);

DROP POLICY IF EXISTS "Proprio usuario le perfil"    ON funcionarios;
CREATE POLICY "Proprio usuario le perfil"    ON funcionarios
  FOR SELECT USING (auth.uid() = user_id);

-- ---- ESCRITA: Caixa pode criar/atualizar vendas e clientes ----

DROP POLICY IF EXISTS "Caixa cria vendas" ON vendas;
CREATE POLICY "Caixa cria vendas" ON vendas
  FOR INSERT WITH CHECK (get_user_papel() IN ('admin', 'caixa'));

DROP POLICY IF EXISTS "Caixa atualiza vendas" ON vendas;
CREATE POLICY "Caixa atualiza vendas" ON vendas
  FOR UPDATE USING (get_user_papel() IN ('admin', 'caixa'));

DROP POLICY IF EXISTS "Caixa cria itens_venda" ON itens_venda;
CREATE POLICY "Caixa cria itens_venda" ON itens_venda
  FOR INSERT WITH CHECK (get_user_papel() IN ('admin', 'caixa'));

DROP POLICY IF EXISTS "Caixa gerencia clientes" ON clientes;
CREATE POLICY "Caixa gerencia clientes" ON clientes
  FOR ALL USING (get_user_papel() IN ('admin', 'caixa'));

-- ---- ESCRITA: Cozinheira pode gerenciar estoque ----

DROP POLICY IF EXISTS "Cozinheira gerencia ingredientes" ON ingredientes;
CREATE POLICY "Cozinheira gerencia ingredientes" ON ingredientes
  FOR ALL USING (get_user_papel() IN ('admin', 'cozinheira'));

DROP POLICY IF EXISTS "Cozinheira cria movimentacoes" ON movimentacoes_estoque;
CREATE POLICY "Cozinheira cria movimentacoes" ON movimentacoes_estoque
  FOR INSERT WITH CHECK (get_user_papel() IN ('admin', 'cozinheira'));

DROP POLICY IF EXISTS "Cozinheira gerencia compras" ON compras;
CREATE POLICY "Cozinheira gerencia compras" ON compras
  FOR ALL USING (get_user_papel() IN ('admin', 'cozinheira'));

DROP POLICY IF EXISTS "Cozinheira gerencia itens_compra" ON itens_compra;
CREATE POLICY "Cozinheira gerencia itens_compra" ON itens_compra
  FOR ALL USING (get_user_papel() IN ('admin', 'cozinheira'));

-- ---- ESCRITA: Todos autenticados podem usar o chat IA ----

DROP POLICY IF EXISTS "Todos criam conversas IA" ON ai_conversas;
CREATE POLICY "Todos criam conversas IA" ON ai_conversas
  FOR INSERT WITH CHECK (auth.role() = 'authenticated');

DROP POLICY IF EXISTS "Todos criam mensagens IA" ON ai_mensagens;
CREATE POLICY "Todos criam mensagens IA" ON ai_mensagens
  FOR INSERT WITH CHECK (auth.role() = 'authenticated');


-- ==========================================================
-- SEÇÃO 13: STORAGE — Bucket de imagens de produtos
-- ==========================================================

INSERT INTO storage.buckets (id, name, public)
  VALUES ('product-images', 'product-images', true)
  ON CONFLICT (id) DO NOTHING;

DROP POLICY IF EXISTS "Autenticados fazem upload" ON storage.objects;
CREATE POLICY "Autenticados fazem upload" ON storage.objects
  FOR INSERT WITH CHECK (bucket_id = 'product-images' AND auth.role() = 'authenticated');

DROP POLICY IF EXISTS "Todos veem imagens" ON storage.objects;
CREATE POLICY "Todos veem imagens" ON storage.objects
  FOR SELECT USING (bucket_id = 'product-images');

DROP POLICY IF EXISTS "Admin deleta imagens" ON storage.objects;
CREATE POLICY "Admin deleta imagens" ON storage.objects
  FOR DELETE USING (bucket_id = 'product-images' AND is_admin());


-- ==========================================================
-- SEÇÃO 14: SEED INICIAL — Admin Romulo
-- (só insere se não existir)
-- ==========================================================

INSERT INTO public.funcionarios (nome, email, papel, ativo, salario)
VALUES ('Romulo Sedano', 'sedanoromulo04@gmail.com', 'admin', true, 0.00)
ON CONFLICT (email) DO UPDATE
  SET papel = 'admin', ativo = true;

-- ==========================================================
-- FIM DO SCRIPT
-- Execute no Supabase: SQL Editor → Cole tudo → Run
-- ==========================================================
