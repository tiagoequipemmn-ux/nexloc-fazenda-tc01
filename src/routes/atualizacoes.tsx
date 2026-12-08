import { createFileRoute } from "@tanstack/react-router";
import { Fuel, Sprout, Tractor } from "lucide-react";

import { quando } from "@/components/app-shell";
import { Carregando, Vazio } from "@/components/comuns";
import { useTabela } from "@/lib/db";
import { cabeca } from "@/lib/opcoes";

export const Route = createFileRoute("/atualizacoes")({
  head: () => cabeca("Atualizações", "Tudo o que a equipe lançou, com o nome de quem fez."),
  component: Atualizacoes,
});

const ICONES = { maquinas: Tractor, custos: Fuel, fazenda: Sprout } as const;

function Atualizacoes() {
  const { data, isLoading } = useTabela("atividades");
  if (isLoading) return <Carregando />;
  const atividades = data ?? [];
  return (
    <>
      <div>
        <h1 className="text-3xl font-extrabold text-primary">Atualizações</h1>
        <p className="text-muted-foreground">Tudo o que a equipe lançou, em tempo real.</p>
      </div>
      {atividades.length === 0 ? (
        <Vazio>Ainda não há lançamentos. O primeiro que alguém fizer aparece aqui.</Vazio>
      ) : (
        <ol className="grid gap-2">
          {atividades.map((a) => {
            const Icone = a.area === "custos" || a.area === "fazenda" ? ICONES[a.area] : ICONES.maquinas;
            return (
              <li key={a.id} className="grid grid-cols-[auto_minmax(0,1fr)] items-center gap-3 rounded-xl border bg-card px-4 py-3">
                <span className="flex size-10 items-center justify-center rounded-full bg-sun text-secondary-foreground">
                  <Icone className="size-5" aria-hidden />
                </span>
                <div className="min-w-0">
                  <p>
                    <strong>{a.autor}</strong> {a.mensagem}
                  </p>
                  <p className="text-xs text-muted-foreground">{quando(a.created_at)}</p>
                </div>
              </li>
            );
          })}
        </ol>
      )}
    </>
  );
}
