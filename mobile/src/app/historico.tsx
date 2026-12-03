import { useEffect, useState } from "react";
import { Pressable, View } from "react-native";
import { Text } from "@/components/AppText";
import { Ionicons } from "@expo/vector-icons";
import { api } from "@/services/api";
import { Card, ProgressBar, Screen } from "@/components/Ui";
import { COLORS } from "@/constants/config";
import { duracao, hhmm, mesLongo } from "@/utils/format";
import type { Historico, Resumo } from "@/types/kinetic";

const PERIODOS: [string, string][] = [["diario", "Diário"], ["semanal", "Semanal"], ["mensal", "Mensal"]];

function faixa(dias: { dia: string }[]) {
  if (!dias.length) return "";
  const a = new Date(`${dias[0].dia}T12:00:00`), b = new Date(`${dias[dias.length - 1].dia}T12:00:00`);
  if (dias.length === 1) return `${b.getDate()} de ${mesLongo(b.getMonth())} de ${b.getFullYear()}`;
  if (a.getMonth() === b.getMonth()) return `${a.getDate()} a ${b.getDate()} de ${mesLongo(b.getMonth())} de ${b.getFullYear()}`;
  return `${a.getDate()} de ${mesLongo(a.getMonth())} a ${b.getDate()} de ${mesLongo(b.getMonth())} de ${b.getFullYear()}`;
}

export default function HistoricoTela() {
  const [periodo, setPeriodo] = useState("semanal");
  const [offset, setOffset] = useState(0);
  const [data, setData] = useState<Historico | null>(null);
  const [resumo, setResumo] = useState<Resumo | null>(null);
  useEffect(() => { api<Historico>("GET", `/progresso/historico?periodo=${periodo}&deslocamento=${offset}`).then(setData).catch(() => {}); }, [periodo, offset]);
  useEffect(() => { api<Resumo>("GET", "/progresso/resumo").then(setResumo).catch(() => {}); }, []);

  const meta = resumo?.metaMinutos ?? 30;
  const dias = data?.dias ?? [];
  const max = Math.max(meta, ...dias.map((d) => d.minutos));
  const ALTURA = 130;
  const compacto = dias.length > 7;
  const atingidos = dias.filter((d) => d.minutos >= meta).length;
  const sequencia = resumo?.sequencia ?? 0;
  const ultimos = dias.slice(-7);

  return (
    <Screen title="Histórico e evolução">
      <View style={{ flexDirection: "row", borderWidth: 1.5, borderColor: COLORS.ink, borderRadius: 14, overflow: "hidden", backgroundColor: "#FFFFFF" }}>
        {PERIODOS.map(([v, l]) => (
          <Pressable key={v} onPress={() => { setPeriodo(v); setOffset(0); }} accessibilityRole="tab" accessibilityState={{ selected: periodo === v }} style={{ flex: 1, paddingVertical: 11, alignItems: "center", backgroundColor: periodo === v ? COLORS.yellow : "transparent", borderWidth: periodo === v ? 1.5 : 0, borderColor: COLORS.ink, borderRadius: 12 }}>
            <Text style={{ fontWeight: "800" }}>{l}</Text>
          </Pressable>
        ))}
      </View>
      <View style={{ flexDirection: "row", alignItems: "center", justifyContent: "space-between" }}>
        <Pressable onPress={() => setOffset((o) => o + 1)} hitSlop={12} accessibilityRole="button" accessibilityLabel="Período anterior"><Ionicons name="chevron-back" size={22} color={COLORS.ink} /></Pressable>
        <View style={{ alignItems: "center", flex: 1 }}>
          <Text style={{ fontWeight: "800", textAlign: "center" }}>{faixa(dias)}</Text>
          <Text style={{ fontSize: 11, color: COLORS.muted }}>{offset === 0 ? `Hoje até ${hhmm()} · dia em andamento` : "Período concluído"}</Text>
        </View>
        <Pressable onPress={() => setOffset((o) => Math.max(0, o - 1))} disabled={offset === 0} hitSlop={12} accessibilityRole="button" accessibilityLabel="Próximo período" accessibilityState={{ disabled: offset === 0 }} style={{ opacity: offset === 0 ? 0.3 : 1 }}><Ionicons name="chevron-forward" size={22} color={COLORS.ink} /></Pressable>
      </View>

      <Card style={{ gap: 10 }}>
        <Text style={{ fontWeight: "900", fontSize: 16 }}>Tempo em movimento</Text>
        <View style={{ flexDirection: "row", gap: 14 }}>
          <View style={{ flexDirection: "row", alignItems: "center", gap: 5 }}><View style={{ width: 10, height: 10, backgroundColor: COLORS.orange }} /><Text style={{ fontSize: 11 }}>Minutos por dia</Text></View>
          <View style={{ flexDirection: "row", alignItems: "center", gap: 5 }}><View style={{ width: 14, height: 0, borderTopWidth: 1.5, borderColor: COLORS.muted, borderStyle: "dashed" }} /><Text style={{ fontSize: 11 }}>Meta: {meta} min</Text></View>
        </View>
        <View style={{ height: ALTURA + 18, justifyContent: "flex-end" }} accessibilityLabel={`Gráfico: ${atingidos} de ${dias.length} dias com a meta atingida`}>
          <View style={{ position: "absolute", left: 0, right: 0, bottom: 18 + (meta / max) * ALTURA, borderTopWidth: 1.5, borderColor: COLORS.muted, borderStyle: "dashed" }} />
          <View style={{ flexDirection: "row", alignItems: "flex-end", gap: compacto ? 2 : 8 }}>
            {dias.map((d, i) => {
              const h = Math.max(d.minutos ? 4 : 0, (d.minutos / max) * ALTURA);
              const ultimo = i === dias.length - 1;
              return (
                <View key={d.dia} style={{ flex: 1, alignItems: "center", justifyContent: "flex-end" }}>
                  {!compacto && d.minutos > 0 ? <Text style={{ fontSize: 10, fontWeight: "800" }}>{d.minutos}</Text> : null}
                  <View style={{ width: "100%", height: h, backgroundColor: COLORS.orange, borderTopLeftRadius: 3, borderTopRightRadius: 3 }} />
                  <Text style={{ height: 18, fontSize: 10, fontWeight: ultimo ? "900" : "500", marginTop: 3 }}>{compacto ? (i % 5 === 0 || ultimo ? d.dia.slice(8) : "") : ultimo ? "hoje" : d.dia.slice(8)}</Text>
                </View>
              );
            })}
          </View>
        </View>
        <Text style={{ fontSize: 12 }}>{atingidos} de {dias.length} {dias.length === 1 ? "dia" : "dias"} com a meta diária atingida.</Text>
      </Card>

      <Card style={{ gap: 10 }}>
        <Text style={{ fontWeight: "900", fontSize: 16 }}>Calendário de atividades</Text>
        <View style={{ flexDirection: "row", gap: 6 }}>
          {ultimos.map((d) => (
            <View key={d.dia} accessibilityLabel={`Dia ${d.dia.slice(8)}: ${d.minutos} minutos`} style={{ flex: 1, alignItems: "center", paddingVertical: 6, borderWidth: 1.5, borderColor: COLORS.ink, borderRadius: 10, backgroundColor: COLORS.cream }}>
              <Text style={{ fontWeight: "900", fontSize: 13 }}>{d.dia.slice(8)}</Text>
              <Text style={{ fontSize: 9 }}>{d.minutos} min</Text>
              <View style={{ width: 16, height: 3, borderRadius: 2, marginTop: 3, backgroundColor: d.minutos > 0 ? COLORS.orange : COLORS.sage }} />
            </View>
          ))}
        </View>
      </Card>

      <View style={{ flexDirection: "row", gap: 12 }}>
        <Card style={{ flex: 1 }}>
          <Text style={{ fontWeight: "900", fontSize: 15 }}>Tempo de tela</Text>
          <Text style={{ fontSize: 11, color: COLORS.muted }}>{offset === 0 ? "Tela hoje" : "Total no período"}</Text>
          <Text style={{ fontWeight: "900", fontSize: 17 }}>{offset === 0 ? `${duracao(resumo?.tempoTelaMin ?? 0)} / ${duracao(resumo?.tempoTelaLimite ?? 180)}` : duracao(data?.totalTela ?? 0)}</Text>
        </Card>
        <Card style={{ flex: 1 }}>
          <Text style={{ fontWeight: "900", fontSize: 15 }}>Frequência de pausas</Text>
          <View style={{ flexDirection: "row", justifyContent: "space-between" }}>
            <View><Text style={{ fontSize: 11, color: COLORS.muted }}>{offset === 0 ? "Pausas hoje" : "No período"}</Text><Text style={{ fontWeight: "900" }}>{offset === 0 ? (resumo?.pausas ?? 0) : (data?.totalPausas ?? 0)} pausas</Text></View>
            <View><Text style={{ fontSize: 11, color: COLORS.muted }}>Duração</Text><Text style={{ fontWeight: "900" }}>{offset === 0 ? (resumo?.duracaoPausasMin ?? 0) : (data?.totalDuracaoPausas ?? 0)} min</Text></View>
          </View>
        </Card>
      </View>

      <Card style={{ gap: 8 }}>
        <Text style={{ fontWeight: "900", fontSize: 16 }}>Sequência de dias ativos</Text>
        <Text style={{ fontSize: 11, color: COLORS.muted }}>Sequência</Text>
        <Text style={{ fontWeight: "900", fontSize: 18 }}>{sequencia} {sequencia === 1 ? "dia" : "dias"}</Text>
        <View style={{ flexDirection: "row", gap: 5 }}>
          {Array.from({ length: 7 }, (_, i) => <View key={i} style={{ flex: 1, height: 7, borderRadius: 4, backgroundColor: i < Math.min(sequencia, 7) ? COLORS.orange : COLORS.sage }} />)}
        </View>
      </Card>

      <Card style={{ gap: 8 }}>
        <Text style={{ fontWeight: "900", fontSize: 16 }}>Conquistas desbloqueadas</Text>
        {resumo?.conquistas?.length ? resumo.conquistas.map((c) => (
          <View key={c.id} style={{ backgroundColor: COLORS.yellow, borderWidth: 1.5, borderColor: COLORS.ink, borderRadius: 12, padding: 10 }}>
            <Text style={{ fontWeight: "900" }}>{c.titulo}</Text><Text style={{ fontSize: 12 }}>{c.descricao}</Text>
          </View>
        )) : <Text style={{ fontSize: 13 }}>Registre atividades para desbloquear conquistas.</Text>}
      </Card>
    </Screen>
  );
}
