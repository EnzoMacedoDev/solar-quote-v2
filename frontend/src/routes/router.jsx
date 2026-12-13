import { createBrowserRouter } from "react-router-dom";
import AppLayout from "../layouts/AppLayout";
import CalculadoraPage from "../pages/Calculadora/CalculadoraPage";
import ComponentesPage from "../pages/Componentes/ComponentesPage";
import DashboardPage from "../pages/Dashboard/DashboardPage";
import LoginPage from "../pages/Login/LoginPage";
import NaoEncontradaPage from "../pages/NaoEncontrada/NaoEncontradaPage";
import OrcamentosPage from "../pages/Orcamentos/OrcamentosPage";
import PaineisPage from "../pages/Paineis/PaineisPage";
import RotaProtegida from "./RotaProtegida";
import SomenteDesenvolvedor from "./SomenteDesenvolvedor";

const rotasDesenvolvimento = import.meta.env.DEV
  ? [{ path: "componentes", element: <SomenteDesenvolvedor><ComponentesPage /></SomenteDesenvolvedor> }]
  : [];

export const router = createBrowserRouter([
  { path: "/login", element: <LoginPage /> },
  {
    element: (
      <RotaProtegida>
        <AppLayout />
      </RotaProtegida>
    ),
    children: [
      { index: true, element: <DashboardPage /> },
      { path: "calculadora", element: <CalculadoraPage /> },
      { path: "orcamentos", element: <OrcamentosPage /> },
      { path: "paineis", element: <PaineisPage /> },
      ...rotasDesenvolvimento,
      { path: "*", element: <NaoEncontradaPage /> },
    ],
  },
]);