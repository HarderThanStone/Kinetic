import { StyleSheet, Text as RNText, type TextProps } from "react-native";
import { COLORS } from "@/constants/config";
import { useAcess } from "@/hooks/use-acess";

/** Text do app: aplica "Fonte maior" e "Alto contraste" da conta. */
export function Text({ style, ...props }: TextProps) {
  const { fonteMaior, altoContraste } = useAcess();
  const flat = StyleSheet.flatten(style) || {};
  const extra: object[] = [];
  if (fonteMaior) {
    const size = typeof flat.fontSize === "number" ? flat.fontSize : 14;
    extra.push({ fontSize: Math.round(size * 1.25), ...(typeof flat.lineHeight === "number" ? { lineHeight: Math.round(flat.lineHeight * 1.25) } : {}) });
  }
  if (altoContraste && (flat.color === COLORS.muted || flat.color === "#8D8A80")) extra.push({ color: COLORS.ink });
  return <RNText {...props} style={[style, ...extra]} />;
}
