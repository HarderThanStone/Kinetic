const exerciciosBase = [
  {
    nome: "Respiração consciente",
    descricoes: "Pausa breve para desacelerar, organizar a respiração e retomar a atenção.",
    categoria: "respiracao",
    nivel: "iniciante",
    impacto: "baixo",
    posicao: "sentado",
    complexidade: "baixa",
    duracaoMin: 3,
    objetivos: ["reduzir_sedentarismo", "saude_geral"],
    adaptadoPara: ["fisica", "visual", "auditiva", "intelectual", "multipla"],
    incompativelCom: [],
    exigeVisao: false,
    exigeAudicao: false,
    passos: ["Sente-se com apoio", "Inspire pelo nariz", "Expire lentamente"],
    dicaAdaptacao: ["Pode ser guiada por texto, áudio ou toque, conforme sua preferência."]
  },
  {
    nome: "Alongamento de braços sentado",
    descricoes: "Movimentos suaves para reduzir a rigidez nos braços e ombros durante pausas.",
    categoria: "alongamento",
    nivel: "iniciante",
    impacto: "baixo",
    posicao: "sentado",
    complexidade: "baixa",
    duracaoMin: 5,
    objetivos: ["flexibilidade", "reduzir_sedentarismo"],
    adaptadoPara: ["fisica", "visual", "auditiva", "intelectual", "multipla"],
    incompativelCom: ["ombro", "limitacao_membros_superiores"],
    exigeVisao: false,
    exigeAudicao: false,
    passos: ["Sente-se com os pés apoiados", "Eleve um braço de cada vez", "Mantenha sem forçar"],
    dicaAdaptacao: ["Faça apenas a amplitude confortável e interrompa se houver dor."]
  },
  {
    nome: "Mobilidade de tornozelos sentado",
    descricoes: "Movimentos lentos dos pés para estimular a circulação sem exigir que você fique em pé.",
    categoria: "mobilidade",
    nivel: "iniciante",
    impacto: "baixo",
    posicao: "sentado",
    complexidade: "baixa",
    duracaoMin: 5,
    objetivos: ["mobilidade", "reduzir_sedentarismo"],
    adaptadoPara: ["fisica", "visual", "auditiva", "intelectual", "multipla"],
    incompativelCom: ["limitacao_membros_inferiores", "joelho"],
    exigeVisao: false,
    exigeAudicao: false,
    passos: ["Sente-se com apoio", "Faça círculos lentos com os tornozelos", "Alterne os lados"],
    dicaAdaptacao: ["Se houver limitação nos membros inferiores, peça orientação profissional antes de realizar."]
  },
  {
    nome: "Caminhada leve",
    descricoes: "Caminhada confortável para começar a se movimentar e quebrar longos períodos sentado.",
    categoria: "aerobico",
    nivel: "iniciante",
    impacto: "baixo",
    posicao: "em_pe",
    complexidade: "baixa",
    duracaoMin: 10,
    objetivos: ["saude_geral", "reduzir_sedentarismo", "resistencia"],
    adaptadoPara: ["visual", "auditiva", "intelectual"],
    incompativelCom: ["joelho", "limitacao_membros_inferiores", "equilibrio_reduzido", "cardiaca", "respiratoria"],
    exigeVisao: true,
    exigeAudicao: false,
    passos: ["Escolha um local seguro", "Caminhe em ritmo confortável", "Pare para descansar quando necessário"],
    dicaAdaptacao: ["Para deficiência visual, use rota conhecida e acompanhamento ou recurso de orientação adequado."]
  },
  {
    nome: "Marcha sentada",
    descricoes: "Alternância de pernas sentado para movimentar o corpo com menor exigência de equilíbrio.",
    categoria: "aerobico",
    nivel: "iniciante",
    impacto: "baixo",
    posicao: "sentado",
    complexidade: "baixa",
    duracaoMin: 8,
    objetivos: ["saude_geral", "reduzir_sedentarismo", "resistencia"],
    adaptadoPara: ["fisica", "visual", "auditiva", "intelectual", "multipla"],
    incompativelCom: ["joelho", "limitacao_membros_inferiores"],
    exigeVisao: false,
    exigeAudicao: false,
    passos: ["Sente-se com as costas apoiadas", "Eleve um joelho de cada vez", "Mantenha um ritmo leve"],
    dicaAdaptacao: ["Reduza a amplitude ou faça apenas movimentos dos braços, se necessário."]
  },
  {
    nome: "Movimentos de braços sentado",
    descricoes: "Sequência simples de movimentos dos braços para interromper o tempo parado.",
    categoria: "mobilidade",
    nivel: "iniciante",
    impacto: "baixo",
    posicao: "sentado",
    complexidade: "baixa",
    duracaoMin: 6,
    objetivos: ["reduzir_sedentarismo", "mobilidade"],
    adaptadoPara: ["fisica", "visual", "auditiva", "intelectual", "multipla"],
    incompativelCom: ["ombro", "limitacao_membros_superiores"],
    exigeVisao: false,
    exigeAudicao: false,
    passos: ["Sente-se com postura confortável", "Faça movimentos lentos para frente e para os lados", "Descanse entre movimentos"],
    dicaAdaptacao: ["Substitua por pequenos movimentos de mãos se houver limitação nos ombros."]
  },
  {
    nome: "Alongamento de pernas com apoio",
    descricoes: "Extensão suave das pernas usando uma cadeira firme como apoio.",
    categoria: "alongamento",
    nivel: "iniciante",
    impacto: "baixo",
    posicao: "sentado",
    complexidade: "baixa",
    duracaoMin: 5,
    objetivos: ["flexibilidade", "mobilidade"],
    adaptadoPara: ["visual", "auditiva", "intelectual"],
    incompativelCom: ["joelho", "limitacao_membros_inferiores", "osteoporose"],
    exigeVisao: false,
    exigeAudicao: false,
    passos: ["Sente-se em cadeira firme", "Estenda uma perna sem travar o joelho", "Alterne os lados"],
    dicaAdaptacao: ["Não force a extensão e procure orientação se houver dor ou condição óssea."]
  },
  {
    nome: "Yoga adaptada na cadeira",
    descricoes: "Posturas e alongamentos realizados sentado, com foco em mobilidade e consciência corporal.",
    categoria: "mobilidade",
    nivel: "iniciante",
    impacto: "baixo",
    posicao: "sentado",
    complexidade: "media",
    duracaoMin: 10,
    objetivos: ["flexibilidade", "mobilidade", "reduzir_sedentarismo"],
    adaptadoPara: ["fisica", "visual", "auditiva", "intelectual", "multipla"],
    incompativelCom: ["ombro", "coluna", "osteoporose"],
    exigeVisao: false,
    exigeAudicao: false,
    passos: ["Use uma cadeira estável", "Faça cada postura lentamente", "Mantenha a respiração confortável"],
    dicaAdaptacao: ["Use instruções descritivas e apoio físico apenas com consentimento."]
  },
  {
    nome: "Fortalecimento de mãos",
    descricoes: "Contrações leves das mãos para estimular força e mobilidade dos dedos.",
    categoria: "forca",
    nivel: "iniciante",
    impacto: "baixo",
    posicao: "sentado",
    complexidade: "baixa",
    duracaoMin: 5,
    objetivos: ["ganhar_forca", "mobilidade"],
    adaptadoPara: ["visual", "auditiva", "intelectual"],
    incompativelCom: ["limitacao_membros_superiores", "ombro"],
    exigeVisao: false,
    exigeAudicao: false,
    passos: ["Abra e feche as mãos devagar", "Pressione uma toalha macia", "Descanse entre repetições"],
    dicaAdaptacao: ["Use pouca resistência e interrompa se houver dor, formigamento ou inchaço."]
  },
  {
    nome: "Dança sentada",
    descricoes: "Movimentos rítmicos de braços e tronco realizados sentado, com liberdade para adaptar o ritmo.",
    categoria: "aerobico",
    nivel: "iniciante",
    impacto: "baixo",
    posicao: "sentado",
    complexidade: "media",
    duracaoMin: 10,
    objetivos: ["saude_geral", "reduzir_sedentarismo", "resistencia"],
    adaptadoPara: ["fisica", "visual", "auditiva", "intelectual", "multipla"],
    incompativelCom: ["ombro", "coluna", "cardiaca", "respiratoria"],
    exigeVisao: false,
    exigeAudicao: false,
    passos: ["Sente-se com apoio", "Escolha música ou conte o ritmo", "Mova braços e tronco sem dor"],
    dicaAdaptacao: ["Pode ser feita sem música, usando contagem, vibração ou instruções visuais."]
  },
  {
    nome: "Fortalecimento de pernas com cadeira",
    descricoes: "Exercício progressivo usando uma cadeira firme para apoio e segurança.",
    categoria: "forca",
    nivel: "intermediario",
    impacto: "baixo",
    posicao: "em_pe",
    complexidade: "media",
    duracaoMin: 8,
    objetivos: ["ganhar_forca", "equilibrio"],
    adaptadoPara: ["visual", "auditiva", "intelectual"],
    incompativelCom: ["joelho", "coluna", "equilibrio_reduzido", "limitacao_membros_inferiores"],
    exigeVisao: true,
    exigeAudicao: false,
    passos: ["Fique atrás de uma cadeira firme", "Flexione levemente os joelhos", "Retorne sem prender a respiração"],
    dicaAdaptacao: ["Faça somente com supervisão quando houver alteração de equilíbrio ou visão."]
  },
  {
    nome: "Relaxamento guiado",
    descricoes: "Pausa de relaxamento com movimentos mínimos e foco na percepção corporal.",
    categoria: "descanso",
    nivel: "iniciante",
    impacto: "baixo",
    posicao: "sentado",
    complexidade: "baixa",
    duracaoMin: 5,
    objetivos: ["saude_geral", "reduzir_sedentarismo"],
    adaptadoPara: ["fisica", "visual", "auditiva", "intelectual", "multipla"],
    incompativelCom: [],
    exigeVisao: false,
    exigeAudicao: false,
    passos: ["Encontre uma posição confortável", "Relaxe os ombros", "Faça respirações lentas"],
    dicaAdaptacao: ["Use texto, áudio, vibração ou acompanhamento humano conforme sua acessibilidade."]
  }
];

export const CATALOGO_EXERCICIOS = exerciciosBase;

export function exercicioCompativel(exercicio, condicoes = {}) {
  const deficiencias = condicoes.deficiencias || [];
  const restricoes = condicoes.restricoes || [];
  if ((exercicio.incompativelCom || []).some((item) => restricoes.includes(item))) return false;
  if (exercicio.exigeVisao && deficiencias.includes("visual")) return false;
  if (exercicio.exigeAudicao && deficiencias.includes("auditiva")) return false;
  return true;
}

export function justificativaExercicio(exercicio, condicoes = {}) {
  const deficiencias = condicoes.deficiencias || [];
  const adaptacoes = deficiencias.filter((item) => (exercicio.adaptadoPara || []).includes(item));
  if (adaptacoes.length) return "Compatível com seu perfil e com adaptação de acessibilidade disponível.";
  return "Não foram identificadas contraindicações informadas para este exercício.";
}
