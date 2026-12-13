import { LayoutDashboard } from "lucide-react";
import Card from "../../components/ui/Card";
import EmptyState from "../../components/ui/EmptyState";
import PageHeader from "../../components/ui/PageHeader";

export default function DashboardPage() {
  return (
    <>
      <PageHeader title="Dashboard" description="Acompanhe o andamento comercial dos orçamentos." />
      <Card>
        <EmptyState
          icon={LayoutDashboard}
          title="Nenhum orçamento ainda"
          description="Os indicadores por status e os orçamentos mais recentes aparecem aqui assim que o primeiro orçamento for criado."
        />
      </Card>
    </>
  );
}
