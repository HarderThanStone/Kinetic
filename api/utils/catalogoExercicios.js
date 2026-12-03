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

const TODAS = ["fisica", "visual", "auditiva", "intelectual", "multipla"];
const SEM_FISICA = ["visual", "auditiva", "intelectual"];
const ex = (nome, descricoes, categoria, nivel, impacto, posicao, complexidade, duracaoMin, objetivos, adaptadoPara, incompativelCom, exigeVisao, passos, dicaAdaptacao) => ({
  nome, descricoes, categoria, nivel, impacto, posicao, complexidade, duracaoMin, objetivos, adaptadoPara, incompativelCom, exigeVisao, exigeAudicao: false, passos, dicaAdaptacao
});

const exerciciosExtras = [
  ex("Pausa ativa de 3 minutos", "Sequência curta para interromper o tempo sentado: ombros, pescoço, punhos e tornozelos.", "descanso", "iniciante", "baixo", "sentado", "baixa", 3,
    ["reduzir_sedentarismo", "saude_geral"], TODAS, [], false,
    ["Sente-se com os pés apoiados", "Gire os ombros e alongue o pescoço com suavidade", "Movimente punhos e tornozelos por 30 segundos cada"],
    ["Faça no seu ritmo e pare se sentir dor ou desconforto.", "Pode ser seguida por texto, vibração ou acompanhamento de outra pessoa."]),
  ex("Alongamento de pescoço e ombros", "Alongamento suave para aliviar a tensão acumulada ao usar celular ou computador.", "alongamento", "iniciante", "baixo", "sentado", "baixa", 4,
    ["reduzir_sedentarismo", "flexibilidade", "saude_geral"], TODAS, [], false,
    ["Mantenha a coluna ereta", "Incline a cabeça para um lado sem forçar", "Alterne os lados e respire devagar"],
    ["Não faça movimentos bruscos e evite girar o pescoço em círculo completo."]),
  ex("Mobilidade de punhos e dedos", "Movimentos circulares e de abrir e fechar as mãos para quem usa muito o teclado ou o celular.", "mobilidade", "iniciante", "baixo", "sentado", "baixa", 3,
    ["reduzir_sedentarismo", "flexibilidade"], TODAS, [], false,
    ["Apoie os antebraços", "Gire os punhos devagar nos dois sentidos", "Abra e feche os dedos 10 vezes"],
    ["Use amplitude pequena se houver rigidez, dor ou formigamento."]),
  ex("Equilíbrio sentado com alcance", "Treino de controle do tronco: alcançar objetos à frente e aos lados com apoio dos pés.", "equilibrio", "iniciante", "baixo", "sentado", "media", 5,
    ["saude_geral", "equilibrio", "reduzir_sedentarismo"], TODAS, ["coluna"], false,
    ["Sente-se na ponta da cadeira com os pés firmes", "Estenda um braço à frente sem perder o apoio", "Volte ao centro e alterne os lados"],
    ["Faça perto de uma parede ou mesa firme e peça apoio se necessário."]),
  ex("Boxe sentado leve", "Socos lentos no ar, sentado, para elevar a frequência cardíaca de forma suave.", "aerobico", "iniciante", "baixo", "sentado", "media", 6,
    ["resistencia", "perder_peso", "reduzir_sedentarismo"], TODAS, ["ombro", "cardiaca"], false,
    ["Sente-se com a coluna ereta", "Estenda os braços alternadamente em ritmo lento", "Respire normalmente durante todo o movimento"],
    ["Reduza a amplitude se sentir desconforto nos ombros."]),
  ex("Elevação de braços com garrafa", "Fortalecimento leve dos ombros usando uma garrafa pequena como peso.", "forca", "iniciante", "baixo", "sentado", "baixa", 5,
    ["ganhar_forca", "saude_geral"], TODAS, ["ombro", "pressao_alta", "cardiaca"], false,
    ["Segure a garrafa com firmeza", "Eleve os braços até a altura dos ombros", "Desça devagar e repita 8 vezes"],
    ["Comece sem peso e aumente só se estiver confortável."]),
  ex("Fortalecimento de abdômen sentado", "Contração suave do abdômen com respiração, sem flexionar a coluna.", "forca", "iniciante", "baixo", "sentado", "baixa", 4,
    ["ganhar_forca", "saude_geral"], TODAS, ["coluna", "gestacao"], false,
    ["Sente-se com a coluna alongada", "Contraia o abdômen ao expirar", "Solte devagar ao inspirar"],
    ["Evite prender a respiração."]),
  ex("Mobilidade de ombros com bastão", "Movimentos controlados de elevar e abrir os braços segurando um cabo de vassoura.", "mobilidade", "intermediario", "baixo", "em_pe", "media", 6,
    ["flexibilidade", "saude_geral"], SEM_FISICA, ["ombro", "equilibrio_reduzido"], true,
    ["Segure o bastão com as mãos afastadas", "Eleve devagar acima da cabeça", "Desça controlando o movimento"],
    ["Pode ser feita sentado quando houver apoio e orientação profissional."]),
  ex("Transferência de peso em pé", "Troca lenta do peso entre as pernas, ao lado de uma mesa ou barra de apoio.", "equilibrio", "iniciante", "baixo", "em_pe", "media", 5,
    ["equilibrio", "saude_geral"], SEM_FISICA, ["equilibrio_reduzido", "joelho", "osteoporose"], true,
    ["Fique em pé segurando um apoio firme", "Passe o peso para uma perna", "Volte ao centro e alterne"],
    ["Faça somente com apoio firme e, se possível, com outra pessoa por perto."]),
  ex("Marcha estacionária com apoio", "Elevar os joelhos alternadamente, em pé, sem sair do lugar e segurando um apoio.", "aerobico", "iniciante", "baixo", "em_pe", "baixa", 6,
    ["reduzir_sedentarismo", "resistencia", "perder_peso"], SEM_FISICA, ["joelho", "equilibrio_reduzido", "cardiaca"], false,
    ["Segure uma bancada firme", "Eleve um joelho de cada vez em ritmo confortável", "Mantenha a respiração tranquila"],
    ["Diminua a altura do joelho se sentir desconforto."]),
  ex("Caminhada em ritmo moderado", "Caminhada contínua em ritmo que permita conversar, em local plano e seguro.", "aerobico", "intermediario", "medio", "em_pe", "baixa", 20,
    ["perder_peso", "resistencia", "saude_geral"], SEM_FISICA, ["joelho", "cardiaca", "respiratoria", "osteoporose", "equilibrio_reduzido"], true,
    ["Escolha um trajeto plano e seguro", "Comece devagar por 3 minutos", "Mantenha um ritmo em que consiga conversar"],
    ["Pessoas com baixa visão devem caminhar acompanhadas ou em trajeto conhecido."]),
  ex("Agachamento na cadeira", "Sentar e levantar de uma cadeira firme, de forma controlada.", "forca", "intermediario", "medio", "em_pe", "media", 8,
    ["ganhar_forca", "resistencia"], SEM_FISICA, ["joelho", "coluna", "equilibrio_reduzido", "osteoporose", "pressao_alta"], true,
    ["Posicione a cadeira encostada na parede", "Sente devagar e levante sem usar impulso", "Faça 8 repetições"],
    ["Use os braços como apoio no início."]),
  ex("Circuito sentado de baixo impacto", "Combinação de marcha, braços e tronco sentado, alternando 40 segundos de movimento e 20 de descanso.", "aerobico", "intermediario", "baixo", "sentado", "media", 12,
    ["resistencia", "perder_peso", "ganhar_forca"], TODAS, ["cardiaca", "respiratoria", "ombro"], false,
    ["Faça 40 segundos de marcha sentada", "Passe para movimentos de braços", "Descanse 20 segundos entre os blocos"],
    ["Ajuste o tempo de descanso conforme sua necessidade."]),
  ex("Alongamento de costas deitado", "Alongamento suave da região lombar e do quadril, deitado em superfície firme.", "alongamento", "iniciante", "baixo", "deitado", "baixa", 5,
    ["flexibilidade", "saude_geral"], SEM_FISICA, ["coluna", "gestacao", "osteoporose"], false,
    ["Deite-se de costas", "Leve um joelho em direção ao peito com suavidade", "Respire e alterne as pernas"],
    ["Interrompa se houver dor nas costas ou formigamento."]),
];

export const CATALOGO_EXERCICIOS = [...exerciciosBase, ...exerciciosExtras];

export function exercicioCompativel(exercicio, condicoes = {}) {
  const deficiencias = condicoes.deficiencias || [];
  const restricoes = condicoes.restricoes || [];
  if ((exercicio.incompativelCom || []).some((item) => restricoes.includes(item))) return false;
  if (exercicio.exigeVisao && deficiencias.includes("visual")) return false;
  if (exercicio.exigeAudicao && deficiencias.includes("auditiva")) return false;
  // Deficiência física/múltipla: só exercícios marcados como adaptados para elas.
  for (const d of ["fisica", "multipla"]) {
    if (deficiencias.includes(d) && !(exercicio.adaptadoPara || []).includes(d)) return false;
  }
  // Deficiência intelectual: evita instruções de alta complexidade.
  if (deficiencias.includes("intelectual") && exercicio.complexidade === "alta") return false;
  return true;
}

export function justificativaExercicio(exercicio, condicoes = {}) {
  const deficiencias = condicoes.deficiencias || [];
  const adaptacoes = deficiencias.filter((item) => (exercicio.adaptadoPara || []).includes(item));
  if (adaptacoes.length) return "Compatível com seu perfil e com adaptação de acessibilidade disponível.";
  return "Não foram identificadas contraindicações informadas para este exercício.";
}
