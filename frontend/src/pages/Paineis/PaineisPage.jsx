import { SolarPanel } from "lucide-react";
import Card from "../../components/ui/Card";
import EmptyState from "../../components/ui/EmptyState";
import PageHeader from "../../components/ui/PageHeader";

export default function PaineisPage() {
  return (
    <>
      <PageHeader title="Painéis solares" description="Gerencie os modelos de painéis usados na calculadora e nos orçamentos." />
      <Card>
        <EmptyState
          icon={SolarPanel}
          title="Nenhum painel cadastrado"
          description="Os painéis cadastrados aparecem aqui, com pesquisa e filtro por ativos e inativos."
        />
      </Card>
    </>
  );
}
