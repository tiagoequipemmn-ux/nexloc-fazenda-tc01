import { createFileRoute } from "@tanstack/react-router";
import { Plus } from "lucide-react";

import { Assinatura, BotaoExcluir, Carregando, Item, Resumo, Secao, Vazio } from "@/components/comuns";
import { Formulario, type Campo } from "@/components/formulario";
import { Button } from "@/components/ui/button";
import { brl, gastosPorMaquina, hoje, numero, totalCusto } from "@/lib/calc";
import { useAcoes, useTabela } from "@/lib/db";
import { CATEGORIAS_CUSTO, cabeca, rotuloDe } from "@/lib/opcoes";
import { TabelaFrota } from "@/components/tabela-frota";

export const Route = createFileRoute("/custos")({
  head: () =>
    cabeca("Custos", "Combustível, lubrificantes, filtros e outros insumos, somados aos serviços das máquinas."),
  component: Custos,
});

function Custos() {
  const acoes = useAcoes();
  const maquinas = useTabela("maquinas");
  const custos = useTabela("custos");
  const servicos = useTabela("servicos_maquina");
  if (maquinas.isLoading || custos.isLoading || servicos.isLoading) return <Carregando />;
  const ms = maquinas.data ?? [];
  const cs = custos.data ?? [];
  const ss = servicos.data ?? [];

  const frota = gastosPorMaquina(ms, cs, ss);
  const totalServicos = ss.reduce((s, x) => s + x.valor, 0);

  const campos: Campo[] = [
    { nome: "categoria", rotulo: "Categoria", tipo: "selecao", opcoes: CATEGORIAS_CUSTO, obrigatorio: true },
    { nome: "descricao", rotulo: "Descrição", obrigatorio: true },
    {
      nome: "maquina_id",
      rotulo: "Máquina",
      tipo: "selecao",
      opcoes: ms.map((m) => ({ valor: m.id, rotulo: `${m.codigo} ${m.nome}` })),
    },
    { nome: "quantidade", rotulo: "Quantidade", tipo: "numero", obrigatorio: true },
    { nome: "preco_unitario", rotulo: "Preço unitário (R$)", tipo: "numero", obrigatorio: true },
    { nome: "data", rotulo: "Data", tipo: "data", obrigatorio: true },
  ];

  return (
    <>
      <div className="grid grid-cols-[minmax(0,1fr)_auto] items-center gap-3">
        <div className="min-w-0">
          <h1 className="text-3xl font-extrabold text-primary">Custos</h1>
          <p className="text-muted-foreground">Insumos da frota, somados aos serviços das máquinas.</p>
        </div>
        <Formulario
          titulo="Novo custo"
          campos={campos}
          inicial={{ categoria: "combustivel", quantidade: "1", data: hoje() }}
          gatilho={
            <Button size="lg">
              <Plus aria-hidden /> Novo custo
            </Button>
          }
          resumo={(v) => <>Total: {brl(totalCusto(v.num("quantidade"), v.num("preco_unitario")))}</>}
          onSalvar={async (v) => {
            const total = totalCusto(v.num("quantidade"), v.num("preco_unitario"));
            await acoes.criar(
              "custos",
              {
                categoria: v.txt("categoria"),
                descricao: v.txt("descricao"),
                maquina_id: v.idOuNulo("maquina_id"),
                quantidade: v.num("quantidade"),
                preco_unitario: v.num("preco_unitario"),
                data: v.txt("data"),
              },
              "custos",
              `lançou custo: ${v.txt("descricao")} (${brl(total)})`,
            );
          }}
        />
      </div>

      <div className="grid grid-cols-2 gap-3 lg:grid-cols-3">
        {CATEGORIAS_CUSTO.map((c) => (
          <Resumo
            key={c.valor}
            rotulo={c.rotulo}
            valor={brl(
              cs
                .filter((x) => x.categoria === c.valor)
                .reduce((s, x) => s + totalCusto(x.quantidade, x.preco_unitario), 0),
            )}
          />
        ))}
        <Resumo rotulo="Serviços de máquinas" valor={brl(totalServicos)} />
        <Resumo rotulo="Total geral" valor={brl(frota.totalFrota)} tom="amarelo" />
      </div>

      <Secao titulo="Gastos por máquina">
        <TabelaFrota linhas={frota.linhas} total={frota.totalFrota} />
      </Secao>

      <Secao titulo="Lançamentos de insumos">
        {cs.length === 0 ? (
          <Vazio>Nenhum custo lançado ainda. Toque em “Novo custo” para começar.</Vazio>
        ) : (
          <div className="grid gap-2">
            {cs.map((c) => (
              <Item key={c.id}>
                <div className="min-w-0">
                  <div className="truncate font-bold">
                    {c.descricao}{" "}
                    <span className="font-normal text-muted-foreground">
                      · {rotuloDe(CATEGORIAS_CUSTO, c.categoria)}
                      {c.maquina_id && ` · ${ms.find((m) => m.id === c.maquina_id)?.codigo ?? ""}`}
                    </span>
                  </div>
                  <div className="text-sm">
                    {numero(c.quantidade)} × {brl(c.preco_unitario)} ={" "}
                    <strong>{brl(totalCusto(c.quantidade, c.preco_unitario))}</strong>
                  </div>
                  <Assinatura autor={c.autor} data={c.data} />
                </div>
                <BotaoExcluir
                  oQue={`o custo “${c.descricao}”`}
                  onConfirmar={() => acoes.remover("custos", c.id, "custos", `excluiu o custo: ${c.descricao}`)}
                />
              </Item>
            ))}
          </div>
        )}
      </Secao>
    </>
  );
}
