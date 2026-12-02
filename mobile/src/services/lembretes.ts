import { Platform } from "react-native";
import * as Notifications from "expo-notifications";
import * as SecureStore from "expo-secure-store";
import type { Lembrete } from "@/types/kinetic";

const KEY = "kinetic_lembretes_ids";
type Mapa = Record<string, string>;

async function ler(): Promise<Mapa> {
  try { return JSON.parse((await SecureStore.getItemAsync(KEY)) || "{}"); } catch { return {}; }
}
const gravar = (m: Mapa) => SecureStore.setItemAsync(KEY, JSON.stringify(m));

export async function permitir() {
  if (Platform.OS === "android") {
    await Notifications.setNotificationChannelAsync("default", { name: "Lembretes do Kinetic", importance: Notifications.AndroidImportance.DEFAULT }).catch(() => {});
  }
  const atual = await Notifications.getPermissionsAsync();
  if (atual.granted) return true;
  return (await Notifications.requestPermissionsAsync()).granted;
}

export async function cancelar(id: string) {
  const m = await ler();
  if (m[id]) {
    await Notifications.cancelScheduledNotificationAsync(m[id]).catch(() => {});
    delete m[id];
    await gravar(m);
  }
}

export async function agendar(l: Lembrete) {
  await cancelar(l._id);
  const [hour, minute] = l.horario.split(":").map(Number);
  const id = await Notifications.scheduleNotificationAsync({
    content: { title: l.titulo, body: l.mensagem || "Hora de se movimentar!" },
    trigger: { type: Notifications.SchedulableTriggerInputTypes.DAILY, hour, minute },
  });
  const m = await ler();
  m[l._id] = id;
  await gravar(m);
}

export async function cancelarTodos() {
  await Notifications.cancelAllScheduledNotificationsAsync().catch(() => {});
  await gravar({}).catch(() => {});
}

/** Deixa os agendamentos do aparelho iguais ao que está salvo na conta. */
export async function sincronizar(lista: Lembrete[], ligado: boolean) {
  if (!ligado) return cancelarTodos();
  if (!(await permitir())) return;
  const m = await ler();
  for (const l of lista) {
    if (l.ativo && !m[l._id]) await agendar(l).catch(() => {});
    if (!l.ativo && m[l._id]) await cancelar(l._id);
  }
}
