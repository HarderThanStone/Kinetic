import { useState } from "react";
import { Alert } from "react-native";
import { Text } from "@/components/AppText";
import { router } from "expo-router";
import { api } from "@/services/api";
import { AuthLayout, Button, Choice, Stepper } from "@/components/Ui";
import { COLORS } from "@/constants/config";
import { useSession } from "@/context/SessionContext";

const CONDICOES: [string, string][] = [["daltonismo", "Daltonismo"], ["baixa_visao", "Baixa visão"], ["fisica", "Deficiência física"], ["outra", "Outra condição especial"]];
const DALTONISMO = ["Protanopia", "Deuteranopia", "Tritanopia", "Acromatopsia"];
const FISICA = ["Paraplegia", "Tetraplegia", "Hemiplegia", "Paralisia cerebral", "Mobilidade reduzida", "Nanismo", "Outra deficiência física"];
const pergunta = { fontWeight: "800" as const, fontSize: 15, color: COLORS.ink };

export default function Onboarding() {
  const { user, refresh, logout } = useSession();
  const [etapa, setEtapa] = useState<2 | 3>(2);
  const [resposta, setResposta] = useState<"sim" | "nao" | "nao_informar" | null>(null);
  const [marcadas, setMarcadas] = useState<string[]>([]);
  const [daltonismo, setDaltonismo] = useState<string | null>(null);
  const [fisica, setFisica] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);

  const sim = resposta === "sim";
  const temDalt = sim && marcadas.includes("daltonismo");
  const temFis = sim && marcadas.includes("fisica");
  const precisaDetalhes = temDalt || temFis;

  function alternar(id: string) {
    setMarcadas((c) => (c.includes(id) ? c.filter((i) => i !== id) : [...c, id]));
  }

  async function finalizar() {
    const deficiencias: string[] = [];
    const notas: string[] = [];
    if (sim) {
      if (temDalt) { deficiencias.push("visual"); notas.push(`Daltonismo: ${daltonismo}`); }
      if (marcadas.includes("baixa_visao")) { if (!deficiencias.includes("visual")) deficiencias.push("visual"); notas.push("Baixa visão"); }
      if (temFis) { deficiencias.push("fisica"); notas.push(`Deficiência física: ${fisica}`); }
      if (marcadas.includes("outra")) notas.push("Outra condição especial");
    }
    try {
      setBusy(true);
      await api("PUT", "/perfil/condicoes", { deficiencias, restricoes: user?.condicoes?.restricoes ?? [], observacoes: notas.join("; ") });
      await api("PATCH", "/perfil", { perfil: { objetivo: user?.perfil?.objetivo || "reduzir_sedentarismo", nivel: user?.perfil?.nivel || "iniciante" } });
      await refresh();
      router.replace("/home");
    } catch (e) {
      Alert.alert("Não foi possível salvar", e instanceof Error ? e.message : "Confira os dados e tente novamente.");
    } finally {
      setBusy(false);
    }
  }

  function continuar() {
    if (etapa === 2) {
      if (!resposta) return Alert.alert("Escolha uma opção", "Informe se você tem alguma deficiência ou condição especial.");
      if (sim && !marcadas.length) return Alert.alert("Escolha uma opção", "Marque o que se aplica a você.");
      if (precisaDetalhes) return setEtapa(3);
      return finalizar();
    }
    if ((temDalt && !daltonismo) || (temFis && !fisica)) return Alert.alert("Escolha uma opção", "Selecione uma opção para continuar.");
    return finalizar();
  }

  async function voltarEtapa() {
    if (etapa === 3) return setEtapa(2);
    await logout();
    router.replace("/");
  }

  const titulo = etapa === 2 ? "No seu ritmo\nsempre!" : temFis ? "Do seu\njeito" : "Nos conte mais\nsobre você!";
  const rotuloBotao = busy ? "Salvando..." : etapa === 2 && precisaDetalhes ? "Continuar" : "Finalizar perfil";

  return (
    <AuthLayout title={titulo} onBack={voltarEtapa} showMark={etapa === 2 || temFis} footer={<Button title={rotuloBotao} onPress={continuar} disabled={busy} />}>
      <Stepper label={etapa === 2 ? "Acessibilidade" : "Detalhes"} atual={etapa} />
      {etapa === 2 ? (
        <>
          <Text style={pergunta}>Tem alguma deficiência ou condição especial?</Text>
          <Choice title="Sim" selected={resposta === "sim"} onPress={() => setResposta("sim")} />
          <Choice title="Não" selected={resposta === "nao"} onPress={() => setResposta("nao")} />
          <Choice title="Prefiro não informar" selected={resposta === "nao_informar"} onPress={() => setResposta("nao_informar")} />
          {sim ? (
            <>
              <Text style={[pergunta, { marginTop: 6 }]}>O que se aplica a você?</Text>
              {CONDICOES.map(([id, rotulo]) => <Choice key={id} kind="checkbox" title={rotulo} selected={marcadas.includes(id)} onPress={() => alternar(id)} />)}
            </>
          ) : null}
        </>
      ) : (
        <>
          {temDalt ? (
            <>
              <Text style={pergunta}>Qual é o tipo de daltonismo?</Text>
              {DALTONISMO.map((o) => <Choice key={o} title={o} selected={daltonismo === o} onPress={() => setDaltonismo(o)} />)}
            </>
          ) : null}
          {temFis ? (
            <>
              <Text style={[pergunta, temDalt ? { marginTop: 10 } : null]}>Qual é o tipo da sua deficiência física?</Text>
              {FISICA.map((o) => <Choice key={o} title={o} selected={fisica === o} onPress={() => setFisica(o)} />)}
            </>
          ) : null}
        </>
      )}
    </AuthLayout>
  );
}
