import { useState } from "react";
import { Alert, Pressable, View } from "react-native";
import { Text } from "@/components/AppText";
import { Ionicons } from "@expo/vector-icons";
import { router } from "expo-router";
import { api } from "@/services/api";
import { Button, Card, Choice, Field, Screen, type IconName } from "@/components/Ui";
import { COLORS } from "@/constants/config";
import { useSession } from "@/context/SessionContext";
import { DEFICIENCIAS_ROTULO, NIVEIS, OBJETIVOS, rotulo } from "@/constants/opcoes";
import { maskTelefone } from "@/utils/format";

function Dado({ label, valor }: { label: string; valor: string }) {
  return <View style={{ flex: 1, gap: 2 }}><Text style={{ fontSize: 11, color: COLORS.muted }}>{label}</Text><Text style={{ fontWeight: "800" }}>{valor}</Text></View>;
}

function Atalho({ icon, titulo, cor = "#FFFFFF", onPress }: { icon: IconName; titulo: string; cor?: string; onPress: () => void }) {
  return (
    <Pressable onPress={onPress} accessibilityRole="button" style={{ flexDirection: "row", alignItems: "center", gap: 12, backgroundColor: cor, borderWidth: 1.5, borderColor: COLORS.ink, borderRadius: 16, padding: 16 }}>
      <Ionicons name={icon} size={20} color={COLORS.ink} /><Text style={{ flex: 1, fontWeight: "900", fontSize: 16 }}>{titulo}</Text><Ionicons name="chevron-forward" size={18} color={COLORS.ink} />
    </Pressable>
  );
}

export default function Perfil() {
  const { user, refresh, logout } = useSession();
  const [editando, setEditando] = useState(false);
  const [nome, setNome] = useState(user?.nome || "");
  const [telefone, setTelefone] = useState(maskTelefone(user?.telefone || ""));
  const [idade, setIdade] = useState(user?.idade ? String(user.idade) : "");
  const [cidade, setCidade] = useState(user?.cidade || "");
  const [objetivo, setObjetivo] = useState(user?.perfil?.objetivo || "");
  const [nivel, setNivel] = useState(user?.perfil?.nivel || "");
  const [saving, setSaving] = useState(false);

  const iniciais = (user?.nome || "?").split(" ").filter(Boolean).map((p, i, a) => (i === 0 || i === a.length - 1 ? p[0] : "")).join("").toUpperCase();
  const defs = (user?.condicoes?.deficiencias || []).map((d) => DEFICIENCIAS_ROTULO[d] || rotulo(d));
  const rests = (user?.condicoes?.restricoes || []).map(rotulo);
  const ac = user?.acessibilidade;
  const recursos = [ac?.fonteMaior && "Fonte maior", ac?.altoContraste && "Alto contraste", ac?.leitorDeTela && "Leitor de tela", ac?.reduzirAnimacoes && "Menos animações"].filter(Boolean) as string[];

  function iniciarEdicao() {
    setNome(user?.nome || ""); setTelefone(maskTelefone(user?.telefone || "")); setIdade(user?.idade ? String(user.idade) : ""); setCidade(user?.cidade || "");
    setObjetivo(user?.perfil?.objetivo || ""); setNivel(user?.perfil?.nivel || ""); setEditando(true);
  }

  async function salvar() {
    if (!nome.trim() || !/^\d+$/.test(idade) || Number(idade) < 1 || Number(idade) > 100) return Alert.alert("Dados inválidos", "Informe nome e uma idade entre 1 e 100 anos.");
    if (telefone.replace(/\D/g, "").length < 10) return Alert.alert("Dados inválidos", "Informe o telefone com DDD.");
    try {
      setSaving(true);
      await api("PATCH", "/perfil", { nome: nome.trim(), telefone: telefone.replace(/\D/g, ""), idade: Number(idade), cidade: cidade.trim(), perfil: { ...(objetivo ? { objetivo } : {}), ...(nivel ? { nivel } : {}) } });
      await refresh();
      setEditando(false);
      Alert.alert("Perfil atualizado", "Suas informações foram salvas.");
    } catch (e) {
      Alert.alert("Erro", e instanceof Error ? e.message : "Não foi possível atualizar.");
    } finally { setSaving(false); }
  }

  return (
    <Screen onGear={() => router.push("/seguranca")}>
      <Card color={COLORS.sage} style={{ gap: 12 }}>
        <View style={{ flexDirection: "row", alignItems: "center", gap: 14 }}>
          <View style={{ width: 64, height: 64, borderRadius: 14, borderWidth: 1.5, borderColor: COLORS.ink, backgroundColor: COLORS.soft, alignItems: "center", justifyContent: "center" }}><Text style={{ fontSize: 22, fontWeight: "900" }}>{iniciais}</Text></View>
          <View style={{ flex: 1 }}>
            <Text accessibilityRole="header" style={{ fontSize: 20, fontWeight: "900" }}>{user?.nome}</Text>
            <Text style={{ fontSize: 12 }}>{user?.email}</Text>
            {user?.telefone ? <Text style={{ fontSize: 12 }}>{maskTelefone(user.telefone)}</Text> : null}
          </View>
        </View>
        <View style={{ flexDirection: "row" }}><Dado label="Idade" valor={user?.idade ? `${user.idade} anos` : "—"} /><Dado label="Cidade" valor={user?.cidade || "—"} /></View>
        {editando ? (
          <View style={{ gap: 12 }}>
            <Field label="Nome completo" value={nome} onChangeText={setNome} />
            <Field label="Telefone" value={telefone} onChangeText={(v) => setTelefone(maskTelefone(v))} keyboardType="phone-pad" />
            <Field label="Cidade" value={cidade} onChangeText={setCidade} placeholder="Ex.: São Paulo, SP" maxLength={80} />
            <Field label="Idade" value={idade} onChangeText={(v) => setIdade(v.replace(/\D/g, "").slice(0, 3))} keyboardType="number-pad" />
            <Text style={{ fontWeight: "800" }}>Objetivo</Text>
            {OBJETIVOS.map(([v, l]) => <Choice key={v} title={l} selected={objetivo === v} onPress={() => setObjetivo(v)} />)}
            <Text style={{ fontWeight: "800" }}>Nível atual</Text>
            {NIVEIS.map(([v, l]) => <Choice key={v} title={l} selected={nivel === v} onPress={() => setNivel(v)} />)}
            <Button title={saving ? "Salvando..." : "Salvar alterações"} onPress={salvar} disabled={saving} />
            <Button title="Cancelar" secondary icon={null} onPress={() => setEditando(false)} style={{ justifyContent: "center" }} />
          </View>
        ) : <Button title="Editar perfil" icon="pencil" onPress={iniciarEdicao} style={{ justifyContent: "center", gap: 8, flexDirection: "row-reverse" }} />}
      </Card>

      <Card color={COLORS.paleCyan} style={{ gap: 10 }}>
        <View style={{ flexDirection: "row", alignItems: "center", gap: 8 }}><Ionicons name="medkit-outline" size={18} color={COLORS.ink} /><Text style={{ fontWeight: "900", fontSize: 16 }}>Condições de saúde</Text></View>
        <Dado label="Condições médicas" valor={defs.length ? defs.join(", ") : "Nenhuma"} />
        <Dado label="Restrições físicas" valor={rests.length ? rests.join(", ") : "Nenhuma"} />
        <Dado label="Acessibilidade" valor={recursos.length ? recursos.join(", ") : "Não necessária"} />
        {user?.condicoes?.observacoes ? <Dado label="Observações" valor={user.condicoes.observacoes} /> : null}
        <Button title="Editar" onPress={() => router.push("/acessibilidade")} style={{ alignSelf: "flex-start", paddingVertical: 10, gap: 14 }} />
      </Card>

      <Card color={COLORS.paleCyan} style={{ gap: 10 }}>
        <View style={{ flexDirection: "row", alignItems: "center", gap: 8 }}><Ionicons name="body-outline" size={18} color={COLORS.ink} /><Text style={{ fontWeight: "900", fontSize: 16 }}>Perfil de atividade física</Text></View>
        <View style={{ flexDirection: "row", gap: 10 }}>
          <Dado label="Nível atual" valor={NIVEIS.find(([v]) => v === user?.perfil?.nivel)?.[1] || "—"} />
          <Dado label="Objetivo" valor={OBJETIVOS.find(([v]) => v === user?.perfil?.objetivo)?.[1] || "—"} />
        </View>
      </Card>

      <Atalho icon="notifications-outline" titulo="Notificações" onPress={() => router.push("/notificacoes")} />
      <Atalho icon="sparkles-outline" titulo="Recomendações" onPress={() => router.push("/recomendacoes")} />
      <Atalho icon="phone-portrait-outline" titulo="Tempo de tela" onPress={() => router.push("/tempo-tela")} />
      <Atalho icon="shield-checkmark-outline" titulo="Segurança da conta" cor={COLORS.pink} onPress={() => router.push("/seguranca")} />
      <Button title="Sair da conta" secondary icon="log-out-outline" onPress={() => logout()} style={{ backgroundColor: "#FFFFFF", flexDirection: "row-reverse", justifyContent: "center", gap: 10 }} />
    </Screen>
  );
}
