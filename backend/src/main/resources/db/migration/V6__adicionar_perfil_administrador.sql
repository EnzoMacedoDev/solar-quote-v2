-- Perfil de administrador: pode cadastrar, desativar e redefinir senha de usuários.
-- Administrador NÃO vê orçamentos de outros usuários.
ALTER TABLE usuario ADD COLUMN administrador BOOLEAN NOT NULL DEFAULT FALSE;

-- Momento da última troca de senha: sessões abertas antes disso deixam de valer.
ALTER TABLE usuario ADD COLUMN senha_alterada_em TIMESTAMPTZ;

-- O primeiro usuário do sistema (criado pelo .env) vira administrador.
UPDATE usuario SET administrador = TRUE WHERE id = (SELECT MIN(id) FROM usuario);
