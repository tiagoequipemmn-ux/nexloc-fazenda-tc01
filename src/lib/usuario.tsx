import { createContext, useCallback, useContext, useEffect, useState, type ReactNode } from "react";

const CHAVE = "nexloc-nome";

type Ctx = {
  /** undefined enquanto o aparelho ainda não foi lido; null quando não há nome salvo. */
  nome: string | null | undefined;
  definirNome: (nome: string | null) => void;
};

const UsuarioContext = createContext<Ctx>({ nome: undefined, definirNome: () => {} });

export function UsuarioProvider({ children }: { children: ReactNode }) {
  const [nome, setNome] = useState<string | null | undefined>(undefined);

  useEffect(() => {
    setNome(window.localStorage.getItem(CHAVE) || null);
  }, []);

  const definirNome = useCallback((novo: string | null) => {
    if (novo) window.localStorage.setItem(CHAVE, novo);
    else window.localStorage.removeItem(CHAVE);
    setNome(novo);
  }, []);

  return <UsuarioContext.Provider value={{ nome, definirNome }}>{children}</UsuarioContext.Provider>;
}

export const useUsuario = () => useContext(UsuarioContext);
