import { useState } from "react";
import { Image, Pressable, ScrollView, Switch, TextInput, View, type StyleProp, type ViewStyle } from "react-native";
import { Text } from "@/components/AppText";
import { Ionicons } from "@expo/vector-icons";
import { router, usePathname } from "expo-router";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { COLORS } from "@/constants/config";
import { useAcess } from "@/hooks/use-acess";

export type IconName = React.ComponentProps<typeof Ionicons>["name"];
export const MARK = require("../../assets/images/kinetic-mark.png");

export function voltar() {
  if (router.canGoBack()) router.back();
  else router.replace("/");
}

export function Button({ title, onPress, secondary = false, disabled = false, icon = "chevron-forward", style }: { title: string; onPress: () => void; secondary?: boolean; disabled?: boolean; icon?: IconName | null; style?: StyleProp<ViewStyle> }) {
  const { altoContraste } = useAcess();
  return (
    <Pressable
      disabled={disabled}
      onPress={onPress}
      accessibilityRole="button"
      accessibilityState={{ disabled }}
      style={({ pressed }) => [{ backgroundColor: secondary ? COLORS.sage : COLORS.orange, borderWidth: altoContraste ? 3 : 1.5, borderColor: COLORS.ink, borderRadius: 16, paddingVertical: 16, paddingHorizontal: 18, flexDirection: "row", alignItems: "center", justifyContent: "space-between", opacity: disabled ? 0.5 : pressed ? 0.8 : 1 }, style]}
    >
      <Text style={{ fontWeight: "800", fontSize: 16, color: COLORS.ink }}>{title}</Text>
      {icon ? <Ionicons name={icon} size={20} color={COLORS.ink} /> : null}
    </Pressable>
  );
}

type FieldProps = React.ComponentProps<typeof TextInput> & { label: string; erro?: string; secure?: boolean };

export function Field({ label, erro, secure, ...props }: FieldProps) {
  const [oculto, setOculto] = useState(true);
  const { altoContraste } = useAcess();
  return (
    <View style={{ gap: 6 }}>
      <Text style={{ fontWeight: "800", color: COLORS.ink, fontSize: 15 }}>{label}</Text>
      <View style={{ flexDirection: "row", alignItems: "center", borderWidth: altoContraste ? 3 : 1.5, borderColor: erro ? COLORS.danger : COLORS.ink, borderRadius: 14, backgroundColor: "#FFFFFF" }}>
        {erro ? <Ionicons name="alert-circle-outline" size={20} color={COLORS.danger} style={{ marginLeft: 12 }} /> : null}
        <TextInput placeholderTextColor="#8D8A80" {...props} secureTextEntry={secure && oculto} accessibilityLabel={label} style={[{ flex: 1, padding: 14, color: COLORS.ink, fontSize: 15 }, props.style]} />
        {secure ? (
          <Pressable onPress={() => setOculto((v) => !v)} hitSlop={10} accessibilityRole="button" accessibilityLabel={oculto ? "Mostrar senha" : "Ocultar senha"} style={{ paddingHorizontal: 14 }}>
            <Ionicons name={oculto ? "eye-off-outline" : "eye-outline"} size={20} color={COLORS.muted} />
          </Pressable>
        ) : null}
      </View>
      {erro ? <Text accessibilityRole="alert" style={{ color: COLORS.danger, fontSize: 13 }}>{erro}</Text> : null}
    </View>
  );
}

export function Choice({ title, selected, onPress, description, kind = "radio" }: { title: string; selected: boolean; onPress: () => void; description?: string; kind?: "radio" | "checkbox" }) {
  const box = kind === "checkbox";
  const { altoContraste } = useAcess();
  return (
    <Pressable
      onPress={onPress}
      accessibilityRole={box ? "checkbox" : "radio"}
      accessibilityState={box ? { checked: selected } : { selected }}
      style={{ flexDirection: "row", alignItems: "center", gap: 12, borderWidth: altoContraste ? 3 : 1.5, borderColor: COLORS.ink, borderRadius: 14, paddingVertical: 13, paddingHorizontal: 14, backgroundColor: selected || box ? COLORS.soft : "#FFFFFF" }}
    >
      <View style={{ width: 20, height: 20, borderRadius: box ? 5 : 10, borderWidth: 1.5, borderColor: COLORS.ink, backgroundColor: box && selected ? COLORS.ink : "#FFFFFF", alignItems: "center", justifyContent: "center" }}>
        {box ? (selected ? <Ionicons name="checkmark" size={14} color="#FFFFFF" /> : null) : selected ? <View style={{ width: 10, height: 10, borderRadius: 5, backgroundColor: COLORS.ink }} /> : null}
      </View>
      <View style={{ flex: 1 }}>
        <Text style={{ fontWeight: selected ? "800" : "600", color: COLORS.ink, fontSize: 15 }}>{title}</Text>
        {description ? <Text style={{ color: COLORS.muted }}>{description}</Text> : null}
      </View>
    </Pressable>
  );
}

export function SwitchRow({ title, description, value, onValueChange }: { title: string; description?: string; value: boolean; onValueChange: (value: boolean) => void }) {
  return (
    <View style={{ flexDirection: "row", alignItems: "center", justifyContent: "space-between", gap: 12 }}>
      <View style={{ flex: 1, gap: 3 }}>
        <Text style={{ fontWeight: "800", color: COLORS.ink }}>{title}</Text>
        {description ? <Text style={{ color: COLORS.muted }}>{description}</Text> : null}
      </View>
      <Switch value={value} onValueChange={onValueChange} accessibilityLabel={title || "Ativar"} trackColor={{ false: "#B7B8AD", true: COLORS.cyan }} thumbColor={COLORS.ink} />
    </View>
  );
}

export function Card({ children, color = "#FFFFFF", style }: { children: React.ReactNode; color?: string; style?: StyleProp<ViewStyle> }) {
  const { altoContraste } = useAcess();
  return <View style={[{ backgroundColor: color, borderWidth: altoContraste ? 3 : 1.5, borderColor: COLORS.ink, borderRadius: 20, padding: 16, gap: 8 }, style]}>{children}</View>;
}

export function Section({ title, action, children }: { title: string; action?: React.ReactNode; children: React.ReactNode }) {
  return <View style={{ gap: 10 }}><View style={{ flexDirection: "row", alignItems: "center", justifyContent: "space-between" }}><Text style={{ fontSize: 20, fontWeight: "900", color: COLORS.ink }}>{title}</Text>{action}</View>{children}</View>;
}

export function ProgressBar({ value, color = COLORS.orange }: { value: number; color?: string }) {
  const v = Math.min(100, Math.max(0, value));
  return <View accessibilityRole="progressbar" accessibilityValue={{ min: 0, max: 100, now: Math.round(v) }} style={{ height: 8, backgroundColor: "#D6D8CB", borderRadius: 8, overflow: "hidden" }}><View style={{ height: 8, width: `${v}%`, backgroundColor: color, borderRadius: 8 }} /></View>;
}

export function Title({ children }: { children: React.ReactNode }) {
  return <Text accessibilityRole="header" style={{ fontSize: 30, fontWeight: "900", color: COLORS.ink }}>{children}</Text>;
}

export function ErrorText({ children }: { children: React.ReactNode }) {
  return <Text style={{ color: COLORS.danger, fontWeight: "700" }}>{children}</Text>;
}

export function BackLink({ onPress = voltar }: { onPress?: () => void }) {
  return (
    <Pressable onPress={onPress} hitSlop={10} accessibilityRole="button" accessibilityLabel="Voltar" style={{ flexDirection: "row", alignItems: "center", gap: 6 }}>
      <Ionicons name="arrow-back" size={18} color={COLORS.ink} />
      <Text style={{ fontWeight: "800", fontSize: 14, color: COLORS.ink }}>Voltar</Text>
    </Pressable>
  );
}

export function TopBar({ gear = true, onGear }: { gear?: boolean; onGear?: () => void }) {
  const insets = useSafeAreaInsets();
  return (
    <View style={{ paddingTop: insets.top + 10, paddingHorizontal: 20, paddingBottom: 8, flexDirection: "row", justifyContent: "space-between", alignItems: "center" }}>
      <BackLink onPress={() => { if (router.canGoBack()) router.back(); else router.replace("/home"); }} />
      {gear ? (
        <Pressable onPress={onGear ?? (() => router.push("/perfil"))} hitSlop={10} accessibilityRole="button" accessibilityLabel="Configurações">
          <Ionicons name="settings-outline" size={22} color={COLORS.ink} />
        </Pressable>
      ) : null}
    </View>
  );
}

/** Cabeçalho amarelo + folha clara arredondada (telas de acesso/cadastro). */
export function AuthLayout({ title, subtitle, onBack, showMark = true, children, footer }: { title: string; subtitle?: string; onBack?: () => void; showMark?: boolean; children: React.ReactNode; footer?: React.ReactNode }) {
  const insets = useSafeAreaInsets();
  return (
    <View style={{ flex: 1, backgroundColor: COLORS.yellow }}>
      <View style={{ paddingTop: insets.top + 10, paddingHorizontal: 22, paddingBottom: 34 }}>
        <View style={{ flexDirection: "row", justifyContent: "space-between", alignItems: "center" }}>
          <BackLink onPress={onBack} />
          <Text style={{ fontSize: 24, fontWeight: "900", color: COLORS.ink, letterSpacing: -0.5 }}>kinetic</Text>
        </View>
        <View style={{ flexDirection: "row", alignItems: "center", marginTop: 26, gap: 8 }}>
          <View style={{ flex: 1 }}>
            <Text accessibilityRole="header" style={{ fontSize: 36, lineHeight: 40, fontWeight: "900", color: COLORS.ink }}>{title}</Text>
            {subtitle ? <Text style={{ marginTop: 8, fontSize: 13, color: COLORS.ink }}>{subtitle}</Text> : null}
          </View>
          {showMark ? <Image source={MARK} style={{ width: 96, height: 66 }} resizeMode="contain" accessibilityElementsHidden importantForAccessibility="no" /> : null}
        </View>
      </View>
      <ScrollView style={{ flex: 1, backgroundColor: COLORS.cream, borderTopLeftRadius: 30, borderTopRightRadius: 30 }} contentContainerStyle={{ padding: 24, paddingBottom: insets.bottom + 24, flexGrow: 1, justifyContent: "space-between", gap: 20 }} keyboardShouldPersistTaps="handled">
        <View style={{ gap: 16 }}>{children}</View>
        {footer ? <View style={{ gap: 14 }}>{footer}</View> : null}
      </ScrollView>
    </View>
  );
}

export function Stepper({ label, atual, total = 3 }: { label: string; atual: number; total?: number }) {
  return (
    <View style={{ gap: 8 }}>
      <View style={{ flexDirection: "row", justifyContent: "space-between" }}>
        <Text style={{ fontSize: 11, fontWeight: "800", color: COLORS.muted, letterSpacing: 0.5 }}>{label.toUpperCase()}</Text>
        <Text style={{ fontSize: 12, fontWeight: "800", color: COLORS.ink }}>{atual} de {total}</Text>
      </View>
      <View style={{ flexDirection: "row", gap: 8 }}>
        {Array.from({ length: total }, (_, i) => <View key={i} style={{ flex: 1, height: 4, borderRadius: 2, backgroundColor: i < atual ? COLORS.ink : COLORS.sage }} />)}
      </View>
    </View>
  );
}

export function LinkText({ children, onPress, align = "flex-end" }: { children: string; onPress: () => void; align?: "flex-end" | "center" }) {
  return <Pressable onPress={onPress} hitSlop={8} accessibilityRole="link" style={{ alignSelf: align }}><Text style={{ color: COLORS.cyan, fontWeight: "800", textDecorationLine: "underline" }}>{children}</Text></Pressable>;
}

const ABAS: [string, string, IconName][] = [["Início", "/home", "home-outline"], ["Exercícios", "/exercicios", "barbell-outline"], ["Atividades", "/atividades", "pulse"], ["Metas", "/metas", "locate-outline"], ["Histórico", "/historico", "stats-chart-outline"], ["Perfil", "/perfil", "person-outline"]];

export function NavBar() {
  const pathname = usePathname();
  const insets = useSafeAreaInsets();
  return (
    <View style={{ flexDirection: "row", borderTopWidth: 1.5, borderColor: COLORS.ink, backgroundColor: COLORS.cream, paddingTop: 8, paddingBottom: Math.max(insets.bottom, 8), justifyContent: "space-around" }}>
      {ABAS.map(([label, path, icon]) => {
        const ativo = pathname === path;
        return (
          <Pressable key={path} onPress={() => router.replace(path as any)} accessibilityRole="tab" accessibilityLabel={label} accessibilityState={{ selected: ativo }} style={{ alignItems: "center", gap: 3, minWidth: 60 }}>
            <View style={{ width: 52, height: 30, borderRadius: 15, alignItems: "center", justifyContent: "center", backgroundColor: ativo ? COLORS.cyan : "transparent" }}>
              <Ionicons name={icon} size={20} color={COLORS.ink} />
            </View>
            <Text style={{ fontSize: 11, fontWeight: ativo ? "900" : "600", color: COLORS.ink }}>{label}</Text>
          </Pressable>
        );
      })}
    </View>
  );
}

/** Estrutura padrão das telas com barra inferior. */
export function Screen({ title, children, onGear, gear = true, refreshControl }: { title?: string; children: React.ReactNode; onGear?: () => void; gear?: boolean; refreshControl?: React.ReactElement<any> }) {
  return (
    <View style={{ flex: 1, backgroundColor: COLORS.cream }}>
      <TopBar onGear={onGear} gear={gear} />
      <ScrollView refreshControl={refreshControl as any} contentContainerStyle={{ padding: 20, paddingTop: 8, gap: 16 }} keyboardShouldPersistTaps="handled">
        {title ? <Title>{title}</Title> : null}
        {children}
      </ScrollView>
      <NavBar />
    </View>
  );
}
