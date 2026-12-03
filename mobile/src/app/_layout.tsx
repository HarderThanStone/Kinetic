import { useEffect } from "react";
import { AccessibilityInfo } from "react-native";
import { Stack, router, useSegments } from "expo-router";
import { StatusBar } from "expo-status-bar";
import { SessionProvider, useSession } from "@/context/SessionContext";
import { useAcess } from "@/hooks/use-acess";

const PUBLICAS = ["", "login", "cadastro", "esqueci-senha"];
const TITULOS: Record<string, string> = {
  home: "Início", atividades: "Atividade física", metas: "Metas e rotina", historico: "Histórico e evolução", perfil: "Perfil",
  login: "Entrar", cadastro: "Criar conta", onboarding: "Acessibilidade", "esqueci-senha": "Esqueci minha senha", notificacoes: "Lembretes",
  recomendacoes: "Recomendações", exercicios: "Exercícios compatíveis", "tempo-tela": "Tempo de tela", seguranca: "Segurança da conta", acessibilidade: "Acessibilidade e condições",
};

function Guarda() {
  const { user, loading } = useSession();
  const { reduzirAnimacoes, leitorDeTela } = useAcess();
  const segmentos = useSegments() as string[];
  const rota = segmentos[0] ?? "";
  useEffect(() => {
    if (!loading && !user && !PUBLICAS.includes(rota)) router.replace("/");
  }, [loading, user, rota]);
  useEffect(() => {
    if (leitorDeTela && TITULOS[rota]) AccessibilityInfo.announceForAccessibility(`Tela ${TITULOS[rota]}`);
  }, [leitorDeTela, rota]);
  return <Stack screenOptions={{ headerShown: false, animation: reduzirAnimacoes ? "none" : "default" }} />;
}

export default function Layout() {
  return (
    <SessionProvider>
      <StatusBar style="dark" />
      <Guarda />
    </SessionProvider>
  );
}
