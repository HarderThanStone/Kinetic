export const DEFICIENCIAS = ["fisica", "visual", "auditiva", "intelectual", "multipla"];

export const RESTRICOES = [ "joelho", "coluna", "ombro", "cardiaca", "respiratoria", "pressao_alta",
"diabetes", "gestacao", "osteoporose", 
"limitacao_membros_inferiores", "limitacao_membros_superiores", "equilibrio_reduzido", "outra"];

export const OBJETIVOS = ["saude_geral", "perder_peso", "ganhar_forca", "resistencia", "flexibilidade",
 "reduzir_sedentarismo"];

export const NIVEIS = ["iniciante", "intermediario", "avancado"];

export const TIPO_ATIVIDADE = [ "caminhada", "corrida", "ciclismo", "natacao", "musculacao", 
"alongamento", "yoga", "danca", "funcional", "mobilidade", 
"esporte_adaptado", "outra" ];

export const INTENSIDADE = ["leve", "moderada", "intensa"];

export const CATEGORIAS_EXERCICIOS = ["aerobico", "forca", "alongamento", "mobilidade", "equilibrio", "respiracao", "descanso"];

export const POSICOES = ["em_pe", "sentado", "deitado"];
export const IMPACTOS = ["baixo", "medio", "alto"];
export const COMPLEXIDADE =["baixa", "media", "alta"];

export const TIPOS_META = ["minutos_atividade", "dias_ativos", "limite_tela"];
export const PERIODOS_META = ["diario", "semanal"];

export const TIPOS_LEMBRETE = ["atividade", "pausa", "meta", "geral"];

export const REGEX_HORARIO = /^([01]\d|2[0-3]):[0-5]\d$/;
export const REGEX_DIA = /^\d{4}-\d{2}-\d{2}$/;

export const TIPOS_DALTONISMO = ["Protanopia", "Deuteranopia", "Tritanopia", "Acromatopsia"];
export const ROTULOS_OBJETIVOS = { saude_geral: "Cuidar da saúde geral", perder_peso: "Perder peso", ganhar_forca: "Ganhar força", resistencia: "Melhorar resistência", flexibilidade: "Aumentar flexibilidade", reduzir_sedentarismo: "Reduzir o sedentarismo" };
export const ROTULOS_NIVEIS = { iniciante: "Iniciante", intermediario: "Intermediário", avancado: "Avançado" };
export const TIPOS_CONDICAO_VISUAL = ["Baixa visão", "Cegueira", "Daltonismo", "Visão monocular", "Outra condição visual"];
export const FILTROS_DALTONISMO = ["nenhum", "protanopia", "deuteranopia", "tritanopia", "acromatopsia"];
export const TIPOS_DEFICIENCIA_FISICA = ["Paraplegia", "Tetraplegia", "Hemiplegia", "Paralisia cerebral", "Mobilidade reduzida", "Nanismo", "Outra deficiência física"];
export const FREQUENCIAS_SEMANAIS = [0, 1, 2, 3, 4, 5, 6, 7];
export const MINUTOS_SEMANAIS = [0, 30, 90, 150, 240];
export const DIAS_DISPONIVEIS = [0, 1, 2, 3, 4, 5, 6];
export const DURACOES_PREFERIDAS = [5, 10, 20, 30, 45];
export const POSICOES_PREFERIDAS = ["sentado", "em_pe", "variada"];
