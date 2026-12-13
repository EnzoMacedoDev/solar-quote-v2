import { Calculator } from "lucide-react";
import Card from "../../components/ui/Card";
import EmptyState from "../../components/ui/EmptyState";
import PageHeader from "../../components/ui/PageHeader";

export default function CalculadoraPage() {
  return (
    <>
      <PageHeader title="Calculadora solar" description="Dimensione um sistema fotovoltaico a partir dos painéis cadastrados." />
      <Card>
        <EmptyState
          icon={Calculator}
          title="Cadastre um painel para começar"
          description="A calculadora usa os painéis ativos do módulo Painéis solares."
        />
      </Card>
    </>
  );
}
