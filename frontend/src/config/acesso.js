/**
 * Quem pode ver as ferramentas de desenvolvimento (página "Componentes").
 * A página só existe ao rodar com "npm run dev": na versão publicada ela não aparece para ninguém.
 */
const EMAILS_DESENVOLVEDORES = ["enzo@gdssolar.com.br"];

export function podeVerComponentes(usuario) {
  const email = usuario?.email?.trim().toLowerCase();
  return import.meta.env.DEV && Boolean(email) && EMAILS_DESENVOLVEDORES.includes(email);
}
