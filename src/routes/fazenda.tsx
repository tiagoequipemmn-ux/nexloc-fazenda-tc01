import { createFileRoute } from "@tanstack/react-router";
import { Check, Pencil, Plus } from "lucide-react";

import { Assinatura, BotaoExcluir, Carregando, Foto, Item, Resumo, Secao, Vazio } from "@/components/comuns";
import { ErroDeFormulario, Formulario } from "@/components/formulario";
import { Button } from "@/components/ui/button";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { brl, deltaGado, hoje, numero, resumoFazenda } from "@/lib/calc";
import { useAcoes, useTabela } from "@/lib/db";
import { TIPOS_FAZENDA, TIPOS_GADO, cabeca, rotuloDe } from "@/lib/opcoes";

export const Route = createFileRoute("/fazenda")({
  head: () => cabeca("Fazenda TC", "Gastos, lotes de campo, controle de gado e implementos da Fazenda TC."),
  component: Fazenda,
});

function Fazenda() {
  const acoes = useAcoes();
  const lancamentos = useTabela("fazenda_lancamentos");
  const lotes = useTabela("lotes");
  const grupos = useTabela("gado_grupos");
  const eventos = useTabela("gado_eventos");
  const implementos = useTabela("implementos");
  if (lancamentos.isLoading || lotes.isLoading || grupos.isLoading || implementos.isLoading) return <Carregando />;
  const ls = lancamentos.data ?? [];
  const lts = lotes.data ?? [];
  const gs = grupos.data ?? [];
  const evs = eventos.data ?? [];
  const imps = [...(implementos.data ?? [])].reverse();
  const r = resumoFazenda(ls);
  const opLotes = lts.map((l) => ({ valor: l.id, rotulo: l.nome }));
  const nomeLote = (id: string | null) => lts.find((l) => l.id === id)?.nome ?? "Sem lote";

  return (
    <>
      <div>
        <h1 className="text-3xl font-extrabold text-primary">Fazenda TC</h1>
        <p className="text-muted-foreground">Gastos, lotes, gado e implementos.</p>
      </div>
      <Tabs defaultValue="gastos" className="grid gap-6">
        <TabsList className="grid h-auto w-full grid-cols-2 sm:grid-cols-4">
          <TabsTrigger value="gastos">Gastos e serviços</TabsTrigger>
          <TabsTrigger value="lotes">Lotes</TabsTrigger>
          <TabsTrigger value="gado">Gado</TabsTrigger>
          <TabsTrigger value="implementos">Implementos</TabsTrigger>
        </TabsList>

        <TabsContent value="gastos" className="grid gap-6">
          <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
            <Resumo rotulo="Total" valor={brl(r.total)} tom="amarelo" />
            <Resumo rotulo="Pago" valor={brl(r.pago)} tom="verde" />
            <Resumo rotulo="Pendente" valor={brl(r.pendente)} tom="alerta" />
          </div>
          <Secao
            titulo="Lançamentos"
            acao={
              <Formulario
                titulo="Novo gasto ou serviço"
                campos={[
                  { nome: "tipo", rotulo: "Tipo", tipo: "selecao", opcoes: TIPOS_FAZENDA, obrigatorio: true },
                  { nome: "descricao", rotulo: "Descrição", obrigatorio: true },
                  { nome: "valor", rotulo: "Valor (R$)", tipo: "numero", obrigatorio: true },
                  { nome: "lote_id", rotulo: "Lote", tipo: "selecao", opcoes: opLotes },
                  { nome: "data", rotulo: "Data", tipo: "data", obrigatorio: true },
                  { nome: "pago", rotulo: "Já está pago", tipo: "caixa" },
                ]}
                inicial={{ tipo: "insumos", data: hoje() }}
                gatilho={
                  <Button>
                    <Plus aria-hidden /> Novo lançamento
                  </Button>
                }
                onSalvar={async (v) => {
                  await acoes.criar(
                    "fazenda_lancamentos",
                    {
                      tipo: v.txt("tipo"),
                      descricao: v.txt("descricao"),
                      valor: v.num("valor"),
                      lote_id: v.idOuNulo("lote_id"),
                      data: v.txt("data"),
                      pago: v.sim("pago"),
                    },
                    "fazenda",
                    `lançou na fazenda: ${v.txt("descricao")} (${brl(v.num("valor"))})`,
                  );
                }}
              />
            }
          >
            {ls.length === 0 ? (
              <Vazio>Nenhum gasto da fazenda lançado ainda.</Vazio>
            ) : (
              <div className="grid gap-2">
                {ls.map((l) => (
                  <Item key={l.id}>
                    <div className="min-w-0">
                      <div className="font-bold">
                        {l.descricao} · {brl(l.valor)}
                      </div>
                      <div className="text-sm text-muted-foreground">
                        {rotuloDe(TIPOS_FAZENDA, l.tipo)} · {nomeLote(l.lote_id)}
                      </div>
                      <Assinatura autor={l.autor} data={l.data} />
                    </div>
                    <div className="flex items-center gap-1">
                      <Button
                        variant={l.pago ? "default" : "outline"}
                        size="sm"
                        onClick={() =>
                          void acoes
                            .editar(
                              "fazenda_lancamentos",
                              l.id,
                              { pago: !l.pago },
                              "fazenda",
                              `marcou “${l.descricao}” como ${l.pago ? "pendente" : "pago"}`,
                            )
                            .catch(() => {})
                        }
                      >
                        {l.pago && <Check aria-hidden />}
                        {l.pago ? "Pago" : "Pendente"}
                      </Button>
                      <BotaoExcluir
                        oQue={`o lançamento “${l.descricao}”`}
                        onConfirmar={() =>
                          acoes.remover("fazenda_lancamentos", l.id, "fazenda", `excluiu da fazenda: ${l.descricao}`)
                        }
                      />
                    </div>
                  </Item>
                ))}
              </div>
            )}
          </Secao>
        </TabsContent>

        <TabsContent value="lotes">
          <Secao
            titulo="Lotes de campo"
            acao={
              <Formulario
                titulo="Novo lote"
                campos={[
                  { nome: "nome", rotulo: "Nome do lote", obrigatorio: true },
                  { nome: "hectares", rotulo: "Hectares", tipo: "numero" },
                  { nome: "capim", rotulo: "Capim" },
                ]}
                gatilho={
                  <Button>
                    <Plus aria-hidden /> Novo lote
                  </Button>
                }
                onSalvar={async (v) => {
                  await acoes.criar(
                    "lotes",
                    { nome: v.txt("nome"), hectares: v.num("hectares"), capim: v.txt("capim") },
                    "fazenda",
                    `cadastrou o lote ${v.txt("nome")}`,
                  );
                }}
              />
            }
          >
            {lts.length === 0 ? (
              <Vazio>Nenhum lote cadastrado ainda.</Vazio>
            ) : (
              <div className="grid gap-3 md:grid-cols-2">
                {lts.map((l) => {
                  const doLote = ls.filter((x) => x.lote_id === l.id);
                  const cabecas = gs.filter((g) => g.lote_id === l.id).reduce((s, g) => s + g.quantidade, 0);
                  return (
                    <div key={l.id} className="grid gap-2 rounded-2xl border bg-card p-4 shadow-soft">
                      <div className="grid grid-cols-[minmax(0,1fr)_auto] items-start gap-2">
                        <div className="min-w-0">
                          <h3 className="truncate text-xl font-bold">{l.nome}</h3>
                          <p className="text-sm text-muted-foreground">
                            {numero(l.hectares)} ha · {l.capim || "capim não informado"} · {cabecas} cabeças
                          </p>
                        </div>
                        <BotaoExcluir
                          oQue={`o lote ${l.nome}`}
                          onConfirmar={() => acoes.remover("lotes", l.id, "fazenda", `excluiu o lote ${l.nome}`)}
                        />
                      </div>
                      <p className="font-display text-lg font-bold">
                        Total gasto: {brl(doLote.reduce((s, x) => s + x.valor, 0))} · {doLote.length} serviços
                      </p>
                      <ul className="grid gap-1 text-sm">
                        {doLote.map((x) => (
                          <li key={x.id} className="flex justify-between gap-2">
                            <span className="min-w-0 truncate">{x.descricao}</span>
                            <span className="shrink-0">{brl(x.valor)}</span>
                          </li>
                        ))}
                      </ul>
                    </div>
                  );
                })}
              </div>
            )}
          </Secao>
        </TabsContent>

        <TabsContent value="gado">
          <Secao
            titulo={`Gado · ${gs.reduce((s, g) => s + g.quantidade, 0)} cabeças`}
            acao={
              <Formulario
                titulo="Novo grupo de gado"
                campos={[
                  { nome: "nome", rotulo: "Nome do grupo", obrigatorio: true },
                  { nome: "lote_id", rotulo: "Lote", tipo: "selecao", opcoes: opLotes },
                  { nome: "quantidade", rotulo: "Quantidade inicial", tipo: "numero" },
                ]}
                gatilho={
                  <Button>
                    <Plus aria-hidden /> Novo grupo
                  </Button>
                }
                onSalvar={async (v) => {
                  await acoes.criar(
                    "gado_grupos",
                    { nome: v.txt("nome"), lote_id: v.idOuNulo("lote_id"), quantidade: Math.round(v.num("quantidade")) },
                    "fazenda",
                    `criou o grupo de gado ${v.txt("nome")}`,
                  );
                }}
              />
            }
          >
            {gs.length === 0 ? (
              <Vazio>Nenhum grupo de gado cadastrado ainda.</Vazio>
            ) : (
              <div className="grid gap-3 md:grid-cols-2">
                {gs.map((g) => (
                  <div key={g.id} className="grid content-start gap-3 rounded-2xl border bg-card p-4 shadow-soft">
                    <div className="grid grid-cols-[minmax(0,1fr)_auto] items-start gap-2">
                      <div className="min-w-0">
                        <h3 className="truncate text-xl font-bold">{g.nome}</h3>
                        <p className="text-sm text-muted-foreground">{nomeLote(g.lote_id)}</p>
                      </div>
                      <div className="rounded-xl bg-sun px-3 py-1 text-center text-secondary-foreground">
                        <div className="font-display text-2xl font-bold">{g.quantidade}</div>
                        <div className="text-xs font-bold">cabeças</div>
                      </div>
                    </div>
                    <div className="flex flex-wrap gap-2">
                      <Formulario
                        titulo={`Evento em ${g.nome}`}
                        campos={[
                          { nome: "tipo", rotulo: "Evento", tipo: "selecao", opcoes: TIPOS_GADO, obrigatorio: true },
                          { nome: "quantidade", rotulo: "Quantidade de animais", tipo: "numero" },
                          { nome: "peso_medio", rotulo: "Peso médio (kg)", tipo: "numero", dica: "Para pesagem." },
                          {
                            nome: "grupo_destino_id",
                            rotulo: "Grupo de destino",
                            tipo: "selecao",
                            opcoes: gs.filter((x) => x.id !== g.id).map((x) => ({ valor: x.id, rotulo: x.nome })),
                            dica: "Só para transferência.",
                          },
                          { nome: "observacao", rotulo: "Observação" },
                          { nome: "data", rotulo: "Data", tipo: "data", obrigatorio: true },
                        ]}
                        inicial={{ tipo: "nascimento", data: hoje() }}
                        gatilho={
                          <Button size="sm">
                            <Plus aria-hidden /> Lançar evento
                          </Button>
                        }
                        resumo={(v) => {
                          const d = deltaGado(v.txt("tipo"), Math.round(v.num("quantidade")));
                          return <>Contagem depois: {Math.max(0, g.quantidade + d)} cabeças</>;
                        }}
                        onSalvar={async (v) => {
                          const tipo = v.txt("tipo");
                          const q = Math.round(v.num("quantidade"));
                          const d = deltaGado(tipo, q);
                          const destino = v.idOuNulo("grupo_destino_id");
                          if (d !== 0 || tipo === "transferencia") {
                            if (q <= 0) throw new ErroDeFormulario("Informe a quantidade de animais.");
                          }
                          if (g.quantidade + d < 0) throw new ErroDeFormulario(`O grupo só tem ${g.quantidade} cabeças.`);
                          if (tipo === "transferencia" && !destino) throw new ErroDeFormulario("Escolha o grupo de destino.");
                          await acoes.criar(
                            "gado_eventos",
                            {
                              grupo_id: g.id,
                              tipo,
                              quantidade: q,
                              peso_medio: v.numOuNulo("peso_medio"),
                              grupo_destino_id: tipo === "transferencia" ? destino : null,
                              observacao: v.txt("observacao"),
                              data: v.txt("data"),
                            },
                            "fazenda",
                            `lançou ${rotuloDe(TIPOS_GADO, tipo).toLowerCase()} em ${g.nome}${q ? ` (${q} animais)` : ""}`,
                          );
                        }}
                      />
                      <Formulario
                        titulo={`Editar ${g.nome}`}
                        campos={[
                          { nome: "nome", rotulo: "Nome do grupo", obrigatorio: true },
                          { nome: "lote_id", rotulo: "Lote", tipo: "selecao", opcoes: opLotes },
                        ]}
                        inicial={{ nome: g.nome, lote_id: g.lote_id ?? "" }}
                        gatilho={
                          <Button size="sm" variant="outline">
                            <Pencil aria-hidden /> Editar
                          </Button>
                        }
                        onSalvar={async (v) => {
                          await acoes.editar(
                            "gado_grupos",
                            g.id,
                            { nome: v.txt("nome"), lote_id: v.idOuNulo("lote_id") },
                            "fazenda",
                            `editou o grupo de gado ${v.txt("nome")}`,
                          );
                        }}
                      />
                      <BotaoExcluir
                        oQue={`o grupo ${g.nome}`}
                        onConfirmar={() => acoes.remover("gado_grupos", g.id, "fazenda", `excluiu o grupo de gado ${g.nome}`)}
                      />
                    </div>
                    <ul className="grid gap-1">
                      {evs
                        .filter((e) => e.grupo_id === g.id)
                        .slice(0, 6)
                        .map((e) => (
                          <li key={e.id} className="grid grid-cols-[minmax(0,1fr)_auto] items-center gap-2 border-t pt-1 text-sm">
                            <div className="min-w-0">
                              <strong>{rotuloDe(TIPOS_GADO, e.tipo)}</strong>
                              {e.quantidade > 0 && ` · ${e.quantidade} animais`}
                              {e.peso_medio != null && ` · ${numero(e.peso_medio)} kg`}
                              {e.grupo_destino_id && ` → ${gs.find((x) => x.id === e.grupo_destino_id)?.nome ?? ""}`}
                              {e.observacao && ` · ${e.observacao}`}
                              <div>
                                <Assinatura autor={e.autor} data={e.data} />
                              </div>
                            </div>
                            <BotaoExcluir
                              oQue="este evento"
                              onConfirmar={() => acoes.remover("gado_eventos", e.id, "fazenda", `excluiu um evento de ${g.nome}`)}
                            />
                          </li>
                        ))}
                    </ul>
                  </div>
                ))}
              </div>
            )}
          </Secao>
        </TabsContent>

        <TabsContent value="implementos">
          <Secao
            titulo="Implementos"
            acao={
              <Formulario
                titulo="Novo implemento"
                pastaFotos="implementos"
                campos={[
                  { nome: "nome", rotulo: "Nome", obrigatorio: true },
                  { nome: "observacoes", rotulo: "Observações", tipo: "area" },
                  { nome: "foto_url", rotulo: "Foto do equipamento", tipo: "foto" },
                  { nome: "nota_url", rotulo: "Foto da nota fiscal", tipo: "foto" },
                ]}
                gatilho={
                  <Button>
                    <Plus aria-hidden /> Novo implemento
                  </Button>
                }
                onSalvar={async (v) => {
                  await acoes.criar(
                    "implementos",
                    {
                      nome: v.txt("nome"),
                      observacoes: v.txt("observacoes"),
                      foto_url: v.foto("foto_url") ?? null,
                      nota_url: v.foto("nota_url") ?? null,
                    },
                    "fazenda",
                    `cadastrou o implemento ${v.txt("nome")}`,
                  );
                }}
              />
            }
          >
            <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
              {imps.map((i) => (
                <div key={i.id} className="grid content-start gap-3 rounded-2xl border bg-card p-4 shadow-soft">
                  <h3 className="text-xl font-bold">{i.nome}</h3>
                  <div className="grid grid-cols-2 gap-2 text-center text-xs font-bold">
                    <div className="grid gap-1">
                      <Foto caminho={i.foto_url} alt={`Foto de ${i.nome}`} />
                      Equipamento
                    </div>
                    <div className="grid gap-1">
                      <Foto caminho={i.nota_url} alt={`Nota fiscal de ${i.nome}`} />
                      Nota fiscal
                    </div>
                  </div>
                  {i.observacoes && <p className="text-sm text-muted-foreground">{i.observacoes}</p>}
                  <div className="flex gap-2">
                    <Formulario
                      titulo={`Editar ${i.nome}`}
                      pastaFotos="implementos"
                      campos={[
                        { nome: "nome", rotulo: "Nome", obrigatorio: true },
                        { nome: "observacoes", rotulo: "Observações", tipo: "area" },
                        { nome: "foto_url", rotulo: "Foto do equipamento", tipo: "foto" },
                        { nome: "nota_url", rotulo: "Foto da nota fiscal", tipo: "foto" },
                      ]}
                      inicial={{ nome: i.nome, observacoes: i.observacoes }}
                      gatilho={
                        <Button size="sm" variant="outline">
                          <Pencil aria-hidden /> Editar e fotos
                        </Button>
                      }
                      onSalvar={async (v) => {
                        const foto = v.foto("foto_url");
                        const nota = v.foto("nota_url");
                        await acoes.editar(
                          "implementos",
                          i.id,
                          {
                            nome: v.txt("nome"),
                            observacoes: v.txt("observacoes"),
                            ...(foto ? { foto_url: foto } : {}),
                            ...(nota ? { nota_url: nota } : {}),
                          },
                          "fazenda",
                          `atualizou o implemento ${v.txt("nome")}`,
                        );
                      }}
                    />
                    <BotaoExcluir
                      oQue={`o implemento ${i.nome}`}
                      onConfirmar={() => acoes.remover("implementos", i.id, "fazenda", `excluiu o implemento ${i.nome}`)}
                    />
                  </div>
                </div>
              ))}
            </div>
          </Secao>
        </TabsContent>
      </Tabs>
    </>
  );
}
