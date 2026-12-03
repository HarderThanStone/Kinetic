import { useSession } from "@/context/SessionContext";

/** Preferências de acessibilidade da conta, aplicadas em todo o app. */
export function useAcess() {
  const { user } = useSession();
  const a = user?.acessibilidade;
  return { fonteMaior: !!a?.fonteMaior, altoContraste: !!a?.altoContraste, leitorDeTela: !!a?.leitorDeTela, reduzirAnimacoes: !!a?.reduzirAnimacoes };
}
