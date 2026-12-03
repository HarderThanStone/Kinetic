import { useEffect, useMemo, useState } from "react";
import { Alert, Pressable, ScrollView, TextInput, View } from "react-native";
import { Text } from "@/components/AppText";
import { Ionicons } from "@expo/vector-icons";
import { router } from "expo-router";
import { api } from "@/services/api";
import { Button, Card, Screen, type IconName } from "@/components/Ui";
import { COLORS } from "@/constants/config";
import { mesCurto } from "@/utils/format";
import type { Exercicio, Meta, RespostaExercicios, Rotina, RotinaItem } from "@/types/kinetic";

const DIAS: [number, string][] = [[1, "Seg"], [2, "Ter"], [3, "Qua"], [4, "Qui"], [5, "Sex"], [6, "Sáb"], [0, "Dom"]];
const HORARIOS_PADRAO = ["08:10", "10:30", "14:00", "16:30", "18:45"];
const HORARIO = /^([01]\d|2[0-3]):[0-5]\d$/;
const CATEGORIA_PARA_TIPO: Record<string, string> = { aerobico: "funcional", forca: "musculacao", alongamento: "alongamento", mobilidade: "mobilidade", equilibrio: "funcional", respiracao: "outra", descanso: "outra" };

function Linha({ icon, label, children }: { icon: IconName; label: string; children: React.ReactNode }) {
  return <View style={{ flexDirection: "row", alignItems: "center", justifyContent: "space-between", paddingVertical: 5 }}><View style={{ flexDirection: "row", alignItems: "center", gap: 8 }}><Ionicons name={icon} size={16} color={COLORS.orange} /><Text style={{ fontSize: 13 }}>{label}</Text></View>{children}</View>;
}

function Valor({ value, onChange, sufixo }: { value: string; onChange: (v: string) => void; sufixo: string }) {
  return <View style={{ flexDirection: "row", alignItems: "center", gap: 4 }}><TextInput value={value} onChangeText={onChange} keyboardType="decimal-pad" accessibilityLabel={sufixo} style={{ minWidth: 38, textAlign: "right", fontWeight: "900", fontSize: 16, color: COLORS.ink, padding: 0 }} /><Text style={{ fontWeight: "900", fontSize: 16 }}>{sufixo}</Text></View>;
}

function ExercicioSelecionado({ item, onRemove, onDuration }: { item: RotinaItem; onRemove: () => void; onDuration: (value: string) => void }) {
  return <View style={{ borderWidth: 1.5, borderColor: COLORS.ink, borderRadius: 14, padding: 12, backgroundColor: COLORS.cream, gap: 8 }}>
    <View style={{ flexDirection: "row", alignItems: "center", gap: 8 }}><Ionicons name="barbell-outline" size={18} color={COLORS.orange} /><Text style={{ flex: 1, fontWeight: "900" }}>{item.nome}</Text><Pressable onPress={onRemove} accessibilityRole="button" accessibilityLabel={`Remover ${item.nome}`} hitSlop={8}><Ionicons name="trash-outline" size={20} color={COLORS.danger} /></Pressable></View>
    <View style={{ flexDirection: "row", alignItems: "center", gap: 6 }}><Text style={{ fontSize: 13 }}>Duração:</Text><TextInput value={String(item.duracaoMin)} onChangeText={onDuration} keyboardType="number-pad" accessibilityLabel={`Duração de ${item.nome} em minutos`} style={{ borderWidth: 1, borderColor: COLORS.ink, borderRadius: 8, paddingVertical: 5, paddingHorizontal: 8, minWidth: 52, textAlign: "center", fontWeight: "800" }} /><Text style={{ fontSize: 13 }}>minutos</Text></View>
  </View>;
}

function ExerciciosDisponiveis({ itens, selecionados, onAdd }: { itens: Exercicio[]; selecionados: RotinaItem[]; onAdd: (item: Exercicio) => void }) {
  const nomes = new Set(selecionados.map((item) => item.nome));
  return <Card color={COLORS.paleCyan} style={{ gap: 10 }}><View style={{ flexDirection: "row", alignItems: "center", justifyContent: "space-between" }}><Text style={{ fontWeight: "900", fontSize: 17 }}>Escolha os exercícios</Text><Pressable onPress={() => router.push("/exercicios" as any)} accessibilityRole="link"><Text style={{ fontWeight: "800", textDecorationLine: "underline" }}>Ver todos</Text></Pressable></View><Text style={{ fontSize: 13 }}>Só aparecem opções compatíveis com as condições informadas no seu perfil.</Text>{itens.slice(0, 8).map((item) => <View key={item._id || item.nome} style={{ flexDirection: "row", alignItems: "center", gap: 8, borderTopWidth: 1, borderTopColor: COLORS.sage, paddingTop: 8 }}><View style={{ flex: 1 }}><Text style={{ fontWeight: "800" }}>{item.nome}</Text><Text style={{ fontSize: 12, color: COLORS.muted }}>{item.duracaoMin} min · {item.posicao === "sentado" ? "sentado" : item.impacto === "baixo" ? "baixo impacto" : item.impacto}</Text></View><Pressable disabled={nomes.has(item.nome)} onPress={() => onAdd(item)} accessibilityRole="button" accessibilityState={{ disabled: nomes.has(item.nome) }} style={{ backgroundColor: nomes.has(item.nome) ? COLORS.sage : COLORS.orange, borderWidth: 1.5, borderColor: COLORS.ink, borderRadius: 10, paddingHorizontal: 12, paddingVertical: 8 }}><Text style={{ fontWeight: "900" }}>{nomes.has(item.nome) ? "Adicionado" : "Adicionar"}</Text></Pressable></View>)}</Card>;
}

export default function Metas() {
  const [metas, setMetas] = useState<Meta[]>([]);
  const [rotina, setRotina] = useState<Rotina | null>(null);
  const [exercicios, setExercicios] = useState<RespostaExercicios | null>(null);
  const [itens, setItens] = useState<RotinaItem[]>([]);
  const [minutos, setMinutos] = useState("30");
  const [tela, setTela] = useState("3");
  const [dias, setDias] = useState<number[]>([1, 2, 3, 4, 5]);
  const [horarios, setHorarios] = useState<string[]>(HORARIOS_PADRAO);
  const [mostrarDias, setMostrarDias] = useState(false);
  const [editarHorarios, setEditarHorarios] = useState(false);
  const [busy, setBusy] = useState(false);
  const hoje = new Date();

  useEffect(() => {
    (async () => {
      try {
        const [m, r, e] = await Promise.all([api<Meta[]>("GET", "/metas"), api<Rotina[]>("GET", "/rotinas"), api<RespostaExercicios>("GET", "/exercicios")]);
        setMetas(m); setExercicios(e);
        const mm = m.find((x) => x.tipo === "minutos_atividade" && x.periodo === "diario" && x.ativa);
        if (mm) setMinutos(String(mm.valorAlvo));
        const mt = m.find((x) => x.tipo === "limite_tela" && x.periodo === "diario" && x.ativa);
        if (mt) setTela(String(+(mt.valorAlvo / 60).toFixed(1)));
        const ro = r.find((x) => x.ativa) || null;
        setRotina(ro);
        if (ro) {
          setDias(ro.dias);
          setItens(ro.itens.filter((item) => !item.nome.startsWith("Pausa")));
          const pausas = ro.itens.filter((i) => i.nome.startsWith("Pausa")).map((i) => i.nome.split(" - ")[1]);
          setHorarios([ro.horario || HORARIOS_PADRAO[0], ...[0, 1, 2, 3].map((i) => (pausas[i] && HORARIO.test(pausas[i]) ? pausas[i] : HORARIOS_PADRAO[i + 1]))]);
        }
      } catch (e) { Alert.alert("Erro", e instanceof Error ? e.message : "Não foi possível carregar sua rotina."); }
    })();
  }, []);

  const disponiveis = useMemo(() => exercicios?.itens || [], [exercicios]);
  function adicionar(item: Exercicio) {
    setItens((atuais) => [...atuais, { nome: item.nome, tipo: CATEGORIA_PARA_TIPO[item.categoria] || "outra", duracaoMin: item.duracaoMin, ...(item._id ? { exercicios: item._id } : {}) }]);
  }
  function atualizarDuracao(index: number, value: string) {
    const duracao = Number(value.replace(/\D/g, ""));
    setItens((atuais) => atuais.map((item, i) => i === index ? { ...item, duracaoMin: Number.isFinite(duracao) ? duracao : 1 } : item));
  }
  function toggleDia(d: number) { setDias((c) => (c.includes(d) ? c.filter((x) => x !== d) : [...c, d])); }
  const resumoDias = dias.length === 7 ? "Todos os dias" : DIAS.filter(([v]) => dias.includes(v)).map(([, l]) => l).join(" · ") || "Escolher dias";

  async function upsertMeta(tipo: string, titulo: string, valor: number) {
    const atual = metas.find((x) => x.tipo === tipo && x.periodo === "diario");
    if (atual) { const u = await api<Meta>("PATCH", `/metas/${atual._id}`, { valorAlvo: valor, ativa: true }); setMetas((c) => c.map((x) => (x._id === u._id ? u : x))); }
    else { const n = await api<Meta>("POST", "/metas", { titulo, tipo, periodo: "diario", valorAlvo: valor }); setMetas((c) => [n, ...c]); }
  }

  async function salvar() {
    const min = Number(minutos.replace(",", ".")); const horas = Number(tela.replace(",", "."));
    if (!Number.isInteger(min) || min < 1 || min > 600) return Alert.alert("Meta inválida", "Informe os minutos de atividade por dia (1 a 600).");
    if (!Number.isFinite(horas) || horas <= 0 || horas > 24) return Alert.alert("Meta inválida", "Informe o limite de tela em horas (até 24).");
    if (!dias.length) return Alert.alert("Rotina inválida", "Escolha pelo menos um dia da semana.");
    if (!itens.length) return Alert.alert("Adicione um exercício", "Escolha pelo menos um exercício compatível para criar sua rotina.");
    if (itens.some((item) => !Number.isInteger(item.duracaoMin) || item.duracaoMin < 1 || item.duracaoMin > 600)) return Alert.alert("Duração inválida", "Cada exercício deve durar entre 1 e 600 minutos.");
    if (horarios.some((h) => !HORARIO.test(h))) return Alert.alert("Horário inválido", "Use o formato HH:MM, por exemplo 08:10.");
    try {
      setBusy(true);
      await upsertMeta("minutos_atividade", "Movimentar o corpo", min);
      await upsertMeta("limite_tela", "Limite de tela", Math.round(horas * 60));
      const pausas = [1, 2, 3, 4].map((n) => ({ nome: `Pausa ${n} - ${horarios[n]}`, tipo: "alongamento", duracaoMin: 3 }));
      const corpo = { nome: "Rotina personalizada", dias, horario: horarios[0], itens: [...itens, ...pausas] };
      const salva = rotina ? await api<Rotina>("PATCH", `/rotinas/${rotina._id}`, corpo) : await api<Rotina>("POST", "/rotinas", corpo);
      setRotina(salva); setEditarHorarios(false); setMostrarDias(false);
      Alert.alert("Rotina salva", "Sua rotina personalizada foi criada com os exercícios escolhidos.");
    } catch (e) { Alert.alert("Erro", e instanceof Error ? e.message : "Não foi possível salvar."); }
    finally { setBusy(false); }
  }

  return <Screen title="Metas e rotina">
    <Card color={COLORS.yellow} style={{ gap: 4 }}><View style={{ flexDirection: "row", justifyContent: "space-between", alignItems: "center", marginBottom: 4 }}><View style={{ flexDirection: "row", alignItems: "center", gap: 6 }}><Ionicons name="calendar-outline" size={16} color={COLORS.ink} /><Text style={{ fontWeight: "900" }}>Crie sua rotina personalizada</Text></View><Text style={{ fontSize: 12, fontWeight: "700" }}>Hoje, {hoje.getDate()} {mesCurto(hoje)}</Text></View><Text style={{ fontSize: 13 }}>Escolha exercícios compatíveis, defina os dias e ajuste os horários. A rotina será usada nas pausas e no seu progresso.</Text><Linha icon="pulse" label="Meta de atividade"><Valor value={minutos} onChange={setMinutos} sufixo="min/dia" /></Linha><Linha icon="phone-portrait-outline" label="Limite de tela"><Valor value={tela} onChange={setTela} sufixo="h/dia" /></Linha></Card>

    <Card color={COLORS.sage} style={{ gap: 10 }}><Text style={{ fontWeight: "900", fontSize: 16 }}>1. Quando você quer se movimentar?</Text><Pressable onPress={() => setMostrarDias((v) => !v)} accessibilityRole="button" style={{ flexDirection: "row", justifyContent: "space-between", alignItems: "center", backgroundColor: COLORS.orange, borderWidth: 1.5, borderColor: COLORS.ink, borderRadius: 10, padding: 10 }}><Text style={{ fontWeight: "800", flex: 1 }}>{resumoDias}</Text><Ionicons name="calendar-outline" size={18} color={COLORS.ink} /></Pressable>{mostrarDias ? <View style={{ flexDirection: "row", justifyContent: "space-between" }}>{DIAS.map(([v, l]) => <Pressable key={v} onPress={() => toggleDia(v)} accessibilityRole="checkbox" accessibilityState={{ checked: dias.includes(v) }} style={{ width: 38, height: 38, borderRadius: 19, borderWidth: 1.5, borderColor: COLORS.ink, alignItems: "center", justifyContent: "center", backgroundColor: dias.includes(v) ? COLORS.orange : "#FFFFFF" }}><Text style={{ fontWeight: "800", fontSize: 11 }}>{l}</Text></Pressable>)}</View> : null}</Card>

    <Card style={{ gap: 10 }}><View style={{ flexDirection: "row", justifyContent: "space-between", alignItems: "center" }}><Text style={{ fontWeight: "900", fontSize: 16 }}>2. Seus exercícios</Text><Text style={{ fontWeight: "900" }}>{itens.length} selecionado(s)</Text></View>{itens.length ? itens.map((item, index) => <ExercicioSelecionado key={`${item.nome}-${index}`} item={item} onRemove={() => setItens((c) => c.filter((_, i) => i !== index))} onDuration={(value) => atualizarDuracao(index, value)} />) : <Text style={{ color: COLORS.muted }}>Nenhum exercício adicionado ainda. Escolha abaixo uma opção compatível.</Text>}</Card>
    <ExerciciosDisponiveis itens={disponiveis} selecionados={itens} onAdd={adicionar} />

    <Card style={{ gap: 8 }}><View style={{ flexDirection: "row", justifyContent: "space-between", alignItems: "center" }}><Text style={{ fontWeight: "900", fontSize: 16 }}>3. Horários das pausas</Text><Pressable onPress={() => setEditarHorarios((v) => !v)} accessibilityRole="button"><Text style={{ fontWeight: "800", fontSize: 12, textDecorationLine: "underline" }}>{editarHorarios ? "Concluir" : "Ajustar horários"}</Text></Pressable></View>{["Atividade principal", "Pausa 1", "Pausa 2", "Pausa 3", "Pausa 4"].map((label, i) => <View key={label} style={{ flexDirection: "row", justifyContent: "space-between", alignItems: "center", paddingVertical: 3 }}><View style={{ flexDirection: "row", alignItems: "center", gap: 8 }}><Ionicons name={i === 0 ? "walk-outline" : "timer-outline"} size={16} color={COLORS.orange} /><Text style={{ fontWeight: "800", fontSize: 13 }}>{label}</Text></View>{editarHorarios ? <TextInput value={horarios[i]} onChangeText={(v) => setHorarios((c) => c.map((h, j) => (j === i ? v : h)))} placeholder="HH:MM" maxLength={5} keyboardType="numbers-and-punctuation" accessibilityLabel={`Horário de ${label}`} style={{ borderWidth: 1.5, borderColor: COLORS.ink, borderRadius: 8, paddingHorizontal: 8, paddingVertical: 4, minWidth: 64, textAlign: "center", fontWeight: "800" }} /> : <Text style={{ fontWeight: "900" }}>{horarios[i]}</Text>}</View>)}</Card>
    <Button title={busy ? "Salvando..." : rotina ? "Atualizar minha rotina" : "Criar minha rotina"} onPress={salvar} disabled={busy} icon={null} style={{ justifyContent: "center" }} />
    <Pressable onPress={() => router.push("/exercicios" as any)} accessibilityRole="link" style={{ alignSelf: "center", padding: 6 }}><Text style={{ fontWeight: "800", textDecorationLine: "underline" }}>Explorar todos os exercícios compatíveis</Text></Pressable>
  </Screen>;
}
