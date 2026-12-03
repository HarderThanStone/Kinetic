import { useEffect, useState } from "react";
import { Alert, ScrollView, View } from "react-native";
import { Text } from "@/components/AppText";
import { api } from "@/services/api";
import { Button, Card, Choice, Field, NavBar, Section, SwitchRow, Title, TopBar } from "@/components/Ui";
import { COLORS } from "@/constants/config";
import { useSession } from "@/context/SessionContext";
import { DEFICIENCIAS_ROTULO, rotulo } from "@/constants/opcoes";
import type { Acessibilidade as Prefs } from "@/types/kinetic";

const DEFICIENCIAS = ["fisica", "visual", "auditiva", "intelectual", "multipla"];
const RESTRICOES = ["joelho", "coluna", "ombro", "cardiaca", "respiratoria", "pressao_alta", "diabetes", "gestacao", "osteoporose", "equilibrio_reduzido"];
const PREFERENCIAS: [keyof Prefs, string, string][] = [
  ["fonteMaior", "Fonte maior", "Aumenta o tamanho dos textos em todo o app."],
  ["altoContraste", "Alto contraste", "Reforça bordas e escurece textos de apoio."],
  ["leitorDeTela", "Leitor de tela", "Anuncia o nome de cada tela ao navegar (TalkBack/VoiceOver)."],
  ["reduzirAnimacoes", "Reduzir animações", "Remove as transições entre telas."],
];

export default function Acessibilidade() {
  const { user, refresh } = useSession();
  const [defs, setDefs] = useState<string[]>(user?.condicoes?.deficiencias || []);
  const [rests, setRests] = useState<string[]>(user?.condicoes?.restricoes || []);
  const [obs, setObs] = useState(user?.condicoes?.observacoes || "");
  const [prefs, setPrefs] = useState<Prefs>(user?.acessibilidade || {});
  const [busy, setBusy] = useState(false);

  useEffect(() => { setDefs(user?.condicoes?.deficiencias || []); setRests(user?.condicoes?.restricoes || []); setObs(user?.condicoes?.observacoes || ""); setPrefs(user?.acessibilidade || {}); }, [user]);

  const alternar = (lista: string[], set: (v: string[]) => void, v: string) => set(lista.includes(v) ? lista.filter((i) => i !== v) : [...lista, v]);

  async function salvar() {
    try {
      setBusy(true);
      await api("PUT", "/perfil/condicoes", { deficiencias: defs, restricoes: rests, observacoes: obs.trim() });
      await api("PATCH", "/perfil", { acessibilidade: prefs });
      await refresh();
      Alert.alert("Preferências salvas", "As adaptações já foram aplicadas ao app.");
    } catch (e) { Alert.alert("Erro", e instanceof Error ? e.message : "Não foi possível salvar."); } finally { setBusy(false); }
  }

  return (
    <View style={{ flex: 1, backgroundColor: COLORS.cream }}>
      <TopBar />
      <ScrollView contentContainerStyle={{ padding: 20, paddingTop: 8, gap: 16 }} keyboardShouldPersistTaps="handled">
        <Title>Acessibilidade e condições</Title>
        <Card color={COLORS.paleCyan}><Text>Essas informações adaptam as recomendações e a aparência do app ao seu jeito.</Text></Card>
        <Section title="Adaptações do app">
          <Card>{PREFERENCIAS.map(([chave, titulo, descricao]) => <SwitchRow key={chave} title={titulo} description={descricao} value={Boolean(prefs[chave])} onValueChange={(v) => setPrefs((p) => ({ ...p, [chave]: v }))} />)}</Card>
        </Section>
        <Section title="Condições">
          {DEFICIENCIAS.map((item) => <Choice key={item} kind="checkbox" title={DEFICIENCIAS_ROTULO[item]} selected={defs.includes(item)} onPress={() => alternar(defs, setDefs, item)} />)}
        </Section>
        <Section title="Restrições físicas">
          {RESTRICOES.map((item) => <Choice key={item} kind="checkbox" title={rotulo(item)} selected={rests.includes(item)} onPress={() => alternar(rests, setRests, item)} />)}
        </Section>
        <Field label="Observações" value={obs} onChangeText={setObs} multiline maxLength={500} placeholder="Algo que devemos considerar nas recomendações?" style={{ minHeight: 80, textAlignVertical: "top" }} />
        <Button title={busy ? "Salvando..." : "Salvar"} onPress={salvar} disabled={busy} />
      </ScrollView>
      <NavBar />
    </View>
  );
}
