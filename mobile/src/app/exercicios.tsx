import { useEffect, useMemo, useState } from "react";
import { ActivityIndicator, Alert, Pressable, ScrollView, TextInput, View } from "react-native";
import { router } from "expo-router";
import { Ionicons } from "@expo/vector-icons";
import { Text } from "@/components/AppText";
import { Button, Card, NavBar, Title, TopBar } from "@/components/Ui";
import { COLORS } from "@/constants/config";
import { api } from "@/services/api";
import type { Exercicio, RespostaExercicios } from "@/types/kinetic";

const CATEGORIAS: [string, string][] = [
  ["todos", "Todos"],
  ["aerobico", "Aeróbico"],
  ["forca", "Força"],
  ["alongamento", "Alongamento"],
  ["mobilidade", "Mobilidade"],
  ["equilibrio", "Equilíbrio"],
  ["respiracao", "Respiração"],
  ["descanso", "Pausa"]
];

const POSICOES: Record<string, string> = { em_pe: "em pé", sentado: "sentado", deitado: "deitado" };
const IMPACTOS: Record<string, string> = { baixo: "baixo impacto", medio: "impacto moderado", alto: "alto impacto" };
const NIVEIS: Record<string, string> = { iniciante: "iniciante", intermediario: "intermediário", avancado: "avançado" };

function Etiqueta({ children, destaque = false }: { children: string; destaque?: boolean }) {
  return <View style={{ borderWidth: 1, borderColor: COLORS.ink, borderRadius: 999, paddingHorizontal: 10, paddingVertical: 5, backgroundColor: destaque ? COLORS.yellow : COLORS.cream }}><Text style={{ fontSize: 12, fontWeight: "800" }}>{children}</Text></View>;
}

function ExercicioCard({ item }: { item: Exercicio }) {
  return (
    <Card color={item.impacto === "baixo" ? "#F7FBEE" : COLORS.card}>
      <View style={{ flexDirection: "row", justifyContent: "space-between", gap: 12, alignItems: "flex-start" }}>
        <Text style={{ flex: 1, fontWeight: "900", fontSize: 19 }}>{item.nome}</Text>
        <Ionicons name="checkmark-circle" size={25} color={COLORS.cyan} accessibilityLabel="Compatível com o perfil" />
      </View>
      <Text style={{ color: COLORS.ink }}>{item.descricoes}</Text>
      <View style={{ flexDirection: "row", flexWrap: "wrap", gap: 6 }}>
        <Etiqueta>{`${item.duracaoMin} min`}</Etiqueta>
        <Etiqueta>{IMPACTOS[item.impacto] || item.impacto}</Etiqueta>
        <Etiqueta>{POSICOES[item.posicao] || item.posicao}</Etiqueta>
        <Etiqueta>{NIVEIS[item.nivel] || item.nivel}</Etiqueta>
      </View>
      <Text style={{ color: COLORS.muted, fontSize: 13 }}>{item.compatibilidade}</Text>
      {item.dicaAdaptacao?.map((dica, index) => <Text key={`${item.nome}-dica-${index}`} style={{ color: COLORS.muted, fontSize: 13 }}>Adaptação: {dica}</Text>)}
      <Button title="Registrar atividade" secondary onPress={() => router.push("/atividades")} />
    </Card>
  );
}

export default function Exercicios() {
  const [data, setData] = useState<RespostaExercicios | null>(null);
  const [categoria, setCategoria] = useState("todos");
  const [busca, setBusca] = useState("");
  const [carregando, setCarregando] = useState(true);

  async function carregar() {
    try {
      setCarregando(true);
      setData(await api<RespostaExercicios>("GET", "/exercicios"));
    } catch (error) {
      Alert.alert("Não foi possível carregar", error instanceof Error ? error.message : "Tente novamente em instantes.");
    } finally {
      setCarregando(false);
    }
  }

  useEffect(() => { carregar(); }, []);

  const itens = useMemo(() => {
    const termo = busca.trim().toLocaleLowerCase();
    return (data?.itens || []).filter((item) => (categoria === "todos" || item.categoria === categoria) && (!termo || `${item.nome} ${item.descricoes}`.toLocaleLowerCase().includes(termo)));
  }, [busca, categoria, data]);

  return (
    <View style={{ flex: 1, backgroundColor: COLORS.cream }}>
      <TopBar />
      <ScrollView contentContainerStyle={{ padding: 20, paddingTop: 8, gap: 16 }} keyboardShouldPersistTaps="handled">
        <Title>Exercícios</Title>
        <Card color={COLORS.cyan}>
          <Text style={{ fontWeight: "900", fontSize: 20 }}>Movimento seguro para você</Text>
          <Text>{data?.observacao || "Carregando os exercícios compatíveis com o seu perfil."}</Text>
          {data ? <Text style={{ fontWeight: "800" }}>{data.total} opções encontradas · nível {NIVEIS[data.nivel] || data.nivel}</Text> : null}
          <Pressable onPress={() => router.push("/acessibilidade")} accessibilityRole="link" style={{ alignSelf: "flex-start" }}><Text style={{ color: COLORS.ink, fontWeight: "900", textDecorationLine: "underline" }}>Atualizar condições e acessibilidade</Text></Pressable>
        </Card>

        {data?.recomendacoes?.length ? <View style={{ gap: 10 }}><View style={{ flexDirection: "row", alignItems: "center", justifyContent: "space-between" }}><Text accessibilityRole="header" style={{ fontSize: 21, fontWeight: "900", color: COLORS.ink }}>Recomendados para você</Text><Ionicons name="sparkles-outline" size={22} color={COLORS.orange} /></View><Text style={{ color: COLORS.muted }}>Sugestões escolhidas pelo seu objetivo, nível e condições informadas.</Text>{data.recomendacoes.map((item) => <ExercicioCard key={`recomendado-${item._id || item.nome}`} item={item} />)}</View> : null}

        <View style={{ gap: 6 }}>
          <Text style={{ fontWeight: "800", fontSize: 15 }}>Buscar exercício</Text>
          <TextInput value={busca} onChangeText={setBusca} placeholder="Ex.: alongamento, cadeira..." placeholderTextColor={COLORS.muted} accessibilityLabel="Buscar exercício" style={{ borderWidth: 1.5, borderColor: COLORS.ink, borderRadius: 14, backgroundColor: "#FFFFFF", padding: 14, color: COLORS.ink, fontSize: 15 }} />
        </View>

        <View style={{ gap: 8 }}>
          <Text style={{ fontWeight: "800", fontSize: 15 }}>Filtrar por categoria</Text>
          <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={{ gap: 8 }}>
            {CATEGORIAS.map(([valor, label]) => <Pressable key={valor} onPress={() => setCategoria(valor)} accessibilityRole="radio" accessibilityState={{ selected: categoria === valor }} style={{ borderWidth: 1.5, borderColor: COLORS.ink, borderRadius: 999, paddingVertical: 9, paddingHorizontal: 13, backgroundColor: categoria === valor ? COLORS.yellow : "#FFFFFF" }}><Text style={{ fontWeight: categoria === valor ? "900" : "700" }}>{label}</Text></Pressable>)}
          </ScrollView>
        </View>

        {!carregando ? <Text accessibilityRole="header" style={{ fontSize: 21, fontWeight: "900", color: COLORS.ink }}>Todos os exercícios compatíveis</Text> : null}
        {carregando ? <ActivityIndicator color={COLORS.ink} accessibilityLabel="Carregando exercícios" /> : itens.length ? itens.map((item) => <ExercicioCard key={item._id || item.nome} item={item} />) : <Card><Text style={{ fontWeight: "800" }}>Nenhum exercício corresponde a esse filtro.</Text><Text>Tente outra categoria ou atualize suas condições no perfil.</Text></Card>}
      </ScrollView>
      <NavBar />
    </View>
  );
}
