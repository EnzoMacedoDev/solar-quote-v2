import { useEffect, useState } from "react";
import { Navigate, useNavigate } from "react-router-dom";
import { CircleAlert, Eye, EyeOff, Lock, LogIn, Mail } from "lucide-react";
import BotaoTema from "../../components/layout/BotaoTema";
import Logo from "../../components/layout/Logo";
import Button from "../../components/ui/Button";
import Input from "../../components/ui/Input";
import { useAuth } from "../../hooks/useAuth";

const EMAIL_VALIDO = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

function validar({ email, senha }) {
  const erros = {};
  if (!email.trim()) erros.email = "Informe o e-mail.";
  else if (!EMAIL_VALIDO.test(email.trim())) erros.email = "Informe um e-mail válido.";
  if (!senha) erros.senha = "Informe a senha.";
  return erros;
}

export default function LoginPage() {
  const { autenticado, login } = useAuth();
  const navigate = useNavigate();

  const [campos, setCampos] = useState({ email: "", senha: "" });
  const [erros, setErros] = useState({});
  const [erroGeral, setErroGeral] = useState("");
  const [mostrarSenha, setMostrarSenha] = useState(false);
  const [enviando, setEnviando] = useState(false);
  const [demorando, setDemorando] = useState(false);

  // se o login demorar, provavelmente o servidor está acordando (plano grátis)
  useEffect(() => {
    if (!enviando) {
      setDemorando(false);
      return undefined;
    }
    const timer = setTimeout(() => setDemorando(true), 5000);
    return () => clearTimeout(timer);
  }, [enviando]);

  // depois do login, sempre o Dashboard
  if (autenticado) return <Navigate to="/" replace />;

  const alterar = (campo) => (evento) => {
    setCampos((atual) => ({ ...atual, [campo]: evento.target.value }));
    setErros((atual) => ({ ...atual, [campo]: undefined }));
    setErroGeral("");
  };

  const enviar = async (evento) => {
    evento.preventDefault();
    const encontrados = validar(campos);
    setErros(encontrados);
    if (Object.keys(encontrados).length > 0) return;

    setEnviando(true);
    try {
      await login(campos.email.trim(), campos.senha);
      navigate("/", { replace: true });
    } catch (erro) {
      setErroGeral(erro.mensagem);
      setEnviando(false);
    }
  };

  return (
    <div className="grid min-h-dvh lg:grid-cols-[minmax(0,5fr)_minmax(0,7fr)]">
      <aside className="relative hidden flex-col justify-between overflow-hidden bg-brand-950 p-12 lg:flex">
        <Logo />
        <div className="max-w-md">
          <p className="text-3xl leading-tight font-semibold text-white">
            Orçamentos de energia solar, do dimensionamento ao PDF.
          </p>
          <p className="mt-4 text-brand-200">
            Cadastre painéis, simule sistemas e acompanhe cada proposta comercial em um só lugar.
          </p>
        </div>
        <p className="text-sm text-brand-400">GDS Solar · Sistema interno</p>
        <div className="pointer-events-none absolute -right-24 -bottom-24 size-72 rounded-full border-[40px] border-sol-400/10" aria-hidden />
      </aside>

      <main className="relative flex items-center justify-center bg-superficie px-6 py-12 sm:px-12">
        <BotaoTema className="absolute top-4 right-4" />
        <div className="w-full max-w-sm">
          <div className="mb-8 lg:hidden">
            <div className="inline-flex rounded-xl bg-brand-950 px-4 py-3">
              <Logo />
            </div>
          </div>

          <h1 className="text-2xl font-semibold tracking-tight text-slate-900">Entrar</h1>
          <p className="mt-1 text-sm text-slate-500">Use o e-mail e a senha do seu acesso ao SolarQuote.</p>

          {erroGeral && (
            <div role="alert" className="mt-6 flex items-start gap-2 rounded-lg border border-red-200 bg-red-50 px-3 py-2.5 text-sm text-red-700">
              <CircleAlert className="mt-0.5 size-4 shrink-0" aria-hidden />
              {erroGeral}
            </div>
          )}

          <form onSubmit={enviar} noValidate className="mt-6 space-y-5">
            <Input
              label="E-mail"
              type="email"
              icon={Mail}
              autoComplete="username"
              placeholder="voce@gdssolar.com.br"
              value={campos.email}
              onChange={alterar("email")}
              error={erros.email}
              autoFocus
            />
            <Input
              label="Senha"
              type={mostrarSenha ? "text" : "password"}
              icon={Lock}
              autoComplete="current-password"
              placeholder="Sua senha"
              value={campos.senha}
              onChange={alterar("senha")}
              error={erros.senha}
              trailing={
                <button
                  type="button"
                  onClick={() => setMostrarSenha((atual) => !atual)}
                  aria-label={mostrarSenha ? "Ocultar senha" : "Mostrar senha"}
                  className="rounded-md p-2 text-slate-400 transition hover:bg-slate-100 hover:text-slate-700"
                >
                  {mostrarSenha ? <EyeOff className="size-4" aria-hidden /> : <Eye className="size-4" aria-hidden />}
                </button>
              }
            />
            <Button type="submit" variant="primary" size="lg" icon={LogIn} loading={enviando} fullWidth>
              Entrar
            </Button>
            {demorando && (
              <p role="status" className="text-center text-sm text-slate-500">
                O servidor está iniciando. Isso pode levar até 1 minuto no primeiro acesso do dia.
              </p>
            )}
          </form>
        </div>
      </main>
    </div>
  );
}
