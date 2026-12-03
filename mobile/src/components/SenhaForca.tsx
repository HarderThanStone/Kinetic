import { View } from "react-native";
import { Ionicons } from "@expo/vector-icons";
import { Text } from "@/components/AppText";
import { COLORS } from "@/constants/config";
import { forcaSenha, requisitosSenha } from "@/utils/senha";

const NIVEIS = ["", "Fraca", "Razoável", "Boa", "Forte"];
const CORES = ["#D6D8CB", COLORS.danger, COLORS.orange, COLORS.yellow, "#2E9E5B"];

export function SenhaForca({ senha }: { senha: string }) {
  const nivel = forcaSenha(senha);
  return (
    <View style={{ gap: 8 }} accessible accessibilityLabel={`Força da senha: ${NIVEIS[nivel] || "não informada"}`}>
      <View style={{ flexDirection: "row", gap: 6, alignItems: "center" }}>
        {[1, 2, 3, 4].map((i) => <View key={i} style={{ flex: 1, height: 6, borderRadius: 3, backgroundColor: i <= nivel ? CORES[nivel] : CORES[0] }} />)}
        <Text style={{ fontSize: 12, fontWeight: "800", minWidth: 62, textAlign: "right" }}>{NIVEIS[nivel]}</Text>
      </View>
      {requisitosSenha(senha).map((r) => (
        <View key={r.label} style={{ flexDirection: "row", alignItems: "center", gap: 6 }}>
          <Ionicons name={r.ok ? "checkmark-circle" : "ellipse-outline"} size={16} color={r.ok ? "#2E9E5B" : COLORS.muted} />
          <Text style={{ fontSize: 12, color: r.ok ? COLORS.ink : COLORS.muted }}>{r.label}</Text>
        </View>
      ))}
    </View>
  );
}
