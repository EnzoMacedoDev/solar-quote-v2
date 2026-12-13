import { FileText } from "lucide-react";
import Card from "../../components/ui/Card";
import EmptyState from "../../components/ui/EmptyState";
import PageHeader from "../../components/ui/PageHeader";

export default function OrcamentosPage() {
  return (
    <>
      <PageHeader title="Orçamentos" description="Crie, acompanhe e gere o PDF das propostas comerciais." />
      <Card>
        <EmptyState
          icon={FileText}
          title="Nenhum orçamento cadastrado"
          description="Os orçamentos criados aparecem aqui, com pesquisa por cliente e filtro por status."
        />
      </Card>
    </>
  );
}
