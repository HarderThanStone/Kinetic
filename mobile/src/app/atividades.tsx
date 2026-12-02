import { useCallback, useEffect, useMemo, useState } from "react";
import { Alert, Pressable, View } from "react-native";
import { Text } from "@/components/AppText";
import { Ionicons } from "@expo/vector-icons";
import { useFocusEffect } from "expo-router";
import { api } from "@/services/api";
import { Button, Card, Screen, type IconName } from "@/components/Ui";
import { COLORS } from "@/constants/config";
import { hhmm, mesCurto } from "@/utils/format";
import type { Atividade } from "@/types/kinetic";

// "Pausa ativa" é registrada como alongamento (tipo aceito pela API).
const TIPOS: [string, string, IconName][] = [["alongamento", "Pausa ativa", "timer-outline"], ["caminhada", "Caminhada leve", "walk-outline"]];
const nomeDe = (tipo: string) => TIPOS.find(([v]) => v === tipo)?.[1] || tipo.charAt(0).toUpperCase() + tipo.slice(1);

export default function Atividades() {
  const [items, setItems] = useState<Atividade[]>([]);
  const [tipo, setTipo] = useState("alongamento");
  const [seconds, setSeconds] = useState(0);
  const [running, setRunning] = useState(false);
  const [paused, setPaused] = useState(false);
  const [busy, setBusy] = useState(false);
  const hoje = new Date();

  useFocusEffect(useCallback(() => { api<Atividade[]>("GET", "/atividades").then(setItems).catch(() => Alert.alert("Erro", "Não foi possível carregar atividades.")); }, []));
  useEffect(() => { if (!running || paused) return; const t = setInterval(() => setSeconds((v) => v + 1), 1000); return () => clearInterval(t); }, [running, paused]);
  const formatado = useMemo(() => `${String(Math.floor(seconds / 60)).padStart(2, "0")}:${String(seconds % 60).padStart(2, "0")}`, [seconds]);

  async function finalizar() {
    const duracaoMin = Math.max(1, Math.round(seconds / 60));
    try {
      setBusy(true);
      const salva = await api<Atividade>("POST", "/atividades", { tipo, intensidade: "leve", duracaoMin, data: new Date().toISOString() });
      setItems((c) => [salva, ...c]);
      if (tipo === "alongamento") await api("PATCH", "/tempo-tela/pausa", { duracaoMin }).catch(() => {});
      setRunning(false); setPaused(false); setSeconds(0);
      Alert.alert("Atividade concluída", `${duracaoMin} minuto(s) adicionados ao seu progresso.`);
    } catch (e) {
      Alert.alert("Não foi possível salvar", e instanceof Error ? e.message : "Tente novamente.");
    } finally { setBusy(false); }
  }

  const ultima = [...items].sort((a, b) => +new Date(b.data) - +new Date(a.data))[0];

  return (
    <Screen title="Atividade física">
      <View style={{ alignSelf: "flex-start", flexDirection: "row", gap: 6, alignItems: "center", backgroundColor: COLORS.sage, borderWidth: 1.5, borderColor: COLORS.ink, borderRadius: 12, paddingHorizontal: 10, paddingVertical: 5 }}>
        <Ionicons name="calendar-outline" size={14} color={COLORS.ink} /><Text style={{ fontWeight: "800", fontSize: 12 }}>Hoje, {hoje.getDate()} {mesCurto(hoje)}</Text>
      </View>

      <Card style={{ gap: 10 }}>
        <View style={{ flexDirection: "row", alignItems: "center", gap: 6 }}><Ionicons name="pulse" size={16} color={COLORS.orange} /><Text style={{ fontWeight: "800" }}>Escolha uma atividade</Text></View>
        {TIPOS.map(([valor, rotulo, icone]) => {
          const sel = tipo === valor;
          return (
            <Pressable key={valor} disabled={running} onPress={() => setTipo(valor)} accessibilityRole="radio" accessibilityState={{ selected: sel, disabled: running }} style={{ flexDirection: "row", alignItems: "center", gap: 12, borderWidth: 1.5, borderColor: COLORS.ink, borderRadius: 14, padding: 12, backgroundColor: sel ? COLORS.soft : "#FFFFFF", opacity: running && !sel ? 0.5 : 1 }}>
              <View style={{ width: 38, height: 38, borderRadius: 10, backgroundColor: COLORS.soft, alignItems: "center", justifyContent: "center" }}><Ionicons name={icone} size={20} color={COLORS.orange} /></View>
              <Text style={{ flex: 1, fontWeight: "800", fontSize: 15 }}>{rotulo}</Text>
              <View style={{ width: 24, height: 24, borderRadius: 12, borderWidth: 1.5, borderColor: COLORS.ink, backgroundColor: sel ? COLORS.orange : "#FFFFFF", alignItems: "center", justifyContent: "center" }}>{sel ? <Ionicons name="checkmark" size={15} color={COLORS.ink} /> : null}</View>
            </Pressable>
          );
        })}
      </Card>

      <Card style={{ gap: 12 }}>
        <View style={{ flexDirection: "row", justifyContent: "space-between", alignItems: "center" }}>
          <View style={{ flexDirection: "row", alignItems: "center", gap: 6 }}><Ionicons name="pulse" size={16} color={COLORS.orange} /><Text style={{ fontWeight: "800" }}>{running ? (paused ? "Atividade pausada" : "Em movimento") : "Pronta para iniciar"}</Text></View>
          <View style={{ backgroundColor: COLORS.soft, borderWidth: 1.5, borderColor: COLORS.ink, borderRadius: 12, paddingHorizontal: 10, paddingVertical: 3 }}><Text style={{ fontWeight: "800", fontSize: 12 }}>{nomeDe(tipo)}</Text></View>
        </View>
        <View accessibilityRole="timer" accessibilityLabel={`Cronômetro ${formatado}`} style={{ borderWidth: 1.5, borderColor: COLORS.ink, borderRadius: 16, paddingVertical: 14, alignItems: "center" }}>
          <Text style={{ fontSize: 12, fontWeight: "700", color: COLORS.muted }}>Cronômetro</Text>
          <Text style={{ fontSize: 56, fontWeight: "900", color: COLORS.ink }}>{formatado}</Text>
        </View>
        {!running ? <Button title="Iniciar atividade" onPress={() => { setRunning(true); setPaused(false); }} /> : <Button title="Iniciar atividade" onPress={() => {}} disabled />}
        <Button title={paused ? "Continuar" : "Pausar"} secondary icon={paused ? "play" : "pause"} disabled={!running} onPress={() => setPaused((v) => !v)} />
        <Button title={busy ? "Salvando..." : "Finalizar"} secondary icon="checkmark-circle-outline" disabled={!running || busy} onPress={finalizar} />
      </Card>

      <Card color={COLORS.sage} style={{ gap: 8 }}>
        <View style={{ flexDirection: "row", justifyContent: "space-between", alignItems: "center" }}>
          <View style={{ flexDirection: "row", alignItems: "center", gap: 6 }}><Ionicons name="pulse" size={16} color={COLORS.orange} /><Text style={{ fontWeight: "800" }}>Última atividade concluída</Text></View>
          {ultima ? <View style={{ backgroundColor: COLORS.yellow, borderWidth: 1.5, borderColor: COLORS.ink, borderRadius: 12, paddingHorizontal: 10, paddingVertical: 3 }}><Text style={{ fontWeight: "800", fontSize: 12 }}>Concluída</Text></View> : null}
        </View>
        {ultima ? (
          <View style={{ flexDirection: "row", alignItems: "center", gap: 12, backgroundColor: COLORS.cream, borderWidth: 1.5, borderColor: COLORS.ink, borderRadius: 14, padding: 12 }}>
            <View style={{ width: 36, height: 36, borderRadius: 10, backgroundColor: COLORS.yellow, alignItems: "center", justifyContent: "center" }}><Ionicons name="timer-outline" size={20} color={COLORS.ink} /></View>
            <View style={{ flex: 1 }}><Text style={{ fontWeight: "900" }}>{nomeDe(ultima.tipo)}</Text><Text style={{ fontSize: 12 }}>às {hhmm(new Date(ultima.data))} · {ultima.duracaoMin} min</Text></View>
            <View style={{ alignItems: "flex-end" }}><Text style={{ fontSize: 11, color: COLORS.muted }}>Pontos</Text><Text style={{ fontSize: 12, fontWeight: "800" }}>Ainda não registrados</Text></View>
          </View>
        ) : <Text>Nenhuma atividade concluída ainda. Comece com uma pausa ativa!</Text>}
      </Card>
    </Screen>
  );
}
