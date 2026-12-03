import { useEffect, useState } from "react";
import { ActivityIndicator, Alert, View } from "react-native";
import { Text } from "@/components/AppText";
import { router } from "expo-router";
import { api } from "@/services/api";
import { AuthLayout, Button, Choice, Field, Stepper } from "@/components/Ui";
import { COLORS } from "@/constants/config";
import { useSession } from "@/context/SessionContext";
import type { OpcoesCadastro } from "@/types/kinetic";

const ROTULOS: Record<string, string> = {
  fisica: "Deficiência física", visual: "Deficiência visual", auditiva: "Deficiência auditiva", intelectual: "Deficiência intelectual", multipla: "Deficiência múltipla", outra: "Outra condição especial",
  joelho: "Problema no joelho", coluna: "Problema na coluna", ombro: "Problema no ombro", cardiaca: "Condição cardíaca", respiratoria: "Condição respiratória", pressao_alta: "Pressão alta", diabetes: "Diabetes", gestacao: "Gestação", osteoporose: "Osteoporose", equilibrio_reduzido: "Equilíbrio reduzido", limitacao_membros_inferiores: "Limitação nos membros inferiores", limitacao_membros_superiores: "Limitação nos membros superiores",
  sentado: "Preferencialmente sentado", em_pe: "Preferencialmente em pé", variada: "Variados"
};
const DIAS_ROTULOS: Record<number, string> = { 0: "Dom", 1: "Seg", 2: "Ter", 3: "Qua", 4: "Qui", 5: "Sex", 6: "Sáb" };
const DALTONISMO_ROTULOS: Record<string, string> = { Protanopia: "Protanopia", Deuteranopia: "Deuteranopia", Tritanopia: "Tritanopia", Acromatopsia: "Acromatopsia" };
const rotulo = (valor: string) => ROTULOS[valor] || valor.replace(/_/g, " ").replace(/^./, (letra) => letra.toUpperCase());
const pergunta = { fontWeight: "800" as const, fontSize: 15, color: COLORS.ink };

export default function Onboarding() {
  const { user, refresh, logout } = useSession();
  const [opcoes, setOpcoes] = useState<OpcoesCadastro | null>(null);
  const [etapa, setEtapa] = useState<2 | 3 | 4>(2);
  const [resposta, setResposta] = useState<"sim" | "nao" | "nao_informar" | null>(null);
  const [marcadas, setMarcadas] = useState<string[]>([]);
  const [daltonismo, setDaltonismo] = useState<string | null>(null);
  const [fisica, setFisica] = useState<string | null>(null);
  const [outraCondicao, setOutraCondicao] = useState("");
  const [restricoes, setRestricoes] = useState<string[]>([]);
  const [objetivo, setObjetivo] = useState("");
  const [nivel, setNivel] = useState("");
  const [frequencia, setFrequencia] = useState("");
  const [minutosSemanais, setMinutosSemanais] = useState("");
  const [diasDisponiveis, setDiasDisponiveis] = useState<number[]>([]);
  const [duracao, setDuracao] = useState("");
  const [posicao, setPosicao] = useState("");
  const [busy, setBusy] = useState(false);

  useEffect(() => {
    api<OpcoesCadastro>("GET", "/opcoes").then((dados) => {
      setOpcoes(dados);
      setDiasDisponiveis(dados.diasDisponiveis.slice(1, 6));
      setDuracao(String(dados.duracoesPreferidas.includes(20) ? 20 : dados.duracoesPreferidas[0]));
      setPosicao(dados.posicoesPreferidas.includes("variada") ? "variada" : dados.posicoesPreferidas[0]);
    }).catch(() => Alert.alert("Não foi possível carregar as opções", "Tente novamente antes de finalizar o cadastro."));
  }, []);

  const sim = resposta === "sim";
  const temDalt = sim && marcadas.includes("visual");
  const temFis = sim && marcadas.includes("fisica");
  const precisaDetalhes = temDalt || temFis || marcadas.includes("outra");
  const carregandoOpcoes = !opcoes;

  function alternar(id: string) { setMarcadas((c) => (c.includes(id) ? c.filter((i) => i !== id) : [...c, id])); }
  function alternarRestricao(id: string) { setRestricoes((c) => (c.includes(id) ? c.filter((i) => i !== id) : [...c, id])); }
  function alternarDia(dia: number) { setDiasDisponiveis((c) => (c.includes(dia) ? c.filter((d) => d !== dia) : [...c, dia])); }

  async function finalizar() {
    if (!opcoes) return Alert.alert("Aguarde", "As opções do cadastro ainda estão carregando.");
    if (!objetivo || !nivel || !frequencia || !minutosSemanais || !diasDisponiveis.length || !duracao || !posicao) return Alert.alert("Complete seu perfil", "Responda às perguntas sobre seus objetivos e disponibilidade para criarmos uma rotina adequada.");
    const deficiencias: string[] = [];
    const notas: string[] = [];
    if (sim) {
      if (marcadas.includes("visual")) { deficiencias.push("visual"); notas.push(`Condição visual${daltonismo ? `: ${daltonismo}` : ""}`); }
      for (const def of opcoes.deficiencias.filter((item) => !["visual"].includes(item))) if (marcadas.includes(def)) deficiencias.push(def);
      if (temFis && fisica) notas.push(`Deficiência física: ${fisica}`);
      if (marcadas.includes("outra")) notas.push(`Outra condição especial: ${outraCondicao.trim()}`);
    }
    try {
      setBusy(true);
      await api("PUT", "/perfil/condicoes", { deficiencias, restricoes, observacoes: notas.join("; ") });
      await api("PATCH", "/perfil", { perfil: { objetivo, nivel, frequenciaSemanal: Number(frequencia), minutosSemanais: Number(minutosSemanais), diasDisponiveis, duracaoPreferidaMin: Number(duracao), preferenciaPosicao: posicao } });
      await refresh();
      router.replace("/home");
    } catch (e) { Alert.alert("Não foi possível salvar", e instanceof Error ? e.message : "Confira os dados e tente novamente."); }
    finally { setBusy(false); }
  }

  function continuar() {
    if (!opcoes) return Alert.alert("Aguarde", "Carregando as opções do cadastro.");
    if (etapa === 2) {
      if (!resposta) return Alert.alert("Escolha uma opção", "Informe se você tem alguma deficiência ou condição especial.");
      if (sim && !marcadas.length) return Alert.alert("Escolha uma opção", "Marque o que se aplica a você. Se não tiver nenhuma, escolha Não.");
      return precisaDetalhes ? setEtapa(3) : setEtapa(4);
    }
    if (etapa === 3) {
      if (temDalt && !daltonismo) return Alert.alert("Escolha uma opção", "Selecione o tipo de condição visual.");
      if (temFis && !fisica) return Alert.alert("Escolha uma opção", "Selecione o tipo de deficiência física.");
      if (marcadas.includes("outra") && !outraCondicao.trim()) return Alert.alert("Explique sua condição", "Descreva brevemente a outra condição especial para que possamos adaptar os exercícios.");
      return setEtapa(4);
    }
    return finalizar();
  }

  async function voltar() { if (etapa === 3) return setEtapa(2); if (etapa === 4) return setEtapa(precisaDetalhes ? 3 : 2); await logout(); router.replace("/"); }
  const titulo = etapa === 2 ? "No seu ritmo\nsempre!" : etapa === 3 ? "Do seu\njeito" : "Vamos criar\nseu plano!";
  const rotuloBotao = busy ? "Salvando..." : etapa < 4 ? "Continuar" : "Finalizar perfil";

  return <AuthLayout title={titulo} onBack={voltar} showMark={etapa !== 3} footer={<Button title={rotuloBotao} onPress={continuar} disabled={busy || carregandoOpcoes} />}>
    <Stepper label={etapa === 2 ? "Condições" : etapa === 3 ? "Detalhes" : "Seu plano"} atual={etapa} total={4} />
    {carregandoOpcoes ? <View style={{ alignItems: "center", gap: 10, paddingVertical: 30 }}><ActivityIndicator color={COLORS.ink} /><Text>Carregando opções do cadastro...</Text></View> : etapa === 2 ? <>
      <Text style={pergunta}>Você tem alguma deficiência ou condição especial?</Text><Choice title="Sim" selected={resposta === "sim"} onPress={() => setResposta("sim")} /><Choice title="Não" selected={resposta === "nao"} onPress={() => setResposta("nao")} /><Choice title="Prefiro não informar" selected={resposta === "nao_informar"} onPress={() => setResposta("nao_informar")} />
      {sim ? <><Text style={[pergunta, { marginTop: 6 }]}>O que se aplica a você? Você pode escolher mais de uma opção.</Text>{opcoes.condicoesEspeciais.map((id) => <Choice key={id} kind="checkbox" title={rotulo(id)} selected={marcadas.includes(id)} onPress={() => alternar(id)} />)}</> : null}
    </> : etapa === 3 ? <>
      {temDalt ? <><Text style={pergunta}>Qual é o tipo da sua condição visual?</Text>{opcoes.tiposDaltonismo.map((o) => <Choice key={o} title={DALTONISMO_ROTULOS[o] || o} selected={daltonismo === o} onPress={() => setDaltonismo(o)} />)}</> : null}
      {temFis ? <><Text style={[pergunta, temDalt ? { marginTop: 10 } : null]}>Qual é o tipo da sua deficiência física?</Text>{opcoes.tiposDeficienciaFisica.map((o) => <Choice key={o} title={o} selected={fisica === o} onPress={() => setFisica(o)} />)}</> : null}
      {marcadas.includes("outra") ? <Field label="Descreva a outra condição especial" value={outraCondicao} onChangeText={setOutraCondicao} placeholder="Ex.: sensibilidade, lesão ou outra necessidade" multiline maxLength={500} style={{ minHeight: 90, textAlignVertical: "top" }} /> : null}
      <Text style={[pergunta, { marginTop: 8 }]}>Existe alguma restrição de saúde ou movimento? Você pode escolher mais de uma opção.</Text>{opcoes.restricoes.map((id) => <Choice key={id} kind="checkbox" title={rotulo(id)} selected={restricoes.includes(id)} onPress={() => alternarRestricao(id)} />)}
    </> : <>
      <Text style={pergunta}>Qual é o seu principal objetivo?</Text>{opcoes.objetivos.map(([id, label]) => <Choice key={id} title={label} selected={objetivo === id} onPress={() => setObjetivo(id)} />)}
      <Text style={[pergunta, { marginTop: 8 }]}>Qual é o seu nível atual?</Text>{opcoes.niveis.map(([id, label]) => <Choice key={id} title={label} selected={nivel === id} onPress={() => setNivel(id)} />)}
      <Text style={[pergunta, { marginTop: 8 }]}>Quanto exercício físico você faz por semana?</Text>{opcoes.frequenciasSemanais.map((valor) => <Choice key={valor} title={valor === 0 ? "Ainda não faço exercícios" : valor === 7 ? "Todos os dias" : `${valor} ${valor === 1 ? "dia" : "dias"} por semana`} selected={frequencia === String(valor)} onPress={() => setFrequencia(String(valor))} />)}
      <Text style={[pergunta, { marginTop: 8 }]}>Quantos minutos, aproximadamente?</Text>{opcoes.minutosSemanais.map((valor) => <Choice key={valor} title={valor === 0 ? "Ainda não faço" : valor === 30 ? "Até 30 minutos" : valor === 90 ? "De 30 a 90 minutos" : valor === 150 ? "De 90 a 150 minutos" : "Mais de 150 minutos"} selected={minutosSemanais === String(valor)} onPress={() => setMinutosSemanais(String(valor))} />)}
      <Text style={[pergunta, { marginTop: 8 }]}>Em quais dias você pode se exercitar? Você pode escolher mais de um.</Text><View style={{ gap: 8 }}>{opcoes.diasDisponiveis.map((dia) => <Choice key={dia} title={DIAS_ROTULOS[dia] || String(dia)} kind="checkbox" selected={diasDisponiveis.includes(dia)} onPress={() => alternarDia(dia)} />)}</View>
      <Text style={[pergunta, { marginTop: 8 }]}>Quanto tempo você prefere por sessão?</Text>{opcoes.duracoesPreferidas.map((valor) => <Choice key={valor} title={valor >= 45 ? `${valor} minutos ou mais` : `${valor} minutos`} selected={duracao === String(valor)} onPress={() => setDuracao(String(valor))} />)}
      <Text style={[pergunta, { marginTop: 8 }]}>Você prefere exercícios sentado, em pé ou variados?</Text>{opcoes.posicoesPreferidas.map((valor) => <Choice key={valor} title={rotulo(valor)} selected={posicao === valor} onPress={() => setPosicao(valor)} />)}
    </>}
  </AuthLayout>;
}
