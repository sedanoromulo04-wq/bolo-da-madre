-- ============================================
-- AUTOMAÇÃO DE PERFIL DE FUNCIONÁRIO (FIX)
-- ============================================

-- Esta função insere automaticamente um registro na tabela 'funcionarios'
-- sempre que um novo usuário se cadastra no Supabase Auth.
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
