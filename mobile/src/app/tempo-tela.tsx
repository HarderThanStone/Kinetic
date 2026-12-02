import { useEffect, useState } from "react";
import { Alert, ScrollView, View } from "react-native";
import { Text } from "@/components/AppText";
import { api } from "@/services/api";
import { salvarMetaDiaria } from "@/services/metas";
import { Button, Card, Field, Section, SwitchRow, Title, TopBar } from "@/components/Ui";
import { COLORS } from "@/constants/config";
import { useSession } from "@/context/SessionContext";
import { duracao } from "@/utils/format";
import type { UsoTela } from "@/types/kinetic";

const hoje = () => new Date().toLocaleDateString("en-CA");
const inteiro = (v: string) => /^\d+$/.test(v.trim());

export default function TempoTela() {
  const { user, refresh } = useSession();
  const [minutos, setMinutos] = useState("");
  const [pausas, setPausas] = useState("0");
  const [duracaoPausas, setDuracaoPausas] = useState("");
  const [sedentario, setSedentario] = useState("");
  const [monitoramento, setMonitoramento] = useState(Boolean(user?.configuracoes?.monitoramentoDeTela));
  const [limite, setLimite] = useState(String(user?.configuracoes?.limiteDeTelaDiario || 240));
  const [registros, setRegistros] = useState<UsoTela[]>([]);

  useEffect(() => { api<UsoTela[]>("GET", "/tempo-tela").then(setRegistros).catch(() => {}); }, []);

  async function salvar() {
    if (!inteiro(minutos) || Number(minutos) > 1440 || !inteiro(pausas)) return Alert.alert("Dados inválidos", "Informe os minutos de tela (0 a 1440) e a quantidade de pausas.");
    if ((duracaoPausas && !inteiro(duracaoPausas)) || (sedentario && !inteiro(sedentario))) return Alert.alert("Dados inválidos", "Duração das pausas e tempo sedentário devem ser números inteiros de minutos.");
    try {
      const item = await api<UsoTela>("POST", "/tempo-tela", { dia: hoje(), minutos: Number(minutos), pausas: Number(pausas), ...(duracaoPausas ? { duracaoPausasMin: Number(duracaoPausas) } : {}), ...(sedentario ? { sedentarioMin: Number(sedentario) } : {}) });
      setRegistros((c) => [item, ...c.filter((x) => x.dia !== item.dia)]);
      setMinutos(""); setDuracaoPausas(""); setSedentario("");
      Alert.alert("Registro salvo", "O resumo do seu dia foi atualizado.");
    } catch (e) { Alert.alert("Erro", e instanceof Error ? e.message : "Falha ao salvar."); }
  }

  async function salvarConfig(valor: boolean, novoLimite = limite) {
    const lim = Number(novoLimite);
    if (!inteiro(novoLimite) || lim < 30 || lim > 1440) return Alert.alert("Limite inválido", "Informe um limite entre 30 e 1440 minutos.");
    setMonitoramento(valor);
    try {
      await api("PATCH", "/perfil", { configuracoes: { monitoramentoDeTela: valor, limiteDeTelaDiario: lim } });
      await salvarMetaDiaria("limite_tela", "Limite de tela", lim);
      await refresh();
    } catch { Alert.alert("Erro", "Não foi possível atualizar a configuração."); }
  }

  return (
    <View style={{ flex: 1, backgroundColor: COLORS.cream }}>
      <TopBar />
      <ScrollView contentContainerStyle={{ padding: 20, paddingTop: 8, gap: 16 }} keyboardShouldPersistTaps="handled">
        <Title>Tempo de tela</Title>
        <Card color={COLORS.cyan}><Text style={{ fontWeight: "900", fontSize: 20 }}>Acompanhe sem culpa</Text><Text>O sistema operacional pode oferecer dados mais precisos. Enquanto isso, você pode registrar seu dia manualmente.</Text></Card>
        <Card>
          <SwitchRow title="Monitoramento autorizado" description="Ativa o acompanhamento dentro dos recursos disponíveis no dispositivo." value={monitoramento} onValueChange={(v) => salvarConfig(v)} />
          <Field label="Limite diário em minutos" value={limite} onChangeText={setLimite} keyboardType="number-pad" />
          <Button title="Salvar limite" secondary onPress={() => salvarConfig(monitoramento)} icon={null} style={{ justifyContent: "center" }} />
        </Card>
        <Section title="Registrar hoje">
          <Field label="Tempo de tela (minutos)" value={minutos} onChangeText={setMinutos} keyboardType="number-pad" placeholder="Ex.: 100" />
          <Field label="Pausas feitas" value={pausas} onChangeText={setPausas} keyboardType="number-pad" />
          <Field label="Duração total das pausas (minutos)" value={duracaoPausas} onChangeText={setDuracaoPausas} keyboardType="number-pad" placeholder="Ex.: 6" />
          <Field label="Tempo sedentário (minutos)" value={sedentario} onChangeText={setSedentario} keyboardType="number-pad" placeholder="Tempo sentado/reclinado acordado" />
          <Button title="Salvar registro" onPress={salvar} />
        </Section>
        <Section title="Últimos registros">
          {registros.length === 0 ? <Text style={{ color: COLORS.muted }}>Nenhum registro ainda.</Text> : null}
          {registros.slice(0, 7).map((r) => (
            <Card key={r._id} color={COLORS.sage} style={{ gap: 2 }}>
              <Text style={{ fontWeight: "900" }}>{r.dia.split("-").reverse().join("/")}</Text>
              <Text>Tela: {duracao(r.minutos)} · Pausas: {r.pausas}{r.duracaoPausasMin ? ` (${r.duracaoPausasMin} min)` : ""}{r.sedentarioMin != null ? ` · Sedentário: ${duracao(r.sedentarioMin)}` : ""}</Text>
            </Card>
          ))}
        </Section>
      </ScrollView>
    </View>
  );
}
