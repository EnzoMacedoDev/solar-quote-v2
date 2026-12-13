/** Mesmas regras do backend: 8 a 72 caracteres. */
export function validarNovaSenha(senha, confirmacao) {
  const erros = {};
  if (!senha) erros.senha = "Informe a senha.";
  else if (senha.length < 8) erros.senha = "Use pelo menos 8 caracteres.";
  else if (senha.length > 72) erros.senha = "Use no máximo 72 caracteres.";
  if (confirmacao !== undefined && senha && confirmacao !== senha) erros.confirmacao = "As senhas não conferem.";
  return erros;
}
