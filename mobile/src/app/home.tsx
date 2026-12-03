import { useCallback, useState } from "react";
import { Image, Pressable, RefreshControl, ScrollView, View } from "react-native";
import { Text } from "@/components/AppText";
import { Ionicons } from "@expo/vector-icons";
import { router, useFocusEffect } from "expo-router";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { api } from "@/services/api";
import { COLORS } from "@/constants/config";
import { Card, MARK, NavBar, ProgressBar, type IconName } from "@/components/Ui";
import { useSession } from "@/context/SessionContext";
import { duracao, hhmm, mesCurto } from "@/utils/format";
import type { Resumo } from "@/types/kinetic";

function IconBox({ name, color }: { name: IconName; color: string }) {
  return <View style={{ width: 44, height: 44, borderRadius: 12, borderWidth: 1.5, borderColor: COLORS.ink, backgroundColor: color, alignItems: "center", justifyContent: "center" }}><Ionicons name={name} size={22} color={COLORS.ink} /></View>;
}

function Pill({ label, onPress, color = COLORS.yellow }: { label: string; onPress: () => void; color?: string }) {
  return <Pressable onPress={onPress} accessibilityRole="button" style={{ backgroundColor: color, borderWidth: 1.5, borderColor: COLORS.ink, borderRadius: 14, paddingHorizontal: 14, paddingVertical: 8 }}><Text style={{ fontWeight: "800", color: COLORS.ink }}>{label}</Text></Pressable>;
}

export default function Home() {
  const { user } = useSession();
  const insets = useSafeAreaInsets();
  const [resumo, setResumo] = useState<Resumo | null>(null);
  const [atualizado, setAtualizado] = useState(hhmm());
  const [refreshing, setRefreshing] = useState(false);
  const load = useCallback(async () => { setResumo(await api<Resumo>("GET", "/progresso/resumo")); setAtualizado(hhmm()); }, []);
  useFocusEffect(useCallback(() => { load().catch(() => {}); }, [load]));
  async function refresh() { setRefreshing(true); try { await load(); } catch {} finally { setRefreshing(false); } }

  const hoje = new Date();
  const min = resumo?.minutosHoje ?? 0;
  const meta = resumo?.metaMinutos ?? 30;
  const pct = resumo?.percentual ?? 0;
  const falta = Math.max(0, meta - min);
  const pausas = resumo?.pausas ?? 0;
  const pausasMeta = resumo?.pausasMeta ?? 4;
  const pausasPct = Math.min(100, Math.round((pausas / pausasMeta) * 100));
  const telaMin = resumo?.tempoTelaMin ?? 0;
  const telaLimite = resumo?.tempoTelaLimite ?? 180;
  const conquista = resumo?.conquistas?.[0];

  return (
    <View style={{ flex: 1, backgroundColor: COLORS.cream }}>
      <ScrollView refreshControl={<RefreshControl refreshing={refreshing} onRefresh={refresh} />} contentContainerStyle={{ paddingBottom: 24 }}>
        <View style={{ backgroundColor: COLORS.yellow, borderBottomLeftRadius: 28, borderBottomRightRadius: 28, paddingTop: insets.top + 12, paddingHorizontal: 20, paddingBottom: 22 }}>
          <Pressable onPress={() => router.push("/perfil")} accessibilityRole="button" accessibilityLabel="Configurações" hitSlop={10} style={{ alignSelf: "flex-end", width: 38, height: 38, borderRadius: 19, borderWidth: 1.5, borderColor: COLORS.ink, backgroundColor: COLORS.cream, alignItems: "center", justifyContent: "center" }}>
            <Ionicons name="settings-outline" size={20} color={COLORS.ink} />
          </Pressable>
          <View style={{ flexDirection: "row", alignItems: "center", justifyContent: "space-between", marginTop: 14 }}>
            <Text accessibilityRole="header" style={{ flex: 1, fontSize: 30, fontWeight: "900", color: COLORS.ink }}>Olá, {user?.nome?.split(" ")[0] || "pessoa"}!</Text>
            <Image source={MARK} style={{ width: 90, height: 62 }} resizeMode="contain" accessibilityElementsHidden importantForAccessibility="no" />
          </View>
        </View>

        <View style={{ padding: 20, gap: 14 }}>
          <View style={{ flexDirection: "row", justifyContent: "space-between" }}>
            <Text style={{ fontWeight: "800", color: COLORS.ink }}>Hoje, {hoje.getDate()} {mesCurto(hoje)}</Text>
            <Text style={{ color: COLORS.muted, fontSize: 12 }}>Atualizado às {atualizado}</Text>
          </View>

          <Card style={{ gap: 10 }}>
            <View style={{ flexDirection: "row", alignItems: "center", justifyContent: "space-between" }}>
              <View style={{ gap: 4 }}>
                <View style={{ flexDirection: "row", alignItems: "center", gap: 6 }}><Ionicons name="pulse" size={16} color={COLORS.orange} /><Text style={{ fontWeight: "800" }}>Tempo em movimento</Text></View>
                <Text style={{ fontSize: 40, fontWeight: "900", color: COLORS.ink }}>{min} <Text style={{ fontSize: 18, fontWeight: "700" }}>min</Text></Text>
                <Text style={{ color: COLORS.muted }}>de {meta} min por dia</Text>
              </View>
              <View accessibilityLabel={`${pct} por cento da meta`} style={{ width: 62, height: 62, borderRadius: 31, backgroundColor: COLORS.sage, alignItems: "center", justifyContent: "center" }}><Text style={{ fontWeight: "800", fontSize: 16 }}>{pct}%</Text></View>
            </View>
            <ProgressBar value={pct} />
            <Text style={{ fontWeight: "800", fontSize: 13 }}>{falta > 0 ? `Faltam ${falta} min. Cada movimento conta.` : "Meta do dia alcançada! Continue assim."}</Text>
          </Card>

          <View style={{ flexDirection: "row", gap: 12 }}>
            <Card color={COLORS.sage} style={{ flex: 1 }}>
              <View style={{ flexDirection: "row", alignItems: "center", gap: 6 }}><Ionicons name="swap-vertical" size={16} color={COLORS.ink} /><Text style={{ fontWeight: "800", fontSize: 13 }}>Tempo sedentário</Text></View>
              <Text style={{ fontSize: 20, fontWeight: "900" }}>{resumo?.sedentarioMin != null ? duracao(resumo.sedentarioMin) : "Não registrado"}</Text>
              <Text style={{ color: COLORS.muted, fontSize: 12 }}>Tempo sentado/reclinado acordado</Text>
            </Card>
            <Card color={COLORS.cyan} style={{ flex: 1 }}>
              <View style={{ flexDirection: "row", alignItems: "center", gap: 6 }}><Ionicons name="timer-outline" size={16} color={COLORS.ink} /><Text style={{ fontWeight: "800", fontSize: 13 }}>Pausas</Text></View>
              <Text style={{ fontSize: 24, fontWeight: "900" }}>{pausas} de {pausasMeta}</Text>
              <ProgressBar value={pausasPct} color={COLORS.orange} />
              <Text style={{ fontSize: 12 }}>{pausasPct}% · {pausas >= pausasMeta ? "meta concluída" : `mais ${pausasMeta - pausas} pausas`}</Text>
            </Card>
          </View>

          <Pressable onPress={() => router.push("/tempo-tela")} accessibilityRole="button" style={{ flexDirection: "row", alignItems: "center", gap: 8 }}>
            <Ionicons name="phone-portrait-outline" size={16} color={COLORS.ink} />
            <Text style={{ fontSize: 13 }}>Tela hoje: <Text style={{ fontWeight: "800" }}>{duracao(telaMin)}</Text> · limite de {duracao(telaLimite)} por dia</Text>
          </Pressable>

          <Pressable onPress={() => router.push("/metas")} accessibilityRole="button">
            <Card color={COLORS.yellow} style={{ flexDirection: "row", alignItems: "center", gap: 12 }}>
              <IconBox name="locate-outline" color={COLORS.yellow} />
              <View style={{ flex: 1 }}><Text style={{ fontWeight: "900", fontSize: 17 }}>Suas metas</Text><Text style={{ fontSize: 13 }}>{meta} min · {pausasMeta} pausas por dia</Text></View>
              <Ionicons name="arrow-forward" size={20} color={COLORS.ink} />
            </Card>
          </Pressable>

          <Pressable onPress={() => router.push("/metas")} accessibilityRole="button">
            <Card color={COLORS.paleCyan} style={{ flexDirection: "row", alignItems: "center", gap: 12 }}>
              <IconBox name="barbell-outline" color={COLORS.cyan} />
              <View style={{ flex: 1 }}><Text style={{ fontWeight: "900", fontSize: 17 }}>Crie sua rotina personalizada</Text><Text style={{ fontSize: 13 }}>Escolha exercícios compatíveis com seu perfil.</Text></View>
              <Ionicons name="add-circle-outline" size={24} color={COLORS.ink} />
            </Card>
          </Pressable>

          <Card color={COLORS.sage} style={{ flexDirection: "row", alignItems: "center", gap: 12 }}>
            <IconBox name="stopwatch-outline" color={COLORS.cyan} />
            <View style={{ flex: 1 }}>
              <Text style={{ fontWeight: "900", fontSize: 16 }}>Próxima pausa recomendada</Text>
              <Text style={{ fontSize: 12 }}>Faça uma pausa de 3 min no seu ritmo e conforme suas limitações.</Text>
              {resumo?.proximasPausas?.[0] ? <Text style={{ fontSize: 12, fontWeight: "800" }}>{resumo.proximasPausas[0].titulo} às {resumo.proximasPausas[0].horario}</Text> : null}
            </View>
            <Pill label="Iniciar" onPress={() => router.push("/atividades")} />
          </Card>

          <Card style={{ flexDirection: "row", alignItems: "center", gap: 12 }}>
            <IconBox name="checkmark" color={COLORS.yellow} />
            <View style={{ flex: 1 }}>
              <Text style={{ fontWeight: "900", fontSize: 16 }}>Seus pontos</Text>
              <Text style={{ fontSize: 12 }}>{conquista ? `${conquista.titulo}: ${conquista.descricao}` : "Ainda não há pontos registrados hoje. Continue movendo-se para ganhar recompensas saudáveis."}</Text>
            </View>
            <Pill label="Ver" color={COLORS.sage} onPress={() => router.push("/historico")} />
          </Card>
        </View>
      </ScrollView>
      <NavBar />
    </View>
  );
}
