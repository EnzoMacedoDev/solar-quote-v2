import api from "./api";

/** Até 10 clientes cujo nome contém o texto. */
export async function sugerirClientes(busca) {
  const { data } = await api.get("/clientes", { params: { busca } });
  return data;
}
