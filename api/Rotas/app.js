import express from "express";
import Atividade from "../models/Atividade.js";
import Rotina from "../models/Rotina.js";
import Meta from "../models/Metas.js";
import UsoTela from "../models/UsoTela.js";
import Lembrete from "../models/Lembrete.js";
import Exercicios from "../models/Exercicios.js";
import Usuario from "../usuarios.js";
import { tratarErro } from "../utils/erros.js";
import { diaLocal, inicioDoDia, fimDoDia, inicioDaSemana, somarDias, listarDias, diaDaSemana } from "../utils/datas.js";
import { TIPO_ATIVIDADE, INTENSIDADE, TIPOS_META, PERIODOS_META, TIPOS_LEMBRETE, OBJETIVOS, NIVEIS, DEFICIENCIAS, RESTRICOES, CATEGORIAS_EXERCICIOS } from "../constantes.js";
import { CATALOGO_EXERCICIOS, exercicioCompativel, justificativaExercicio } from "../utils/catalogoExercicios.js";

const router = express.Router();

function numero(valor, padrao = 0) {
  const n = Number(valor);
  return Number.isFinite(n) ? n : padrao;
}

function listaInteiros(valor = []) {
  return Array.isArray(valor) ? [...new Set(valor.map(Number).filter((n) => Number.isInteger(n) && n >= 0 && n <= 6))] : [];
}

function diasHistorico(periodo, deslocamento = 0) {
  const hoje = new Date();
  if (periodo === "semanal") {
    const inicio = somarDias(inicioDaSemana(hoje), -7 * deslocamento);
    return listarDias(inicio, deslocamento ? somarDias(inicio, 6) : hoje);
  }
  if (periodo === "mensal") {
    const fim = somarDias(inicioDoDia(hoje), -30 * deslocamento);
    return listarDias(somarDias(fim, -29), fim);
  }
  const dia = somarDias(inicioDoDia(hoje), -deslocamento);
  return listarDias(dia, dia);
}

function proximasPausasDaRotina(rotina) {
  const padrao = [{ titulo: "Pausa de movimento", horario: "10:30" }, { titulo: "Pausa de respiração", horario: "15:00" }];
  const pausas = (rotina?.itens || [])
    .filter((item) => item.nome?.startsWith("Pausa") && item.nome.includes(" - "))
    .map((item) => ({ titulo: item.nome.split(" - ")[0], horario: item.nome.split(" - ")[1] }))
    .filter((item) => /^([01]\d|2[0-3]):[0-5]\d$/.test(item.horario))
    .sort((a, b) => a.horario.localeCompare(b.horario));
  if (!pausas.length) return { lista: padrao, total: 4 };
  const agora = new Date(Date.now() - 3 * 60 * 60 * 1000).toISOString().slice(11, 16);
  const seguintes = [...pausas.filter((p) => p.horario > agora), ...pausas.filter((p) => p.horario <= agora)];
  return { lista: seguintes.slice(0, 2), total: pausas.length };
}

async function validarItensRotina(usuarioId, itens) {
  const usuario = await Usuario.findById(usuarioId).select("condicoes").lean();
  const condicoes = {
    deficiencias: usuario?.condicoes?.deficiencias || [],
    restricoes: usuario?.condicoes?.restricoes || []
  };
  const ids = itens.map((item) => item.exercicios).filter(Boolean);
  const cadastrados = ids.length ? await Exercicios.find({ _id: { $in: ids } }).lean() : [];
  const porId = new Map(cadastrados.map((item) => [String(item._id), item]));
  const porNome = new Map([...CATALOGO_EXERCICIOS, ...cadastrados].map((item) => [item.nome, item]));
  const incompatveis = itens
    .filter((item) => !item.nome?.startsWith("Pausa"))
    .map((item) => porId.get(String(item.exercicios)) || porNome.get(item.nome) || (item.nome === "Caminhada" ? porNome.get("Caminhada leve") : null))
    .filter((item) => item && !exercicioCompativel(item, condicoes));
  return incompatveis.length ? "A rotina contém exercício incompatível com as condições informadas no seu perfil." : null;
}

function diferencaDias(a, b) {
  return Math.round((Date.parse(`${a}T00:00:00Z`) - Date.parse(`${b}T00:00:00Z`)) / 86400000);
}

function inatividadeDoUsuario(atividades, hoje) {
  const ultima = atividades.reduce((maior, item) => (!maior || item.data > maior ? item.data : maior), null);
  if (!ultima) return { diasSemAtividade: null, ultimaAtividade: null, nivel: "atencao", mensagem: "Você ainda não registrou atividades. Comece com uma pausa ativa de poucos minutos." };
  const dias = Math.max(0, diferencaDias(hoje, diaLocal(ultima)));
  const nivel = dias >= 3 ? "alerta" : dias === 2 ? "atencao" : "ok";
  const mensagem = dias === 0 ? "Você já se movimentou hoje. Continue assim!" : dias === 1 ? "Você não registrou atividade hoje ainda." : `Você está há ${dias} dias sem registrar atividade. Que tal uma pausa ativa de 3 minutos?`;
  return { diasSemAtividade: dias, ultimaAtividade: ultima, nivel, mensagem };
}

function inatividadeDoPeriodo(porDia) {
  let atual = 0;
  let maior = 0;
  for (const item of porDia) {
    atual = item.minutos === 0 ? atual + 1 : 0;
    maior = Math.max(maior, atual);
  }
  return { diasInativos: porDia.filter((item) => item.minutos === 0).length, maiorInatividadeDias: maior };
}

function metaMinutos(metas) {
  const meta = metas.find((item) => item.tipo === "minutos_atividade" && item.periodo === "diario");
  return meta?.valorAlvo || 30;
}

function conquistas(minutos, diasAtivos, atividades) {
  const resultado = [];
  if (minutos >= 1) resultado.push({ id: "primeiro-movimento", titulo: "Primeiro movimento", descricao: "Você registrou uma atividade." });
  if (minutos >= 30) resultado.push({ id: "trinta-minutos", titulo: "Ritmo ativo", descricao: "Você alcançou 30 minutos em movimento." });
  if (diasAtivos >= 3) resultado.push({ id: "tres-dias", titulo: "Constância", descricao: "Você se movimentou em três dias diferentes." });
  if (atividades >= 10) resultado.push({ id: "dez-atividades", titulo: "Em movimento", descricao: "Você já registrou dez atividades." });
  return resultado;
}

router.get("/atividades", async (req, res) => {
  try {
    const limite = Math.min(100, Math.max(1, Number(req.query.limite) || 30));
    const itens = await Atividade.find({ usuario: req.usuario.sub }).sort({ data: -1 }).limit(limite);
    return res.json(itens);
  } catch (err) {
    return tratarErro(res, err, "Não foi possível carregar as atividades.");
  }
});

router.post("/atividades", async (req, res) => {
  try {
    const { tipo, titulo, duracaoMin, intensidade = "moderada", distanciaEmKm, calorias, data, observacoes, rotina } = req.body || {};
    if (!TIPO_ATIVIDADE.includes(tipo) || !INTENSIDADE.includes(intensidade)) return res.status(400).json({ erro: "Escolha uma atividade e uma intensidade válidas." });
    const duracao = numero(duracaoMin);
    if (!Number.isInteger(duracao) || duracao < 1 || duracao > 1440) return res.status(400).json({ erro: "A duração deve estar entre 1 e 1440 minutos." });
    const item = await Atividade.create({ usuario: req.usuario.sub, tipo, titulo, duracaoMin: duracao, intensidade, distanciaEmKm: distanciaEmKm === undefined ? undefined : numero(distanciaEmKm), calorias: calorias === undefined ? undefined : numero(calorias), data: data || new Date(), observacoes, rotina });
    return res.status(201).json(item);
  } catch (err) {
    return tratarErro(res, err, "Não foi possível registrar a atividade.");
  }
});

router.get("/metas", async (req, res) => {
  try {
    return res.json(await Meta.find({ usuario: req.usuario.sub }).sort({ ativa: -1, createdAt: -1 }));
  } catch (err) {
    return tratarErro(res, err, "Não foi possível carregar as metas.");
  }
});

router.post("/metas", async (req, res) => {
  try {
    const { titulo, tipo = "minutos_atividade", periodo = "diario", valorAlvo, prazo } = req.body || {};
    const valor = numero(valorAlvo);
    if (!titulo?.trim() || !TIPOS_META.includes(tipo) || !PERIODOS_META.includes(periodo) || !Number.isInteger(valor) || valor < 1) return res.status(400).json({ erro: "Informe título, tipo, período e um valor-alvo válido." });
    const item = await Meta.create({ usuario: req.usuario.sub, titulo: titulo.trim(), tipo, periodo, valorAlvo: valor, prazo: prazo || undefined });
    return res.status(201).json(item);
  } catch (err) {
    return tratarErro(res, err, "Não foi possível criar a meta.");
  }
});

router.patch("/metas/:id", async (req, res) => {
  try {
    const permitidos = ["titulo", "tipo", "periodo", "valorAlvo", "prazo", "ativa"];
    const dados = Object.fromEntries(Object.entries(req.body || {}).filter(([chave]) => permitidos.includes(chave)));
    if (dados.valorAlvo !== undefined) dados.valorAlvo = numero(dados.valorAlvo);
    const item = await Meta.findOneAndUpdate({ _id: req.params.id, usuario: req.usuario.sub }, dados, { new: true, runValidators: true });
    if (!item) return res.status(404).json({ erro: "Meta não encontrada." });
    return res.json(item);
  } catch (err) {
    return tratarErro(res, err, "Não foi possível atualizar a meta.");
  }
});

router.delete("/metas/:id", async (req, res) => {
  try {
    const item = await Meta.findOneAndDelete({ _id: req.params.id, usuario: req.usuario.sub });
    if (!item) return res.status(404).json({ erro: "Meta não encontrada." });
    return res.json({ mensagem: "Meta excluída." });
  } catch (err) {
    return tratarErro(res, err, "Não foi possível excluir a meta.");
  }
});

router.get("/rotinas", async (req, res) => {
  try {
    return res.json(await Rotina.find({ usuario: req.usuario.sub }).sort({ ativa: -1, createdAt: -1 }));
  } catch (err) {
    return tratarErro(res, err, "Não foi possível carregar as rotinas.");
  }
});

router.post("/rotinas", async (req, res) => {
  try {
    const { nome, dias = [], horario, itens = [] } = req.body || {};
    if (!nome?.trim() || !itens.length) return res.status(400).json({ erro: "Informe um nome e pelo menos uma atividade para a rotina." });
    const erroCompatibilidade = await validarItensRotina(req.usuario.sub, itens);
    if (erroCompatibilidade) return res.status(400).json({ erro: erroCompatibilidade });
    const rotina = await Rotina.create({ usuario: req.usuario.sub, nome: nome.trim(), dias: listaInteiros(dias), horario, itens });
    return res.status(201).json(rotina);
  } catch (err) {
    return tratarErro(res, err, "Não foi possível criar a rotina.");
  }
});

router.patch("/rotinas/:id", async (req, res) => {
  try {
    const dados = { ...req.body };
    if (dados.dias !== undefined) dados.dias = listaInteiros(dados.dias);
    if (dados.itens !== undefined) {
      if (!Array.isArray(dados.itens) || !dados.itens.length) return res.status(400).json({ erro: "A rotina precisa ter pelo menos um exercício ou pausa." });
      const erroCompatibilidade = await validarItensRotina(req.usuario.sub, dados.itens);
      if (erroCompatibilidade) return res.status(400).json({ erro: erroCompatibilidade });
    }
    const item = await Rotina.findOneAndUpdate({ _id: req.params.id, usuario: req.usuario.sub }, dados, { new: true, runValidators: true });
    if (!item) return res.status(404).json({ erro: "Rotina não encontrada." });
    return res.json(item);
  } catch (err) {
    return tratarErro(res, err, "Não foi possível atualizar a rotina.");
  }
});

router.delete("/rotinas/:id", async (req, res) => {
  try {
    const item = await Rotina.findOneAndDelete({ _id: req.params.id, usuario: req.usuario.sub });
    if (!item) return res.status(404).json({ erro: "Rotina não encontrada." });
    return res.json({ mensagem: "Rotina excluída." });
  } catch (err) {
    return tratarErro(res, err, "Não foi possível excluir a rotina.");
  }
});

router.get("/tempo-tela", async (req, res) => {
  try {
    const registros = await UsoTela.find({ usuario: req.usuario.sub }).sort({ dia: -1 }).limit(60);
    return res.json(registros);
  } catch (err) {
    return tratarErro(res, err, "Não foi possível carregar o tempo de tela.");
  }
});

router.post("/tempo-tela", async (req, res) => {
  try {
    const dia = req.body?.dia || diaLocal();
    const minutos = numero(req.body?.minutos, -1);
    const pausas = numero(req.body?.pausas, 0);
    if (!/^\d{4}-\d{2}-\d{2}$/.test(dia) || !Number.isInteger(minutos) || minutos < 0 || minutos > 1440) return res.status(400).json({ erro: "Informe um dia e minutos válidos." });
    const dados = { minutos, pausas };
    for (const campo of ["duracaoPausasMin", "sedentarioMin"]) {
      if (req.body?.[campo] === undefined || req.body[campo] === null || req.body[campo] === "") continue;
      const valor = numero(req.body[campo], -1);
      if (!Number.isInteger(valor) || valor < 0 || valor > 1440) return res.status(400).json({ erro: "Informe minutos válidos para pausas e tempo sedentário." });
      dados[campo] = valor;
    }
    const item = await UsoTela.findOneAndUpdate({ usuario: req.usuario.sub, dia }, dados, { upsert: true, new: true, runValidators: true, setDefaultsOnInsert: true });
    return res.json(item);
  } catch (err) {
    return tratarErro(res, err, "Não foi possível salvar o tempo de tela.");
  }
});

router.patch("/tempo-tela/pausa", async (req, res) => {
  try {
    const duracao = numero(req.body?.duracaoMin, 0);
    if (!Number.isInteger(duracao) || duracao < 0 || duracao > 120) return res.status(400).json({ erro: "Informe uma duração de pausa válida." });
    const dia = diaLocal();
    const item = await UsoTela.findOneAndUpdate({ usuario: req.usuario.sub, dia }, { $inc: { pausas: 1, duracaoPausasMin: duracao }, $setOnInsert: { minutos: 0 } }, { upsert: true, new: true, runValidators: true });
    return res.json(item);
  } catch (err) {
    return tratarErro(res, err, "Não foi possível registrar a pausa.");
  }
});

router.get("/notificacoes/lembretes", async (req, res) => {
  try {
    return res.json(await Lembrete.find({ usuario: req.usuario.sub }).sort({ ativo: -1, horario: 1 }));
  } catch (err) {
    return tratarErro(res, err, "Não foi possível carregar os lembretes.");
  }
});

router.post("/notificacoes/lembretes", async (req, res) => {
  try {
    const { titulo, tipo = "pausa", mensagem = "", horario, dias = [], ativo = true } = req.body || {};
    if (!titulo?.trim() || !TIPOS_LEMBRETE.includes(tipo) || !/^([01]\d|2[0-3]):[0-5]\d$/.test(horario || "")) return res.status(400).json({ erro: "Informe título, tipo e horário no formato HH:MM." });
    const item = await Lembrete.create({ usuario: req.usuario.sub, titulo: titulo.trim(), tipo, mensagem, horario, dias: listaInteiros(dias), ativo });
    return res.status(201).json(item);
  } catch (err) {
    return tratarErro(res, err, "Não foi possível criar o lembrete.");
  }
});

router.patch("/notificacoes/lembretes/:id", async (req, res) => {
  try {
    const item = await Lembrete.findOneAndUpdate({ _id: req.params.id, usuario: req.usuario.sub }, req.body || {}, { new: true, runValidators: true });
    if (!item) return res.status(404).json({ erro: "Lembrete não encontrado." });
    return res.json(item);
  } catch (err) {
    return tratarErro(res, err, "Não foi possível atualizar o lembrete.");
  }
});

router.delete("/notificacoes/lembretes/:id", async (req, res) => {
  try {
    const item = await Lembrete.findOneAndDelete({ _id: req.params.id, usuario: req.usuario.sub });
    if (!item) return res.status(404).json({ erro: "Lembrete não encontrado." });
    return res.json({ mensagem: "Lembrete excluído." });
  } catch (err) {
    return tratarErro(res, err, "Não foi possível excluir o lembrete.");
  }
});

router.get("/progresso/resumo", async (req, res) => {
  try {
    const hoje = diaLocal();
    const atividadesHoje = await Atividade.find({ usuario: req.usuario.sub, data: { $gte: inicioDoDia(), $lte: fimDoDia() } }).sort({ data: -1 });
    const [metas, tela, todasAtividades, rotinaAtiva] = await Promise.all([
      Meta.find({ usuario: req.usuario.sub, ativa: true }),
      UsoTela.findOne({ usuario: req.usuario.sub, dia: hoje }),
      Atividade.find({ usuario: req.usuario.sub }).select("data duracaoMin"),
      Rotina.findOne({ usuario: req.usuario.sub, ativa: true }).sort({ createdAt: -1 })
    ]);
    const pausasRotina = proximasPausasDaRotina(rotinaAtiva);
    const metaTela = metas.find((item) => item.tipo === "limite_tela" && item.periodo === "diario");
    const cfgUsuario = await Usuario.findById(req.usuario.sub).select("configuracoes").lean();
    const minutosHoje = atividadesHoje.reduce((total, item) => total + item.duracaoMin, 0);
    const dias = new Set(todasAtividades.map((item) => diaLocal(item.data)));
    let sequencia = 0;
    let cursor = new Date();
    while (dias.has(diaLocal(cursor))) {
      sequencia += 1;
      cursor = somarDias(cursor, -1);
    }
    const alvo = metaMinutos(metas);
    return res.json({ dia: hoje, minutosHoje, quantidadeHoje: atividadesHoje.length, metaMinutos: alvo, percentual: Math.min(100, Math.round((minutosHoje / alvo) * 100)), pausas: tela?.pausas || 0, duracaoPausasMin: tela?.duracaoPausasMin || 0, sedentarioMin: tela?.sedentarioMin ?? null, pausasMeta: pausasRotina.total, tempoTelaMin: tela?.minutos || 0, tempoTelaLimite: metaTela?.valorAlvo || cfgUsuario?.configuracoes?.limiteDeTelaDiario || 240, diasAtivos: dias.size, sequencia, conquistas: conquistas(minutosHoje, dias.size, todasAtividades.length), proximasPausas: pausasRotina.lista, inatividade: inatividadeDoUsuario(todasAtividades, hoje), atividades: atividadesHoje });
  } catch (err) {
    return tratarErro(res, err, "Não foi possível calcular o progresso.");
  }
});

router.get("/progresso/historico", async (req, res) => {
  try {
    const periodo = ["diario", "semanal", "mensal"].includes(req.query.periodo) ? req.query.periodo : "semanal";
    const deslocamento = Math.min(520, Math.max(0, parseInt(req.query.deslocamento, 10) || 0));
    const dias = diasHistorico(periodo, deslocamento);
    const inicio = inicioDoDia(dias[0]);
    const atividades = await Atividade.find({ usuario: req.usuario.sub, data: { $gte: inicio, $lte: fimDoDia(dias[dias.length - 1]) } }).sort({ data: 1 });
    const tela = await UsoTela.find({ usuario: req.usuario.sub, dia: { $gte: dias[0], $lte: dias[dias.length - 1] } }).sort({ dia: 1 });
    const porDia = dias.map((dia) => {
      const itens = atividades.filter((item) => diaLocal(item.data) === dia);
      const uso = tela.find((item) => item.dia === dia);
      return { dia, minutos: itens.reduce((total, item) => total + item.duracaoMin, 0), quantidade: itens.length, tempoTelaMin: uso?.minutos || 0, pausas: uso?.pausas || 0, duracaoPausasMin: uso?.duracaoPausasMin || 0, sedentarioMin: uso?.sedentarioMin ?? null };
    });
    return res.json({ periodo, dias: porDia, atividades, totalMinutos: porDia.reduce((total, item) => total + item.minutos, 0), totalTela: porDia.reduce((total, item) => total + item.tempoTelaMin, 0), totalPausas: porDia.reduce((total, item) => total + item.pausas, 0), totalDuracaoPausas: porDia.reduce((total, item) => total + item.duracaoPausasMin, 0), deslocamento, ...inatividadeDoPeriodo(porDia) });
  } catch (err) {
    return tratarErro(res, err, "Não foi possível carregar o histórico.");
  }
});

router.get("/exercicios", async (req, res) => {
  try {
    const usuario = await Usuario.findById(req.usuario.sub).select("perfil condicoes acessibilidade").lean();
    if (!usuario) return res.status(404).json({ erro: "Usuário não encontrado." });

    const nivel = NIVEIS.includes(usuario.perfil?.nivel) ? usuario.perfil.nivel : "iniciante";
    const categoria = CATEGORIAS_EXERCICIOS.includes(req.query.categoria) ? req.query.categoria : null;
    const condicoes = {
      deficiencias: usuario.condicoes?.deficiencias || [],
      restricoes: usuario.condicoes?.restricoes || []
    };
    const niveisPermitidos = nivel === "avancado" ? ["iniciante", "intermediario", "avancado"] : nivel === "intermediario" ? ["iniciante", "intermediario"] : ["iniciante"];
    const cadastrados = await Exercicios.find({ nivel: { $in: niveisPermitidos } }).lean();
    const porNome = new Map([...CATALOGO_EXERCICIOS, ...cadastrados].map((item) => [item.nome, item]));
    const itens = [...porNome.values()]
      .filter((item) => niveisPermitidos.includes(item.nivel))
      .filter((item) => !categoria || item.categoria === categoria)
      .filter((item) => exercicioCompativel(item, condicoes))
      .map((item) => ({ ...item, compatibilidade: justificativaExercicio(item, condicoes) }))
      .sort((a, b) => {
        const alvo = usuario.perfil?.objetivo || "reduzir_sedentarismo";
        const pontos = (item) => (item.objetivos || []).includes(alvo) ? 2 : (item.objetivos || []).includes("reduzir_sedentarismo") ? 1 : 0;
        return pontos(b) - pontos(a) || a.duracaoMin - b.duracaoMin;
      });

    return res.json({
      nivel,
      objetivo: usuario.perfil?.objetivo || "reduzir_sedentarismo",
      deficiencias: condicoes.deficiencias,
      restricoes: condicoes.restricoes,
      observacao: "A lista considera as condições informadas no seu perfil. Ela é educativa e não substitui avaliação de um profissional de saúde.",
      recomendacoes: itens.slice(0, 3),
      itens,
      total: itens.length
    });
  } catch (err) {
    return tratarErro(res, err, "Não foi possível carregar os exercícios compatíveis.");
  }
});

router.get("/recomendacoes", async (req, res) => {
  try {
    const usuario = await Usuario.findById(req.usuario.sub);
    const objetivo = usuario?.perfil?.objetivo;
    const nivel = usuario?.perfil?.nivel || "iniciante";
    const restricoes = usuario?.condicoes?.restricoes || [];
    const filtro = { nivel, incompativelCom: { $nin: restricoes } };
    let itens = await Exercicios.find(filtro).limit(12);
    if (!itens.length) {
      itens = [
        { nome: "Caminhada leve", descricoes: "Movimento simples para começar o dia.", categoria: "aerobico", nivel: "iniciante", impacto: "baixo", posicao: "em_pe", duracaoMin: 10, dicaAdaptacao: ["Faça no seu ritmo e pare se sentir dor."] },
        { nome: "Alongamento sentado", descricoes: "Alongamentos suaves para reduzir o tempo parado.", categoria: "alongamento", nivel: "iniciante", impacto: "baixo", posicao: "sentado", duracaoMin: 5, dicaAdaptacao: ["Mantenha os movimentos confortáveis."] },
        { nome: "Respiração consciente", descricoes: "Pausa curta para respirar e retomar a atenção.", categoria: "respiracao", nivel: "iniciante", impacto: "baixo", posicao: "sentado", duracaoMin: 3, dicaAdaptacao: ["Pode ser realizada em qualquer ambiente."] }
      ];
    }
    return res.json({ objetivo: objetivo || "reduzir_sedentarismo", nivel, observacao: "Estas sugestões são educativas e não substituem orientação profissional.", itens });
  } catch (err) {
    return tratarErro(res, err, "Não foi possível carregar as recomendações.");
  }
});

router.get("/opcoes", (req, res) => res.json({ objetivos: OBJETIVOS, niveis: NIVEIS, deficiencias: DEFICIENCIAS, restricoes: RESTRICOES, atividades: TIPO_ATIVIDADE, intensidades: INTENSIDADE }));

export default router;
