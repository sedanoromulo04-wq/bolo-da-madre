-- ============================================
-- AUTOMAÇÃO DE PERFIL DE FUNCIONÁRIO
-- ============================================
-- Esta função insere automaticamente um registro na tabela 'funcionarios'
-- sempre que um novo usuário se cadastra no Supabase Auth.
-- Isso resolve o problema de RLS onde o usuário recém-criado
-- não tem permissão para se inserir na tabela 'funcionarios'.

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
  );
  RETURN new;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

-- Trigger disparado após a inserção em auth.users
DROP TRIGGER IF EXISTS on_auth_user_created ON auth.users;
CREATE TRIGGER on_auth_user_created
  AFTER INSERT ON auth.users
  FOR EACH ROW EXECUTE FUNCTION public.handle_new_user();

-- ============================================
-- POLÍTICA RLS: Permitir leitura do próprio perfil
-- (fallback caso o trigger ainda não tenha completado)
-- ============================================

-- Permitir que qualquer autenticado insira seu próprio perfil (fallback)
CREATE POLICY "Proprio usuario cria perfil" ON funcionarios
  FOR INSERT WITH CHECK (auth.uid() = user_id);

-- Permitir que o próprio usuario leia seu perfil
CREATE POLICY "Proprio usuario le perfil" ON funcionarios
  FOR SELECT USING (auth.uid() = user_id);
