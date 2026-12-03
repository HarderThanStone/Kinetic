import { useState } from "react";
import { Alert } from "react-native";
import { Text } from "@/components/AppText";
import { router } from "expo-router";
import { api } from "@/services/api";
import { AuthLayout, Button, Field } from "@/components/Ui";
import { COLORS } from "@/constants/config";
import { emailValido, maskTelefone } from "@/utils/format";

export default function EsqueciSenha() {
  const [email, setEmail] = useState("");
  const [telefone, setTelefone] = useState("");
  const [senha, setSenha] = useState("");
  const [confirma, setConfirma] = useState("");
  const [erros, setErros] = useState<Record<string, string>>({});
  const [busy, setBusy] = useState(false);

  async function go() {
    const n: Record<string, string> = {};
    if (!emailValido(email)) n.email = "Digite um e-mail completo, como ana@exemplo.com.";
    if (telefone.replace(/\D/g, "").length < 10) n.telefone = "Informe o telefone cadastrado, com DDD.";
    if (senha.length < 8) n.senha = "A nova senha deve ter pelo menos 8 caracteres.";
    if (confirma !== senha) n.confirma = "As senhas não são iguais.";
    setErros(n);
    if (Object.keys(n).length) return;
    try {
      setBusy(true);
      await api("POST", "/auth/redefinir-senha", { email: email.trim().toLowerCase(), telefone: telefone.replace(/\D/g, ""), novaSenha: senha });
      Alert.alert("Senha redefinida", "Agora entre com a nova senha.");
      router.replace("/login");
    } catch (e) {
      Alert.alert("Não foi possível redefinir", e instanceof Error ? e.message : "Confira os dados e tente novamente.");
    } finally {
      setBusy(false);
    }
  }

  return (
    <AuthLayout title={"Vamos recuperar\nsua senha"} subtitle="Confirme seus dados cadastrados" onBack={() => (router.canGoBack() ? router.back() : router.replace("/login"))} footer={<Button title={busy ? "Salvando..." : "Redefinir senha"} onPress={go} disabled={busy} />}>
      <Text style={{ fontSize: 11, fontWeight: "800", color: COLORS.muted, letterSpacing: 0.5 }}>CONFIRMAÇÃO DE IDENTIDADE</Text>
      <Field label="E-mail" value={email} onChangeText={setEmail} placeholder="voce@exemplo.com" keyboardType="email-address" autoCapitalize="none" autoCorrect={false} erro={erros.email} />
      <Field label="Telefone cadastrado" value={telefone} onChangeText={(v) => setTelefone(maskTelefone(v))} placeholder="(00) 00000-0000" keyboardType="phone-pad" erro={erros.telefone} />
      <Field label="Nova senha" value={senha} onChangeText={setSenha} secure placeholder="Mínimo de 8 caracteres" autoCapitalize="none" erro={erros.senha} />
      <Field label="Confirmar nova senha" value={confirma} onChangeText={setConfirma} secure placeholder="Repita a nova senha" autoCapitalize="none" erro={erros.confirma} />
    </AuthLayout>
  );
}
