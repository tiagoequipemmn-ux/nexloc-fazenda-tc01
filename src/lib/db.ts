import { useEffect, useMemo } from "react";
import { useQuery, useQueryClient, type QueryClient } from "@tanstack/react-query";
import { toast } from "sonner";
import { useServerFn } from "@tanstack/react-start";
import { alterarEquipe, lerEquipe, fotoEquipe, enviarFotoEquipe } from "./equipe.functions";
import { useAcesso } from "@/components/acesso-equipe";

import { supabase } from "@/integrations/supabase/client";
import type { Database } from "@/integrations/supabase/types";
import { useUsuario } from "@/lib/usuario";

type T = Database["public"]["Tables"];
export type Tabela = Exclude<keyof T, "equipe_acesso" | "equipe_sessoes">;
export type Linha<K extends Tabela> = T[K]["Row"];
export type Novo<K extends Tabela> = T[K]["Insert"];

export type Maquina = Linha<"maquinas">;
export type Sistema = Linha<"sistemas_manutencao">;
export type Servico = Linha<"servicos_maquina">;
export type Custo = Linha<"custos">;
export type Lote = Linha<"lotes">;
export type Lancamento = Linha<"fazenda_lancamentos">;
export type GrupoGado = Linha<"gado_grupos">;
export type EventoGado = Linha<"gado_eventos">;
export type Implemento = Linha<"implementos">;
export type Atividade = Linha<"atividades">;

export type Area = "maquinas" | "custos" | "fazenda";

const TABELAS: Tabela[] = [
  "maquinas",
  "sistemas_manutencao",
  "leituras_horimetro",
  "servicos_maquina",
  "checklists",
  "custos",
  "lotes",
  "fazenda_lancamentos",
  "gado_grupos",
  "gado_eventos",
  "implementos",
  "atividades",
];

export function useTabela<K extends Tabela>(tabela: K) {
  const ler = useServerFn(lerEquipe);
  return useQuery({
    queryKey: [tabela],
    queryFn: async (): Promise<Linha<K>[]> => {
      return await ler({ data: { tabela } }) as unknown as Linha<K>[];
    },
  });
}

// As fotos usam links temporários; recarregá-los a cada mudança faria as imagens piscarem.
const recarregar = (qc: QueryClient) =>
  qc.invalidateQueries({ predicate: (q) => q.queryKey[0] !== "foto" });

export function useAcoes() {
  const qc = useQueryClient();
  const { nome } = useUsuario();
  const alterar = useServerFn(alterarEquipe);

  return useMemo(() => {
    const autor = nome ?? "";
    const concluir = async (area: Area, mensagem: string) => {
      // Mensagem vazia: passo interno de um lançamento que já foi anunciado.
      if (mensagem) {
        await alterar({ data: { tabela: "atividades", acao: "criar", valores: { autor, area, mensagem } } });
      }
      await recarregar(qc);
    };
    const falhou = (erro: unknown): never => {
      console.error(erro);
      toast.error("Não foi possível salvar. Tente de novo.");
      throw erro;
    };

    return {
      async criar<K extends Tabela>(
        tabela: K,
        valores: Omit<Novo<K>, "autor">,
        area: Area,
        mensagem: string,
      ): Promise<Linha<K>> {
        let data;
        try { data = await alterar({ data: { tabela, acao: "criar", valores: { ...valores, autor } } }); } catch (erro) { return falhou(erro); }
        await concluir(area, mensagem);
        return data as unknown as Linha<K>;
      },
      async editar<K extends Tabela>(
        tabela: K,
        id: string,
        valores: Partial<Novo<K>>,
        area: Area,
        mensagem: string,
      ) {
        try { await alterar({ data: { tabela, acao: "editar", id, valores } }); } catch (erro) { return falhou(erro); }
        await concluir(area, mensagem);
      },
      async remover(tabela: Tabela, id: string, area: Area, mensagem: string) {
        try { await alterar({ data: { tabela, acao: "remover", id } }); } catch (erro) { return falhou(erro); }
        await concluir(area, mensagem);
      },
    };
  }, [qc, nome, alterar]);
}

/** Os avisos não carregam dados; cada consulta exige a sessão da equipe. */
export function useTempoReal() {
  const qc = useQueryClient();
  const { aviso } = useAcesso();
  useEffect(() => {
    if (!aviso) return;
    let timer: ReturnType<typeof setTimeout> | undefined;
    let inscrito = false;
    const canal = supabase.channel(`equipe:${aviso}`, { config: { private: true } })
      .on('broadcast', { event: 'mudanca' }, () => {
        clearTimeout(timer);
        timer = setTimeout(() => { void recarregar(qc); }, 250);
      }).subscribe((status) => {
        if (status === 'SUBSCRIBED') {
          if (inscrito) void recarregar(qc);
          inscrito = true;
        }
      });
    return () => { clearTimeout(timer); void supabase.removeChannel(canal); };
  }, [qc, aviso]);
}
export async function enviarFoto(arquivo: File, pasta: string) {
  const dados = new FormData(); dados.set('arquivo', arquivo); dados.set('pasta', pasta);
  return enviarFotoEquipe({ data: dados });
}
export function useFotoUrl(caminho: string | null | undefined) {
  const foto = useServerFn(fotoEquipe);
  return useQuery({ queryKey: ['foto', caminho], enabled: !!caminho, staleTime: 240000,
    queryFn: () => foto({ data: { caminho: caminho ?? '' } }),
  });
}
