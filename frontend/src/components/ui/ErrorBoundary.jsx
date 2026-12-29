import { Component } from "react";
import { RefreshCw, TriangleAlert } from "lucide-react";
import Button from "./Button";

/**
 * Impede que um erro em uma tela derrube o sistema inteiro.
 * Mostra uma mensagem amigável e permite tentar de novo.
 */
export default class ErrorBoundary extends Component {
  state = { erro: null };

  static getDerivedStateFromError(erro) {
    return { erro };
  }

  componentDidCatch(erro, info) {
    console.error("Erro na interface:", erro, info.componentStack);
  }

  render() {
    if (!this.state.erro) return this.props.children;

    return (
      <div className="flex flex-col items-center rounded-xl border border-slate-200 bg-superficie px-6 py-14 text-center">
        <span className="mb-4 flex size-12 items-center justify-center rounded-xl bg-red-50 text-red-600">
          <TriangleAlert className="size-6" aria-hidden />
        </span>
        <h2 className="text-base font-semibold text-slate-900">Algo deu errado nesta tela</h2>
        <p className="mt-1 max-w-sm text-sm text-slate-500">
          O restante do sistema continua funcionando. Tente carregar a tela novamente.
        </p>
        <Button className="mt-5" icon={RefreshCw} onClick={() => this.setState({ erro: null })}>
          Tentar novamente
        </Button>
      </div>
    );
  }
}
