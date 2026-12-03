import { useState } from "react";
import { View } from "react-native";
import { Text } from "@/components/AppText";
import { Ionicons } from "@expo/vector-icons";
import { router } from "expo-router";
import { AuthLayout, Button, Field, LinkText } from "@/components/Ui";
import { COLORS } from "@/constants/config";
import { useSession } from "@/context/SessionContext";
import { emailValido } from "@/utils/format";

export default function Login() {
  const { login } = useSession();
  const [email, setEmail] = useState("");
  const [senha, setSenha] = useState("");
  const [erros, setErros] = useState<{ email?: string; senha?: string; geral?: string }>({});
  const [busy, setBusy] = useState(false);
  const temErro = Boolean(erros.email || erros.senha || erros.geral);

  async function go() {
    const novos: typeof erros = {};
    if (!emailValido(email)) novos.email = "Digite um e-mail completo, como ana@exemplo.com.";
    if (!senha) novos.senha = "Preencha sua senha para entrar.";
    if (novos.email || novos.senha) {
      setErros({ ...novos, geral: novos.email && novos.senha ? "Corrija o e-mail e preencha a senha para tentar novamente." : "Corrija o campo abaixo para tentar novamente." });
      return;
    }
    try {
      setBusy(true);
      setErros({});
      const usuario = await login(email.trim().toLowerCase(), senha);
      router.replace(usuario?.perfil?.objetivo ? "/home" : "/onboarding");
    } catch (e) {
      setErros({ geral: e instanceof Error ? e.message : "Confira seus dados e tente novamente." });
    } finally {
      setBusy(false);
    }
  }

  return (
    <AuthLayout
      title={"É bom ter\nvocê de volta!"}
      subtitle="Entre com seu e-mail e senha"
      onBack={() => (router.canGoBack() ? router.back() : router.replace("/"))}
      footer={
        <View style={{ gap: 14 }}>
          <Button title={busy ? "Entrando..." : temErro ? "Tentar novamente" : "Entrar"} onPress={go} disabled={busy} />
          <View style={{ flexDirection: "row", justifyContent: "center", gap: 6, marginTop: 10 }}>
            <Text style={{ color: COLORS.muted }}>Ainda não tem conta?</Text>
            <LinkText align="center" onPress={() => router.replace("/cadastro")}>Criar conta</LinkText>
          </View>
        </View>
      }
    >
      <Text style={{ fontSize: 11, fontWeight: "800", color: COLORS.muted, letterSpacing: 0.5 }}>SUA CONTA</Text>
      {erros.geral ? (
        <View accessibilityRole="alert" style={{ flexDirection: "row", gap: 10, backgroundColor: "#FEE4E2", borderWidth: 1.5, borderColor: COLORS.danger, borderRadius: 14, padding: 12 }}>
          <Ionicons name="alert-circle-outline" size={20} color={COLORS.danger} />
          <View style={{ flex: 1 }}>
            <Text style={{ color: COLORS.danger, fontWeight: "800" }}>{erros.email || erros.senha ? "Confira os campos abaixo" : "Não foi possível entrar"}</Text>
            <Text style={{ color: COLORS.danger, fontSize: 13 }}>{erros.geral}</Text>
          </View>
        </View>
      ) : null}
      <Field label="E-mail" value={email} onChangeText={(v) => { setEmail(v); setErros({}); }} placeholder="voce@exemplo.com" keyboardType="email-address" autoCapitalize="none" autoCorrect={false} erro={erros.email} />
      <Field label="Senha" value={senha} onChangeText={(v) => { setSenha(v); setErros({}); }} secure placeholder="Digite sua senha" autoCapitalize="none" erro={erros.senha} />
      <LinkText onPress={() => router.push("/esqueci-senha" as any)}>Esqueci minha senha</LinkText>
    </AuthLayout>
  );
}
