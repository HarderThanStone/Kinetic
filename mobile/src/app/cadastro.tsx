import { useState } from "react";
import { Alert } from "react-native";
import { router } from "expo-router";
import { AuthLayout, Button, Field, Stepper } from "@/components/Ui";
import { useSession } from "@/context/SessionContext";
import { cadastro } from "@/services/api";
import { emailValido, maskTelefone } from "@/utils/format";

type Erros = Partial<Record<"nome" | "idade" | "email" | "telefone" | "senha", string>>;

export default function Cadastro() {
  const { login } = useSession();
  const [nome, setNome] = useState("");
  const [idade, setIdade] = useState("");
  const [email, setEmail] = useState("");
  const [telefone, setTelefone] = useState("");
  const [senha, setSenha] = useState("");
  const [erros, setErros] = useState<Erros>({});
  const [busy, setBusy] = useState(false);

  async function go() {
    const n: Erros = {};
    const idadeNum = Number(idade);
    if (!nome.trim()) n.nome = "Informe seu nome.";
    if (!/^\d+$/.test(idade) || idadeNum < 1 || idadeNum > 100) n.idade = "Informe uma idade entre 1 e 100 anos.";
    if (!emailValido(email)) n.email = "Digite um e-mail completo, como ana@exemplo.com.";
    if (telefone.replace(/\D/g, "").length < 10) n.telefone = "Informe o telefone com DDD.";
    if (senha.length < 8) n.senha = "A senha deve ter pelo menos 8 caracteres.";
    setErros(n);
    if (Object.keys(n).length) return;
    const emailFinal = email.trim().toLowerCase();
    try {
      setBusy(true);
      await cadastro(nome.trim(), emailFinal, telefone.replace(/\D/g, ""), idadeNum, senha);
    } catch (e) {
      setBusy(false);
      Alert.alert("Não foi possível criar a conta", e instanceof Error ? e.message : "Confira seus dados.");
      return;
    }
    try {
      await login(emailFinal, senha);
      router.replace("/onboarding");
    } catch {
      Alert.alert("Conta criada", "Agora entre com seus dados.");
      router.replace("/login");
    } finally {
      setBusy(false);
    }
  }

  return (
    <AuthLayout
      title={"Bem vindo ao\nKinetic"}
      subtitle="Coloque seus dados"
      onBack={() => (router.canGoBack() ? router.back() : router.replace("/"))}
      footer={<Button title={busy ? "Criando conta..." : "Continuar"} onPress={go} disabled={busy} />}
    >
      <Stepper label="Dados pessoais" atual={1} />
      <Field label="Nome" value={nome} onChangeText={setNome} placeholder="Como você se chama?" autoCapitalize="words" erro={erros.nome} />
      <Field label="Idade" value={idade} onChangeText={(v) => setIdade(v.replace(/\D/g, "").slice(0, 3))} placeholder="Sua idade" keyboardType="number-pad" erro={erros.idade} />
      <Field label="E-mail" value={email} onChangeText={setEmail} placeholder="voce@exemplo.com" keyboardType="email-address" autoCapitalize="none" autoCorrect={false} erro={erros.email} />
      <Field label="Telefone" value={telefone} onChangeText={(v) => setTelefone(maskTelefone(v))} placeholder="(00) 00000-0000" keyboardType="phone-pad" erro={erros.telefone} />
      <Field label="Senha" value={senha} onChangeText={setSenha} secure placeholder="Mínimo de 8 caracteres" autoCapitalize="none" erro={erros.senha} />
    </AuthLayout>
  );
}
