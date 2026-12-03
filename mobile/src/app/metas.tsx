import { useEffect, useState } from "react";
import { Alert, Pressable, TextInput, View } from "react-native";
import { Text } from "@/components/AppText";
import { Ionicons } from "@expo/vector-icons";
import { router } from "expo-router";
import { api } from "@/services/api";
import { Button, Card, Screen, type IconName } from "@/components/Ui";
import { COLORS } from "@/constants/config";
import { mesCurto } from "@/utils/format";
import type { Meta, Rotina } from "@/types/kinetic";

const DIAS: [number, string][] = [[1, "Seg"], [2, "Ter"], [3, "Qua"], [4, "Qui"], [5, "Sex"], [6, "Sáb"], [0, "Dom"]];
const HORARIOS_PADRAO = ["08:10", "10:30", "14:00", "16:30", "18:45"];
const ROTULOS = ["Caminhada", "Pausa 1", "Pausa 2", "Pausa 3", "Pausa 4"];
const HORARIO = /^([01]\d|2[0-3]):[0-5]\d$/;

function Linha({ icon, label, children }: { icon: IconName; label: string; children: React.ReactNode }) {
  return (
    <View style={{ flexDirection: "row", alignItems: "center", justifyContent: "space-between", paddingVertical: 5 }}>
      <View style={{ flexDirection: "row", alignItems: "center", gap: 8 }}><Ionicons name={icon} size={16} color={COLORS.orange} /><Text style={{ fontSize: 13 }}>{label}</Text></View>
      {children}
    </View>
  );
}

function Valor({ value, onChange, sufixo }: { value: string; onChange: (v: string) => void; sufixo: string }) {
  return (
    <View style={{ flexDirection: "row", alignItems: "center", gap: 4 }}>
      <TextInput value={value} onChangeText={onChange} keyboardType="decimal-pad" accessibilityLabel={sufixo} style={{ minWidth: 38, textAlign: "right", fontWeight: "900", fontSize: 16, color: COLORS.ink, padding: 0 }} />
      <Text style={{ fontWeight: "900", fontSize: 16 }}>{sufixo}</Text>
    </View>
  );
}

export default function Metas() {
  const [metas, setMetas] = useState<Meta[]>([]);
  const [rotina, setRotina] = useState<Rotina | null>(null);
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
        const [m, r] = await Promise.all([api<Meta[]>("GET", "/metas"), api<Rotina[]>("GET", "/rotinas")]);
        setMetas(m);
        const mm = m.find((x) => x.tipo === "minutos_atividade" && x.periodo === "diario" && x.ativa);
        if (mm) setMinutos(String(mm.valorAlvo));
        const mt = m.find((x) => x.tipo === "limite_tela" && x.periodo === "diario" && x.ativa);
        if (mt) setTela(String(+(mt.valorAlvo / 60).toFixed(1)));
        const ro = r.find((x) => x.ativa) || null;
        setRotina(ro);
        if (ro) {
          setDias(ro.dias);
          const pausas = ro.itens.filter((i) => i.nome.startsWith("Pausa")).map((i) => i.nome.split(" - ")[1]);
          setHorarios([ro.horario || HORARIOS_PADRAO[0], ...[0, 1, 2, 3].map((i) => (pausas[i] && HORARIO.test(pausas[i]) ? pausas[i] : HORARIOS_PADRAO[i + 1]))]);
        }
      } catch {
        Alert.alert("Erro", "Não foi possível carregar suas metas.");
      }
    })();
  }, []);

  async function upsertMeta(tipo: string, titulo: string, valor: number) {
    const atual = metas.find((x) => x.tipo === tipo && x.periodo === "diario");
    if (atual) {
      const u = await api<Meta>("PATCH", `/metas/${atual._id}`, { valorAlvo: valor, ativa: true });
      setMetas((c) => c.map((x) => (x._id === u._id ? u : x)));
    } else {
      const n = await api<Meta>("POST", "/metas", { titulo, tipo, periodo: "diario", valorAlvo: valor });
      setMetas((c) => [n, ...c]);
    }
  }

  async function salvar() {
    const min = Number(minutos.replace(",", "."));
    const horas = Number(tela.replace(",", "."));
    if (!Number.isInteger(min) || min < 1 || min > 600) return Alert.alert("Meta inválida", "Informe os minutos de atividade por dia (1 a 600).");
    if (!Number.isFinite(horas) || horas <= 0 || horas > 24) return Alert.alert("Meta inválida", "Informe o limite de tela em horas (até 24).");
    if (!dias.length) return Alert.alert("Rotina inválida", "Escolha pelo menos um dia da semana.");
    if (horarios.some((h) => !HORARIO.test(h))) return Alert.alert("Horário inválido", "Use o formato HH:MM, por exemplo 08:10.");
    try {
      setBusy(true);
      await upsertMeta("minutos_atividade", "Movimentar o corpo", min);
      await upsertMeta("limite_tela", "Limite de tela", Math.round(horas * 60));
      const itens = [{ nome: "Caminhada", tipo: "caminhada", duracaoMin: 20 }, ...[1, 2, 3, 4].map((n) => ({ nome: `Pausa ${n} - ${horarios[n]}`, tipo: "alongamento", duracaoMin: 3 }))];
      const corpo = { nome: "Rotina personalizada", dias, horario: horarios[0], itens };
      const salva = rotina ? await api<Rotina>("PATCH", `/rotinas/${rotina._id}`, corpo) : await api<Rotina>("POST", "/rotinas", corpo);
      setRotina(salva);
      setEditarHorarios(false);
      setMostrarDias(false);
      Alert.alert("Metas e rotina salvas", "Acompanhe seu progresso na tela inicial.");
    } catch (e) {
      Alert.alert("Erro", e instanceof Error ? e.message : "Não foi possível salvar.");
    } finally {
      setBusy(false);
    }
  }

  const toggleDia = (d: number) => setDias((c) => (c.includes(d) ? c.filter((x) => x !== d) : [...c, d]));
  const resumoDias = dias.length === 7 ? "Todos os dias" : DIAS.filter(([v]) => dias.includes(v)).map(([, l]) => l).join(" · ") || "Escolher dias";

  return (
    <Screen title="Metas e rotina">
      <Card color={COLORS.yellow} style={{ gap: 4 }}>
        <View style={{ flexDirection: "row", justifyContent: "space-between", alignItems: "center", marginBottom: 4 }}>
          <View style={{ flexDirection: "row", alignItems: "center", gap: 6 }}><Ionicons name="calendar-outline" size={16} color={COLORS.ink} /><Text style={{ fontWeight: "900" }}>Rotina personalizada</Text></View>
          <Text style={{ fontSize: 12, fontWeight: "700" }}>Hoje, {hoje.getDate()} {mesCurto(hoje)}</Text>
        </View>
        <Linha icon="pulse" label="Atividade física"><Valor value={minutos} onChange={setMinutos} sufixo="min/dia" /></Linha>
        <Linha icon="timer-outline" label="Pausas de movimento"><Text style={{ fontWeight: "900", fontSize: 16 }}>4 por dia</Text></Linha>
        <Linha icon="phone-portrait-outline" label="Limite de tela"><Valor value={tela} onChange={setTela} sufixo="h/dia" /></Linha>
        <Linha icon="swap-vertical" label="Reduzir tempo sedentário"><Text style={{ fontWeight: "900", fontSize: 16 }}>A definir</Text></Linha>
        <Linha icon="walk-outline" label="Caminhada"><Text style={{ fontWeight: "900", fontSize: 16 }}>4 km/dia</Text></Linha>
      </Card>

      <Card color={COLORS.sage} style={{ gap: 10 }}>
        <Text style={{ fontWeight: "900", fontSize: 16 }}>Frequência planejada</Text>
        <View style={{ backgroundColor: COLORS.cream, borderRadius: 12, padding: 10, gap: 8 }}>
          <Text style={{ fontWeight: "800", fontSize: 12 }}>Escolher dias</Text>
          <Pressable onPress={() => setMostrarDias((v) => !v)} accessibilityRole="button" style={{ flexDirection: "row", justifyContent: "space-between", alignItems: "center", backgroundColor: COLORS.orange, borderWidth: 1.5, borderColor: COLORS.ink, borderRadius: 10, padding: 10 }}>
            <Text style={{ fontWeight: "800", flex: 1 }}>{resumoDias}</Text>
            <Ionicons name="calendar-outline" size={18} color={COLORS.ink} />
          </Pressable>
          {mostrarDias ? (
            <View style={{ flexDirection: "row", justifyContent: "space-between" }}>
              {DIAS.map(([v, l]) => (
                <Pressable key={v} onPress={() => toggleDia(v)} accessibilityRole="checkbox" accessibilityState={{ checked: dias.includes(v) }} style={{ width: 38, height: 38, borderRadius: 19, borderWidth: 1.5, borderColor: COLORS.ink, alignItems: "center", justifyContent: "center", backgroundColor: dias.includes(v) ? COLORS.orange : "#FFFFFF" }}>
                  <Text style={{ fontWeight: "800", fontSize: 11 }}>{l}</Text>
                </Pressable>
              ))}
            </View>
          ) : null}
        </View>
      </Card>

      <Card style={{ gap: 6 }}>
        <View style={{ flexDirection: "row", justifyContent: "space-between", alignItems: "center" }}>
          <Text style={{ fontWeight: "900", fontSize: 16 }}>Sugestão de rotina</Text>
          <Pressable onPress={() => setEditarHorarios((v) => !v)} accessibilityRole="button"><Text style={{ fontWeight: "800", fontSize: 12, textDecorationLine: "underline" }}>{editarHorarios ? "Concluir" : "Ajustar horários"}</Text></Pressable>
        </View>
        {ROTULOS.map((r, i) => (
          <View key={r} style={{ flexDirection: "row", justifyContent: "space-between", alignItems: "center", paddingVertical: 3 }}>
            <View style={{ flexDirection: "row", alignItems: "center", gap: 8 }}><Ionicons name={i === 0 ? "walk-outline" : "timer-outline"} size={16} color={COLORS.orange} /><Text style={{ fontWeight: "800", fontSize: 13 }}>{r}</Text></View>
            {editarHorarios ? (
              <TextInput value={horarios[i]} onChangeText={(v) => setHorarios((c) => c.map((h, j) => (j === i ? v : h)))} placeholder="HH:MM" maxLength={5} keyboardType="numbers-and-punctuation" accessibilityLabel={`Horário de ${r}`} style={{ borderWidth: 1.5, borderColor: COLORS.ink, borderRadius: 8, paddingHorizontal: 8, paddingVertical: 4, minWidth: 64, textAlign: "center", fontWeight: "800" }} />
            ) : <Text style={{ fontWeight: "900" }}>{horarios[i]}</Text>}
          </View>
        ))}
      </Card>

      <Card style={{ gap: 8 }}>
        <Text style={{ fontWeight: "900", fontSize: 16 }}>Desafios</Text>
        {([["pulse", "3 dias com 30 min ou mais", "/atividades"], ["timer-outline", "4 pausas por dia", "/atividades"], ["phone-portrait-outline", "Tela abaixo de 3 h", "/tempo-tela"]] as [IconName, string, string][]).map(([icon, texto, rota]) => (
          <View key={texto} style={{ flexDirection: "row", alignItems: "center", justifyContent: "space-between" }}>
            <View style={{ flexDirection: "row", alignItems: "center", gap: 8, flex: 1 }}><Ionicons name={icon} size={16} color={COLORS.orange} /><Text style={{ fontSize: 13 }}>{texto}</Text></View>
            <Pressable onPress={() => router.push(rota as any)} accessibilityRole="button" accessibilityLabel={`Ir para ${texto}`} style={{ backgroundColor: COLORS.orange, borderWidth: 1.5, borderColor: COLORS.ink, borderRadius: 10, paddingHorizontal: 18, paddingVertical: 6 }}><Text style={{ fontWeight: "800" }}>Ir</Text></Pressable>
          </View>
        ))}
        <Text style={{ fontSize: 11, color: COLORS.muted }}>Conquistas realizadas aparecem no Histórico.</Text>
      </Card>

      <Button title={busy ? "Salvando..." : "Salvar metas e rotina"} onPress={salvar} disabled={busy} icon={null} style={{ justifyContent: "center" }} />
    </Screen>
  );
}
