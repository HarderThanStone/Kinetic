import { useEffect, useState } from "react";
import { Alert, ScrollView, View } from "react-native";
import { Text } from "@/components/AppText";
import { router } from "expo-router";
import { api } from "@/services/api";
import { Button, Card, NavBar, Section, Title, TopBar } from "@/components/Ui";
import { COLORS } from "@/constants/config";
import type { RespostaRecomendacoes } from "@/types/kinetic";

export default function Recomendacoes() {
  const [data, setData] = useState<RespostaRecomendacoes | null>(null);
  useEffect(() => { api<RespostaRecomendacoes>("GET", "/recomendacoes").then(setData).catch(() => Alert.alert("Erro", "Não foi possível carregar recomendações.")); }, []);
  return <View style={{ flex: 1, backgroundColor: COLORS.cream }}><TopBar /><ScrollView contentContainerStyle={{ padding: 20, paddingTop: 8, gap: 16 }}><Title>Recomendações</Title><Card color={COLORS.cyan}><Text style={{ fontWeight: "900", fontSize: 20 }}>Feitas para o seu ritmo</Text><Text>{data?.observacao || "Carregando recomendações compatíveis com seu perfil."}</Text><Text>Nível: {data?.nivel || "iniciante"}</Text></Card><Section title="Sugestões para hoje">{data?.itens?.map((item, index) => <Card key={`${item.nome}-${index}`} color={index === 0 ? COLORS.yellow : COLORS.card}><Text style={{ fontWeight: "900", fontSize: 18 }}>{item.nome}</Text><Text>{item.descricoes}</Text><Text>{item.duracaoMin} min · impacto {item.impacto} · posição {item.posicao}</Text>{item.dicaAdaptacao?.map((tip, tipIndex) => <Text key={tipIndex} style={{ color: COLORS.muted }}>Adaptação: {tip}</Text>)}<Button title="Registrar esta atividade" secondary onPress={() => router.push("/atividades")} /></Card>) || <Card><Text>Nenhuma recomendação disponível. Complete seu perfil para personalizar essa área.</Text></Card>}</Section></ScrollView><NavBar /></View>;
}
