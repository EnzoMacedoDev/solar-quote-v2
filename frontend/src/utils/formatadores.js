import { arredondar } from "./numeros.js";

const formatadorMoeda = new Intl.NumberFormat("pt-BR", { style: "currency", currency: "BRL" });
const formatadoresNumero = new Map();

function formatadorNumero(casas) {
  if (!formatadoresNumero.has(casas)) {
    formatadoresNumero.set(
      casas,
      new Intl.NumberFormat("pt-BR", { minimumFractionDigits: casas, maximumFractionDigits: casas })
    );
  }
  return formatadoresNumero.get(casas);
}

const vazio = (valor) => valor === null || valor === undefined || Number.isNaN(Number(valor));

/** 1234.5 → "1.234,50" */
export function formatarNumero(valor, casas = 0) {
  if (vazio(valor)) return "—";
  return formatadorNumero(casas).format(arredondar(Number(valor), casas));
}

/** 1234.5 → "R$ 1.234,50" */
export function formatarMoeda(valor) {
  if (vazio(valor)) return "—";
  return formatadorMoeda.format(Number(valor));
}

/** 4950 → "4.950 Wp" */
export function formatarWp(valor) {
  return vazio(valor) ? "—" : `${formatarNumero(valor, 0)} Wp`;
}

/** 5.535 → "5,535 kWp" (sempre 3 casas) */
export function formatarKwp(valor) {
  return vazio(valor) ? "—" : `${formatarNumero(valor, 3)} kWp`;
}

/** 702.945 → "702,95 kWh" (sempre 2 casas, arredondando para cima no meio) */
export function formatarKwh(valor) {
  return vazio(valor) ? "—" : `${formatarNumero(valor, 2)} kWh`;
}

/** "2026-12-13T16:30:00Z" → "13/12/2026" */
export function formatarData(iso) {
  if (!iso) return "—";
  return new Date(iso).toLocaleDateString("pt-BR");
}

/** "2026-12-13T16:30:00Z" → "13/12/2026 13:30" */
export function formatarDataHora(iso) {
  if (!iso) return "—";
  return new Date(iso).toLocaleString("pt-BR", { dateStyle: "short", timeStyle: "short" });
}
