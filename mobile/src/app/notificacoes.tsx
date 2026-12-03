import { useEffect, useState } from "react";
import { Alert, Pressable, ScrollView, View } from "react-native";
import { Text } from "@/components/AppText";
import * as Notifications from "expo-notifications";
import { api } from "@/services/api";
import { Button, Card, Field, NavBar, Section, SwitchRow, Title, TopBar } from "@/components/Ui";
import { COLORS } from "@/constants/config";
import { useSession } from "@/context/SessionContext";
import { agendar, cancelar, cancelarTodos, permitir, sincronizar } from "@/services/lembretes";
import type { Lembrete } from "@/types/kinetic";

Notifications.setNotificationHandler({ handleNotification: async () => ({ shouldShowAlert: true, shouldShowBanner: true, shouldShowList: true, shouldPlaySound: false, shouldSetBadge: false }) });
const HORARIO = /^([01]\d|2[0-3]):[0-5]\d$/;

export default function Notificacoes() {
  const { user, refresh } = useSession();
  const [items, setItems] = useState<Lembrete[]>([]);
  const [ligado, setLigado] = useState(user?.configuracoes?.notificacoes ?? true);
  const [titulo, setTitulo] = useState("Pausa de movimento");
  const [mensagem, setMensagem] = useState("Levante e movimente-se por alguns minutos.");
  const [horario, setHorario] = useState("10:30");
  const [busy, setBusy] = useState(false);

  useEffect(() => {
    api<Lembrete[]>("GET", "/notificacoes/lembretes").then((l) => { setItems(l); sincronizar(l, ligado).catch(() => {}); }).catch(() => Alert.alert("Erro", "Não foi possível carregar seus lembretes."));
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  async function alternarGeral(valor: boolean) {
    if (valor && !(await permitir())) return Alert.alert("Permissão necessária", "Ative as notificações do Kinetic nas configurações do dispositivo.");
    setLigado(valor);
    try {
      await api("PATCH", "/perfil", { configuracoes: { notificacoes: valor } });
      await refresh();
      if (valor) await sincronizar(items, true); else await cancelarTodos();
    } catch {
      setLigado(!valor);
      Alert.alert("Erro", "Não foi possível atualizar suas notificações.");
    }
  }

  async function criar() {
    if (!titulo.trim() || !HORARIO.test(horario)) return Alert.alert("Lembrete inválido", "Informe um título e um horário no formato HH:MM.");
    try {
      setBusy(true);
      if (ligado && !(await permitir())) return Alert.alert("Permissão necessária", "Ative as notificações do Kinetic nas configurações do dispositivo.");
      const novo = await api<Lembrete>("POST", "/notificacoes/lembretes", { titulo: titulo.trim(), mensagem, horario, tipo: "pausa", ativo: true });
      if (ligado) await agendar(novo);
      setItems((c) => [novo, ...c]);
      Alert.alert("Lembrete criado", ligado ? `Você será lembrado todos os dias às ${horario}.` : "Ative as notificações para receber o aviso.");
    } catch (e) {
      Alert.alert("Erro", e instanceof Error ? e.message : "Não foi possível criar o lembrete.");
    } finally { setBusy(false); }
  }

  async function alternar(item: Lembrete, valor: boolean) {
    try {
      const atualizado = await api<Lembrete>("PATCH", `/notificacoes/lembretes/${item._id}`, { ativo: valor });
      setItems((c) => c.map((x) => (x._id === item._id ? atualizado : x)));
      if (valor && ligado) await agendar(atualizado); else await cancelar(item._id);
    } catch { Alert.alert("Erro", "Não foi possível atualizar o lembrete."); }
  }

  function excluir(item: Lembrete) {
    Alert.alert("Excluir lembrete", `Excluir "${item.titulo}"?`, [
      { text: "Cancelar", style: "cancel" },
      { text: "Excluir", style: "destructive", onPress: async () => {
        try { await api("DELETE", `/notificacoes/lembretes/${item._id}`); await cancelar(item._id); setItems((c) => c.filter((x) => x._id !== item._id)); }
        catch { Alert.alert("Erro", "Não foi possível excluir o lembrete."); }
      } },
    ]);
  }

  return (
    <View style={{ flex: 1, backgroundColor: COLORS.cream }}>
      <TopBar />
      <ScrollView contentContainerStyle={{ padding: 20, paddingTop: 8, gap: 16 }} keyboardShouldPersistTaps="handled">
        <Title>Lembretes</Title>
        <Card color={COLORS.yellow}>
          <Text style={{ fontWeight: "900", fontSize: 20 }}>Pausa também é progresso</Text>
          <Text>Crie lembretes claros para interromper longos períodos sentado ou diante da tela.</Text>
        </Card>
        <Card><SwitchRow title="Receber lembretes" description="Desative para silenciar todos os avisos neste aparelho." value={ligado} onValueChange={alternarGeral} /></Card>
        <Section title="Novo lembrete">
          <Field label="Título" value={titulo} onChangeText={setTitulo} />
          <Field label="Mensagem" value={mensagem} onChangeText={setMensagem} multiline />
          <Field label="Horário" value={horario} onChangeText={setHorario} placeholder="HH:MM" keyboardType="numbers-and-punctuation" maxLength={5} />
          <Button title={busy ? "Salvando..." : "Criar lembrete"} onPress={criar} disabled={busy} />
        </Section>
        <Section title="Seus lembretes">
          {items.length === 0 ? <Text style={{ color: COLORS.muted }}>Você ainda não criou lembretes.</Text> : null}
          {items.map((item) => (
            <Card key={item._id} color={COLORS.sage}>
              <SwitchRow title={`${item.titulo} · ${item.horario}`} description={item.mensagem} value={item.ativo} onValueChange={(v) => alternar(item, v)} />
              <Pressable onPress={() => excluir(item)} accessibilityRole="button" accessibilityLabel={`Excluir lembrete ${item.titulo}`} style={{ alignSelf: "flex-end" }}><Text style={{ color: COLORS.danger, fontWeight: "800" }}>Excluir</Text></Pressable>
            </Card>
          ))}
        </Section>
      </ScrollView>
      <NavBar />
    </View>
  );
}
