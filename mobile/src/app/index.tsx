import { useEffect } from "react";
import { Image, Pressable, View } from "react-native";
import { Text } from "@/components/AppText";
import { Ionicons } from "@expo/vector-icons";
import { router } from "expo-router";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { COLORS } from "@/constants/config";
import { MARK } from "@/components/Ui";
import { useSession } from "@/context/SessionContext";

function Botao({ titulo, onPress, cor }: { titulo: string; onPress: () => void; cor: string }) {
  return (
    <Pressable onPress={onPress} accessibilityRole="button" style={({ pressed }) => ({ backgroundColor: cor, borderWidth: 1.5, borderColor: COLORS.ink, borderRadius: 16, paddingVertical: 17, paddingHorizontal: 18, flexDirection: "row", justifyContent: "space-between", alignItems: "center", opacity: pressed ? 0.8 : 1 })}>
      <Text style={{ fontWeight: "800", fontSize: 16, color: COLORS.ink }}>{titulo}</Text>
      <Ionicons name="chevron-forward" size={20} color={COLORS.ink} />
    </Pressable>
  );
}

export default function Welcome() {
  const { user, loading } = useSession();
  const insets = useSafeAreaInsets();
  useEffect(() => {
    if (!loading && user) router.replace(user.perfil?.objetivo ? "/home" : "/onboarding");
  }, [loading, user]);

  return (
    <View style={{ flex: 1, backgroundColor: COLORS.yellow, paddingHorizontal: 22, paddingTop: insets.top + 40, paddingBottom: insets.bottom + 28 }}>
      <View style={{ flex: 1, alignItems: "center", justifyContent: "center" }}>
        <Image source={MARK} style={{ width: 270, height: 186 }} resizeMode="contain" accessibilityLabel="Logo do Kinetic" />
        <Text accessibilityRole="header" style={{ fontSize: 44, lineHeight: 48, fontWeight: "900", textAlign: "center", color: COLORS.ink, marginTop: 36 }}>
          Bem-vindo{"\n"}ao Kinetic
        </Text>
        <Text style={{ fontSize: 15, fontWeight: "600", textAlign: "center", color: COLORS.ink, marginTop: 12 }}>Seu corpo, sua energia</Text>
      </View>
      <View style={{ gap: 12 }}>
        <Botao titulo="Entrar" cor={COLORS.orange} onPress={() => router.push("/login")} />
        <Botao titulo="Criar conta" cor={COLORS.sage} onPress={() => router.push("/cadastro")} />
      </View>
    </View>
  );
}
