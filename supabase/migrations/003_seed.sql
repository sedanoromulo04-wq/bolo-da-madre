-- ============================================
-- DADOS INICIAIS - BOLO DA MADRE
-- ============================================

-- Categorias de produtos
INSERT INTO categorias (nome, descricao) VALUES
  ('Bolos Tradicionais', 'Bolos classicos e tradicionais'),
  ('Bolos Especiais', 'Bolos premium e gourmet'),
  ('Bolos Fitness', 'Bolos com ingredientes saudaveis'),
  ('Tortas', 'Tortas doces e salgadas'),
  ('Doces', 'Docinhos e sobremesas'),
  ('Salgados', 'Salgados para festas');

-- Fornecedores
INSERT INTO fornecedores (nome, telefone, email) VALUES
  ('Distribuidora Alimentos SP', '(11) 98765-4321', 'contato@distribuidora.com'),
  ('Laticínios Madre', '(11) 91234-5678', 'vendas@laticiniosmadre.com'),
  ('Embalagens Express', '(11) 93456-7890', 'pedidos@embalagensx.com'),
  ('Farinha & Cia', '(11) 94567-8901', 'vendas@farinhaecia.com');

-- Ingredientes com estoque inicial
INSERT INTO ingredientes (nome, unidade, custo_unitario, estoque_atual, estoque_minimo) VALUES
  ('Farinha de Trigo', 'kg', 4.50, 50.000, 10.000),
  ('Acucar Refinado', 'kg', 5.20, 30.000, 8.000),
  ('Ovos', 'un', 0.80, 120.000, 30.000),
  ('Manteiga', 'kg', 32.00, 10.000, 3.000),
  ('Leite', 'l', 5.50, 20.000, 5.000),
  ('Leite Condensado', 'un', 6.80, 24.000, 6.000),
  ('Chocolate em Po', 'kg', 28.00, 5.000, 2.000),
  ('Chocolate Meio Amargo', 'kg', 45.00, 4.000, 1.500),
  ('Creme de Leite', 'un', 4.50, 18.000, 5.000),
  ('Fermento em Po', 'kg', 18.00, 2.000, 0.500),
  ('Essencia de Baunilha', 'ml', 0.15, 500.000, 100.000),
  ('Morango', 'kg', 18.00, 5.000, 2.000),
  ('Coco Ralado', 'kg', 22.00, 3.000, 1.000),
  ('Nozes', 'kg', 65.00, 2.000, 0.500),
  ('Cenoura', 'kg', 6.00, 8.000, 3.000);
