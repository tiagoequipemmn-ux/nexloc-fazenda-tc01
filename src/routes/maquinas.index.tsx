import { createFileRoute, Link } from "@tanstack/react-router";
import { Plus } from "lucide-react";

import { Carregando, Foto, Vazio } from "@/components/comuns";
import { Formulario } from "@/components/formulario";
import { Button } from "@/components/ui/button";
import { brl, gastosPorMaquina, horas } from "@/lib/calc";
import { useAcoes, useTabela } from "@/lib/db";
import { CAMPOS_MAQUINA, cabeca } from "@/lib/opcoes";

export const Route = createFileRoute("/maquinas/")({
  head: () => cabeca("Máquinas", "Frota de máquinas com horímetro, manutenção, serviços e checklist diário."),
  component: Maquinas,
});

function Maquinas() {
  const acoes = useAcoes();
  const maquinas = useTabela("maquinas");
  const custos = useTabela("custos");
  const servicos = useTabela("servicos_maquina");
  if (maquinas.isLoading) return <Carregando />;
  const ms = [...(maquinas.data ?? [])].sort((a, b) => a.codigo.localeCompare(b.codigo));
  const frota = gastosPorMaquina(ms, custos.data ?? [], servicos.data ?? []);

  return (
    <>
      <div className="grid grid-cols-[minmax(0,1fr)_auto] items-center gap-3">
        <div className="min-w-0">
          <h1 className="text-3xl font-extrabold text-primary">Máquinas</h1>
          <p className="text-muted-foreground">Total da frota: {brl(frota.totalFrota)}</p>
        </div>
        <Formulario
          titulo="Nova máquina"
          campos={CAMPOS_MAQUINA}
          pastaFotos="maquinas"
          gatilho={
            <Button size="lg">
              <Plus aria-hidden /> Nova máquina
            </Button>
          }
          onSalvar={async (v) => {
            await acoes.criar(
              "maquinas",
              {
                codigo: v.txt("codigo"),
                nome: v.txt("nome"),
                marca_modelo: v.txt("marca_modelo"),
                ano: v.numOuNulo("ano"),
                serial: v.txt("serial"),
                horimetro_data: v.txt("horimetro_data") || null,
                horimetro: v.num("horimetro"),
                observacoes: v.txt("observacoes"),
                foto_url: v.foto("foto_url") ?? null,
              },
              "maquinas",
              `cadastrou a máquina ${v.txt("codigo")}`,
            );
          }}
        />
      </div>
      {ms.length === 0 ? (
        <Vazio>Nenhuma máquina cadastrada.</Vazio>
      ) : (
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {ms.map((m) => (
            <Link
              key={m.id}
              to="/maquinas/$id"
              params={{ id: m.id }}
              className="grid gap-3 rounded-2xl border bg-card p-4 shadow-soft hover:bg-accent"
            >
              <Foto caminho={m.foto_url} alt={`Foto de ${m.codigo}`} />
              <div>
                <h2 className="text-xl font-bold">
                  {m.codigo} <span className="font-sans text-base font-semibold text-muted-foreground">{m.nome}</span>
                </h2>
                <p className="text-sm text-muted-foreground">
                  {[m.marca_modelo, m.ano].filter(Boolean).join(" · ") || "Dados a completar"}
                </p>
                <p className="mt-2 text-sm">
                  Horímetro <strong>{horas(m.horimetro)}</strong> · Gastos{" "}
                  <strong>{brl(frota.linhas.find((l) => l.id === m.id)?.total ?? 0)}</strong>
                </p>
              </div>
            </Link>
          ))}
        </div>
      )}
    </>
  );
}
