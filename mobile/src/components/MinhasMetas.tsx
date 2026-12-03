import { useState } from "react";
import { Alert, Pressable, View } from "react-native";
import { Ionicons } from "@expo/vector-icons";
import { Text } from "@/components/AppText";
import { Button, Card, Choice, Field, SwitchRow } from "@/components/Ui";
import { COLORS } from "@/constants/config";
import { api } from "@/services/api";
import { duracao } from "@/utils/format";
import type { Meta } from "@/types/kinetic";

const TIPOS: [string, string][] = [["minutos_atividade", "Minutos de atividade"], ["dias_ativos", "Dias ativos"], ["limite_tela", "Limite de tela"]];
const PERIODOS: [string, string][] = [["diario", "Diária"], ["semanal", "Semanal"]];
const rotuloTipo = (t: string) => TIPOS.find(([v]) => v === t)?.[1] || t;
const rotuloPeriodo = (p: string) => PERIODOS.find(([v]) => v === p)?.[1]?.toLowerCase() || p;
const valorTexto = (m: Pick<Meta, "tipo" | "valorAlvo">) => (m.tipo === "limite_tela" ? duracao(m.valorAlvo) : m.tipo === "dias_ativos" ? `${m.valorAlvo} dias` : `${m.valorAlvo} min`);

export function MinhasMetas({ metas, setMetas }: { metas: Meta[]; setMetas: React.Dispatch<React.SetStateAction<Meta[]>> }) {
  const [aberto, setAberto] = useState(false);
  const [tipo, setTipo] = useState("minutos_atividade");
  const [periodo, setPeriodo] = useState("diario");
  const [valor, setValor] = useState("");
  const [titulo, setTitulo] = useState("");
  const [busy, setBusy] = useState(false);

  function escolherTipo(t: string) {
    setTipo(t);
    if (t === "dias_ativos") setPeriodo("semanal");
  }

  async function criar() {
    const v = Number(valor);
    const max = tipo === "dias_ativos" ? 7 : tipo === "limite_tela" ? 1440 : periodo === "semanal" ? 4200 : 600;
    const min = tipo === "limite_tela" ? 30 : 1;
    if (!/^\d+$/.test(valor) || v < min || v > max) return Alert.alert("Valor inválido", `Informe um número inteiro entre ${min} e ${max}${tipo === "dias_ativos" ? " dias" : " minutos"}.`);
    if (metas.some((m) => m.tipo === tipo && m.periodo === periodo)) return Alert.alert("Meta já existe", "Você já tem uma meta desse tipo e período. Exclua ou desative a atual para criar outra.");
    try {
      setBusy(true);
      const nova = await api<Meta>("POST", "/metas", { titulo: titulo.trim() || `${rotuloTipo(tipo)} (${rotuloPeriodo(periodo)})`, tipo, periodo, valorAlvo: v });
      setMetas((c) => [nova, ...c]);
      setValor(""); setTitulo(""); setAberto(false);
      Alert.alert("Meta criada", "Acompanhe seu progresso na tela inicial e no histórico.");
    } catch (e) { Alert.alert("Erro", e instanceof Error ? e.message : "Não foi possível criar a meta."); } finally { setBusy(false); }
  }

  async function alternar(m: Meta, ativa: boolean) {
    try {
      const u = await api<Meta>("PATCH", `/metas/${m._id}`, { ativa });
      setMetas((c) => c.map((x) => (x._id === u._id ? u : x)));
    } catch { Alert.alert("Erro", "Não foi possível atualizar a meta."); }
  }

  function excluir(m: Meta) {
    Alert.alert("Excluir meta", `Excluir "${m.titulo}"?`, [
      { text: "Cancelar", style: "cancel" },
      { text: "Excluir", style: "destructive", onPress: async () => {
        try { await api("DELETE", `/metas/${m._id}`); setMetas((c) => c.filter((x) => x._id !== m._id)); }
        catch { Alert.alert("Erro", "Não foi possível excluir a meta."); }
      } },
    ]);
  }

  return (
    <Card style={{ gap: 10 }}>
      <View style={{ flexDirection: "row", justifyContent: "space-between", alignItems: "center" }}>
        <Text accessibilityRole="header" style={{ fontWeight: "900", fontSize: 17 }}>Suas metas</Text>
        <Pressable onPress={() => setAberto((v) => !v)} accessibilityRole="button" style={{ flexDirection: "row", alignItems: "center", gap: 4 }}>
          <Ionicons name={aberto ? "close-circle-outline" : "add-circle-outline"} size={20} color={COLORS.ink} />
          <Text style={{ fontWeight: "800", textDecorationLine: "underline" }}>{aberto ? "Fechar" : "Nova meta"}</Text>
        </Pressable>
      </View>

      {aberto ? (
        <View style={{ gap: 10, backgroundColor: COLORS.cream, borderRadius: 14, borderWidth: 1.5, borderColor: COLORS.ink, padding: 12 }}>
          <Text style={{ fontWeight: "800" }}>O que você quer acompanhar?</Text>
          {TIPOS.map(([v, l]) => <Choice key={v} title={l} selected={tipo === v} onPress={() => escolherTipo(v)} />)}
          <Text style={{ fontWeight: "800" }}>Período</Text>
          <View style={{ flexDirection: "row", gap: 8 }}>
            {PERIODOS.map(([v, l]) => <View key={v} style={{ flex: 1 }}><Choice title={l} selected={periodo === v} onPress={() => tipo !== "dias_ativos" && setPeriodo(v)} /></View>)}
          </View>
          <Field label={tipo === "dias_ativos" ? "Quantos dias por semana?" : "Valor-alvo (minutos)"} value={valor} onChangeText={(v) => setValor(v.replace(/\D/g, ""))} keyboardType="number-pad" placeholder={tipo === "dias_ativos" ? "Ex.: 4" : "Ex.: 30"} />
          <Field label="Nome da meta (opcional)" value={titulo} onChangeText={setTitulo} maxLength={60} placeholder="Ex.: Mexer o corpo toda manhã" />
          <Button title={busy ? "Salvando..." : "Criar meta"} onPress={criar} disabled={busy} />
        </View>
      ) : null}

      {metas.length === 0 ? <Text style={{ color: COLORS.muted }}>Você ainda não definiu metas. Toque em "Nova meta" para começar.</Text> : null}
      {metas.map((m) => (
        <View key={m._id} style={{ backgroundColor: m.ativa ? COLORS.sage : "#EFEFE8", borderRadius: 14, borderWidth: 1.5, borderColor: COLORS.ink, padding: 12, gap: 6 }}>
          <View style={{ flexDirection: "row", alignItems: "center", gap: 8 }}>
            <View style={{ flex: 1 }}>
              <Text style={{ fontWeight: "900" }}>{m.titulo}</Text>
              <Text style={{ fontSize: 12 }}>{rotuloTipo(m.tipo)} · {rotuloPeriodo(m.periodo)} · <Text style={{ fontWeight: "900", fontSize: 12 }}>{valorTexto(m)}</Text></Text>
            </View>
            <Pressable onPress={() => excluir(m)} hitSlop={8} accessibilityRole="button" accessibilityLabel={`Excluir meta ${m.titulo}`}><Ionicons name="trash-outline" size={20} color={COLORS.danger} /></Pressable>
          </View>
          <SwitchRow title={m.ativa ? "Meta ativa" : "Meta pausada"} value={Boolean(m.ativa)} onValueChange={(v) => alternar(m, v)} />
        </View>
      ))}
    </Card>
  );
}
