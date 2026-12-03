import { createContext, useContext, useEffect, useState } from "react";
import { api, login as entrarApi, logout as sairApi, setAoExpirar, token } from "@/services/api";
import { cancelarTodos } from "@/services/lembretes";
import type { Usuario } from "@/types/kinetic";

type Value = {
  user: Usuario | null;
  loading: boolean;
  login: (email: string, senha: string) => Promise<Usuario>;
  refresh: () => Promise<Usuario | null>;
  logout: () => Promise<void>;
};

const C = createContext<Value | null>(null);

export function SessionProvider({ children }: { children: React.ReactNode }) {
  const [user, setUser] = useState<Usuario | null>(null);
  const [loading, setLoading] = useState(true);

  async function refresh() {
    const atual = await api<Usuario>("GET", "/perfil");
    setUser(atual);
    return atual;
  }

  useEffect(() => {
    setAoExpirar(() => setUser(null));
    return () => setAoExpirar(null);
  }, []);

  useEffect(() => {
    (async () => {
      try {
        if (await token()) await refresh();
      } catch {
        setUser(null);
      } finally {
        setLoading(false);
      }
    })();
  }, []);

  return (
    <C.Provider
      value={{
        user,
        loading,
        login: async (email, senha) => {
          await entrarApi(email, senha);
          return refresh() as Promise<Usuario>;
        },
        refresh,
        logout: async () => {
          await cancelarTodos();
          await sairApi();
          setUser(null);
        },
      }}
    >
      {children}
    </C.Provider>
  );
}

export function useSession() {
  const value = useContext(C);
  if (!value) throw new Error("SessionProvider ausente");
  return value;
}
