import { Platform } from "react-native";
export const API_URL =
  process.env.EXPO_PUBLIC_API_URL ||
  (Platform.OS === "android"
    ? "http://10.0.2.2:3000"
    : "http://localhost:3000");
// Paleta oficial do Kinetic (documento do TCC, seção "Identidade visual")
export const COLORS = {
  orange: "#FA6900",
  yellow: "#F4B800",
  cyan: "#2BD6F8",
  sage: "#DFE1D3",
  cream: "#FFFDF5",
  ink: "#201D14",
  muted: "#6C6A63",
  card: "#DFE1D3",
  border: "#201D14",
  soft: "#FFF1C7",
  pink: "#FDE3DC",
  paleCyan: "#D9F7FD",
  danger: "#D92D20",
};
