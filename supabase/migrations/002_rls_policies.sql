-- ============================================
-- ROW LEVEL SECURITY POLICIES
-- ============================================

-- Enable RLS on all tables
ALTER TABLE categorias ENABLE ROW LEVEL SECURITY;
ALTER TABLE ingredientes ENABLE ROW LEVEL SECURITY;
ALTER TABLE produtos ENABLE ROW LEVEL SECURITY;
ALTER TABLE receitas ENABLE ROW LEVEL SECURITY;
ALTER TABLE fornecedores ENABLE ROW LEVEL SECURITY;
ALTER TABLE clientes ENABLE ROW LEVEL SECURITY;
ALTER TABLE funcionarios ENABLE ROW LEVEL SECURITY;
ALTER TABLE vendas ENABLE ROW LEVEL SECURITY;
ALTER TABLE itens_venda ENABLE ROW LEVEL SECURITY;
ALTER TABLE movimentacoes_estoque ENABLE ROW LEVEL SECURITY;
ALTER TABLE compras ENABLE ROW LEVEL SECURITY;
ALTER TABLE itens_compra ENABLE ROW LEVEL SECURITY;
ALTER TABLE lancamentos_financeiros ENABLE ROW LEVEL SECURITY;
ALTER TABLE ai_conversas ENABLE ROW LEVEL SECURITY;
ALTER TABLE ai_mensagens ENABLE ROW LEVEL SECURITY;

-- Helper: check if user is admin
CREATE OR REPLACE FUNCTION is_admin()
RETURNS BOOLEAN AS $$
  SELECT EXISTS (
    SELECT 1 FROM funcionarios
    WHERE user_id = auth.uid() AND papel = 'admin' AND ativo = true
  );
$$ LANGUAGE SQL SECURITY DEFINER;

-- Helper: get user role
CREATE OR REPLACE FUNCTION get_user_papel()
RETURNS papel_usuario AS $$
  SELECT papel FROM funcionarios
  WHERE user_id = auth.uid() AND ativo = true
  LIMIT 1;
$$ LANGUAGE SQL SECURITY DEFINER;

-- ============================================
-- LEITURA: Todos autenticados podem ler
-- ============================================

CREATE POLICY "Autenticados leem categorias" ON categorias
  FOR SELECT USING (auth.role() = 'authenticated');

CREATE POLICY "Autenticados leem ingredientes" ON ingredientes
  FOR SELECT USING (auth.role() = 'authenticated');

CREATE POLICY "Autenticados leem produtos" ON produtos
  FOR SELECT USING (auth.role() = 'authenticated');

CREATE POLICY "Autenticados leem receitas" ON receitas
  FOR SELECT USING (auth.role() = 'authenticated');

CREATE POLICY "Autenticados leem fornecedores" ON fornecedores
  FOR SELECT USING (auth.role() = 'authenticated');

CREATE POLICY "Autenticados leem clientes" ON clientes
  FOR SELECT USING (auth.role() = 'authenticated');

CREATE POLICY "Autenticados leem funcionarios" ON funcionarios
  FOR SELECT USING (auth.role() = 'authenticated');

CREATE POLICY "Autenticados leem vendas" ON vendas
  FOR SELECT USING (auth.role() = 'authenticated');

CREATE POLICY "Autenticados leem itens_venda" ON itens_venda
  FOR SELECT USING (auth.role() = 'authenticated');

CREATE POLICY "Autenticados leem movimentacoes" ON movimentacoes_estoque
  FOR SELECT USING (auth.role() = 'authenticated');

CREATE POLICY "Autenticados leem compras" ON compras
  FOR SELECT USING (auth.role() = 'authenticated');

CREATE POLICY "Autenticados leem itens_compra" ON itens_compra
  FOR SELECT USING (auth.role() = 'authenticated');

CREATE POLICY "Autenticados leem lancamentos" ON lancamentos_financeiros
  FOR SELECT USING (auth.role() = 'authenticated');

CREATE POLICY "Autenticados leem ai_conversas" ON ai_conversas
  FOR SELECT USING (auth.role() = 'authenticated');

CREATE POLICY "Autenticados leem ai_mensagens" ON ai_mensagens
  FOR SELECT USING (auth.role() = 'authenticated');

-- ============================================
-- ESCRITA: Admin pode tudo
-- ============================================

CREATE POLICY "Admin gerencia categorias" ON categorias
  FOR ALL USING (is_admin());

CREATE POLICY "Admin gerencia produtos" ON produtos
  FOR ALL USING (is_admin());

CREATE POLICY "Admin gerencia receitas" ON receitas
  FOR ALL USING (is_admin());

CREATE POLICY "Admin gerencia fornecedores" ON fornecedores
  FOR ALL USING (is_admin());

CREATE POLICY "Admin gerencia funcionarios" ON funcionarios
  FOR ALL USING (is_admin());

CREATE POLICY "Admin gerencia lancamentos" ON lancamentos_financeiros
  FOR ALL USING (is_admin());

-- ============================================
-- ESCRITA: Caixa pode criar vendas e clientes
-- ============================================

CREATE POLICY "Caixa cria vendas" ON vendas
  FOR INSERT WITH CHECK (
    get_user_papel() IN ('admin', 'caixa')
  );

CREATE POLICY "Caixa atualiza vendas" ON vendas
  FOR UPDATE USING (
    get_user_papel() IN ('admin', 'caixa')
  );

CREATE POLICY "Caixa cria itens_venda" ON itens_venda
  FOR INSERT WITH CHECK (
    get_user_papel() IN ('admin', 'caixa')
  );

CREATE POLICY "Caixa gerencia clientes" ON clientes
  FOR ALL USING (
    get_user_papel() IN ('admin', 'caixa')
  );

-- ============================================
-- ESCRITA: Cozinheira pode gerenciar estoque
-- ============================================

CREATE POLICY "Cozinheira gerencia ingredientes" ON ingredientes
  FOR ALL USING (
    get_user_papel() IN ('admin', 'cozinheira')
  );

CREATE POLICY "Cozinheira cria movimentacoes" ON movimentacoes_estoque
  FOR INSERT WITH CHECK (
    get_user_papel() IN ('admin', 'cozinheira')
  );

CREATE POLICY "Cozinheira gerencia compras" ON compras
  FOR ALL USING (
    get_user_papel() IN ('admin', 'cozinheira')
  );

CREATE POLICY "Cozinheira gerencia itens_compra" ON itens_compra
  FOR ALL USING (
    get_user_papel() IN ('admin', 'cozinheira')
  );

-- ============================================
-- ESCRITA: Todos podem usar o chat IA
-- ============================================

CREATE POLICY "Todos criam conversas IA" ON ai_conversas
  FOR INSERT WITH CHECK (auth.role() = 'authenticated');

CREATE POLICY "Todos criam mensagens IA" ON ai_mensagens
  FOR INSERT WITH CHECK (auth.role() = 'authenticated');

-- ============================================
-- STORAGE: Bucket para fotos de produtos
-- ============================================

INSERT INTO storage.buckets (id, name, public) VALUES ('product-images', 'product-images', true)
ON CONFLICT (id) DO NOTHING;

CREATE POLICY "Autenticados fazem upload de imagens" ON storage.objects
  FOR INSERT WITH CHECK (bucket_id = 'product-images' AND auth.role() = 'authenticated');

CREATE POLICY "Todos veem imagens" ON storage.objects
  FOR SELECT USING (bucket_id = 'product-images');

CREATE POLICY "Admin deleta imagens" ON storage.objects
  FOR DELETE USING (bucket_id = 'product-images' AND is_admin());
