export const OBJETIVOS: [string, string][] = [["reduzir_sedentarismo", "Reduzir o sedentarismo"], ["saude_geral", "Cuidar da saúde geral"], ["perder_peso", "Perder peso"], ["ganhar_forca", "Ganhar força"], ["resistencia", "Melhorar resistência"], ["flexibilidade", "Aumentar flexibilidade"]];
export const NIVEIS: [string, string][] = [["iniciante", "Iniciante"], ["intermediario", "Intermediário"], ["avancado", "Avançado"]];
export const DEFICIENCIAS_ROTULO: Record<string, string> = { fisica: "Deficiência física", visual: "Deficiência visual", auditiva: "Deficiência auditiva", intelectual: "Deficiência intelectual", multipla: "Deficiência múltipla" };
export const rotulo = (valor: string) => { const s = valor.replace(/_/g, " "); return s.charAt(0).toUpperCase() + s.slice(1); };
