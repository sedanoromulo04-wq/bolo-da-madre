-- Inserir usuário administrativo
-- Execute este script no SQL Editor do Supabase

INSERT INTO public.funcionarios (nome, email, papel, ativo, salario)
VALUES (
    'Romulo Sedano',
    'sedanoromulo04@gmail.com',
    'admin',
    true,
    0.00
)
ON CONFLICT (email) DO UPDATE
SET papel = 'admin', ativo = true;

-- Nota: Este script apenas autoriza o email na tabela de permissões.
-- Você ainda precisa criar o usuário na aba 'Authentication' do Supabase com este mesmo email
-- ou implementar uma tela de cadastro (Sign Up).
