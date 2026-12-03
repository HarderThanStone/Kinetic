import { api } from "@/services/api";
import type { Meta } from "@/types/kinetic";

export async function salvarMetaDiaria(tipo: string, titulo: string, valor: number) {
  const metas = await api<Meta[]>("GET", "/metas");
  const atual = metas.find((m) => m.tipo === tipo && m.periodo === "diario");
  if (atual) return api<Meta>("PATCH", `/metas/${atual._id}`, { valorAlvo: valor, ativa: true });
  return api<Meta>("POST", "/metas", { titulo, tipo, periodo: "diario", valorAlvo: valor });
}
