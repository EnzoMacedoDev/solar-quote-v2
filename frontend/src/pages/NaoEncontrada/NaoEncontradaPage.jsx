import { Link } from "react-router-dom";
import { ArrowLeft, Compass } from "lucide-react";
import Card from "../../components/ui/Card";
import EmptyState from "../../components/ui/EmptyState";

export default function NaoEncontradaPage() {
  return (
    <Card>
      <EmptyState
        icon={Compass}
        title="Página não encontrada"
        description="O endereço acessado não existe ou foi alterado."
        action={
          <Link
            to="/"
            className="inline-flex h-10 items-center gap-2 rounded-lg bg-brand-900 px-4 text-sm font-medium text-white transition hover:bg-brand-950"
          >
            <ArrowLeft className="size-4" aria-hidden />
            Voltar ao Dashboard
          </Link>
        }
      />
    </Card>
  );
}
