import { createFileRoute, Link, useNavigate } from "@tanstack/react-router";
import { ArrowLeft, ClipboardCheck, Gauge, Pencil, Plus, Wrench } from "lucide-react";

import { Assinatura, BotaoExcluir, Carregando, Foto, Item, Secao, Vazio } from "@/components/comuns";
import { Formulario } from "@/components/formulario";
import { Button } from "@/components/ui/button";
import { brl, dataBr, hoje, horas, proximaTroca, statusManutencao } from "@/lib/calc";
import { useAcoes, useTabela } from "@/lib/db";
import { CAMPOS_MAQUINA, ITENS_CHECKLIST, cabeca } from "@/lib/opcoes";

export const Route = createFileRoute("/maquinas/$id")({
  head: () => cabeca("Máquina", "Horímetro, manutenção, serviços e checklist diário da máquina."),
  component: Detalhe,
});

const STATUS = {
  a_definir: { texto: "A definir", classe: "bg-muted text-muted-foreground" },
  em_dia: { texto: "Em dia", classe: "bg-primary/15 text-primary" },
  proxima: { texto: "Está chegando", classe: "bg-warning/20" },
  vencida: { texto: "Vencida", classe: "bg-destructive/15 text-destructive" },
};

function Detalhe() {
  const { id } = Route.useParams();
  const navigate = useNavigate();
  const acoes = useAcoes();
  const maquinas = useTabela("maquinas");
  const sistemas = useTabela("sistemas_manutencao");
  const servicos = useTabela("servicos_maquina");
  const leituras = useTabela("leituras_horimetro");
  const checklists = useTabela("checklists");

  if (maquinas.isLoading) return <Carregando />;
  const m = maquinas.data?.find((x) => x.id === id);
  if (!m) {
    return (
      <Vazio>
        Máquina não encontrada.{" "}
        <Link to="/maquinas" className="font-bold text-primary">
          Voltar para a frota
        </Link>
      </Vazio>
    );
  }
  const sis = (sistemas.data ?? []).filter((s) => s.maquina_id === id).reverse();
  const serv = (servicos.data ?? []).filter((s) => s.maquina_id === id);
  const leit = (leituras.data ?? []).filter((l) => l.maquina_id === id);
  const chk = (checklists.data ?? []).filter((c) => c.maquina_id === id);
  const totalServicos = serv.reduce((s, x) => s + x.valor, 0);

  return (
    <>
      <Link to="/maquinas" className="flex items-center gap-1 text-sm font-bold text-primary">
        <ArrowLeft className="size-4" aria-hidden /> Todas as máquinas
      </Link>

      <div className="grid gap-4 rounded-2xl border bg-card p-4 shadow-soft md:grid-cols-[16rem_minmax(0,1fr)]">
        <Foto caminho={m.foto_url} alt={`Foto de ${m.codigo}`} />
        <div className="grid content-start gap-3">
          <div>
            <h1 className="text-3xl font-extrabold text-primary">{m.codigo}</h1>
            <p className="font-semibold">
              {[m.nome, m.marca_modelo, m.ano].filter(Boolean).join(" · ") || "Dados a completar"}
            </p>
            {m.serial && <p className="text-sm text-muted-foreground">Número de série: {m.serial}</p>}
            {m.observacoes && <p className="text-sm text-muted-foreground">{m.observacoes}</p>}
          </div>
          <div className="flex flex-wrap gap-3">
            <div className="rounded-xl bg-sun px-4 py-2 text-secondary-foreground">
              <div className="text-xs font-bold">Horímetro atual</div>
              <div className="font-display text-2xl font-bold">{horas(m.horimetro)}</div>
              {m.horimetro_data && <div className="text-xs">Leitura de {dataBr(m.horimetro_data)}</div>}
            </div>
            <div className="rounded-xl bg-muted px-4 py-2">
              <div className="text-xs font-bold">Serviços ({serv.length})</div>
              <div className="font-display text-2xl font-bold">{brl(totalServicos)}</div>
            </div>
          </div>
          <div className="flex flex-wrap gap-2">
            <Formulario
              titulo="Lançar leitura de horímetro"
              campos={[
                { nome: "horas", rotulo: "Horímetro (h)", tipo: "numero", obrigatorio: true },
                { nome: "data", rotulo: "Data", tipo: "data", obrigatorio: true },
              ]}
              inicial={{ data: hoje() }}
              gatilho={
                <Button>
                  <Gauge aria-hidden /> Lançar horímetro
                </Button>
              }
              onSalvar={async (v) => {
                await acoes.criar(
                  "leituras_horimetro",
                  { maquina_id: id, horas: v.num("horas"), data: v.txt("data") },
                  "maquinas",
                  `lançou horímetro de ${m.codigo}: ${horas(v.num("horas"))}`,
                );
                await acoes.editar("maquinas", id, { horimetro: v.num("horas"), horimetro_data: v.txt("data") }, "maquinas", "");
              }}
            />
            <Formulario
              titulo="Lançar serviço"
              campos={[
                { nome: "descricao", rotulo: "O que foi feito", obrigatorio: true },
                {
                  nome: "sistema_id",
                  rotulo: "Sistema de manutenção",
                  tipo: "selecao",
                  opcoes: sis.map((s) => ({ valor: s.id, rotulo: s.nome })),
                  dica: "Escolha um sistema para reiniciar a contagem da próxima troca.",
                },
                { nome: "horimetro", rotulo: "Horímetro no serviço (h)", tipo: "numero" },
                { nome: "valor", rotulo: "Valor (R$)", tipo: "numero" },
                { nome: "data", rotulo: "Data", tipo: "data", obrigatorio: true },
              ]}
              inicial={{ data: hoje(), horimetro: String(m.horimetro).replace(".", ",") }}
              gatilho={
                <Button variant="secondary">
                  <Wrench aria-hidden /> Lançar serviço
                </Button>
              }
              onSalvar={async (v) => {
                const sistema = v.idOuNulo("sistema_id");
                const h = v.numOuNulo("horimetro");
                await acoes.criar(
                  "servicos_maquina",
                  {
                    maquina_id: id,
                    sistema_id: sistema,
                    descricao: v.txt("descricao"),
                    horimetro: h,
                    valor: v.num("valor"),
                    data: v.txt("data"),
                  },
                  "maquinas",
                  `lançou serviço em ${m.codigo}: ${v.txt("descricao")} (${brl(v.num("valor"))})`,
                );
                if (sistema && h != null) {
                  await acoes.editar("sistemas_manutencao", sistema, { ultima_troca_h: h, ultima_troca_data: v.txt("data") }, "maquinas", "");
                }
              }}
            />
            <Formulario
              titulo="Checklist diário"
              descricao="Marque o que está em ordem."
              campos={[
                ...ITENS_CHECKLIST.map((item, i) => ({ nome: `item${i}`, rotulo: item, tipo: "caixa" as const })),
                { nome: "observacoes", rotulo: "Observações", tipo: "area" },
                { nome: "data", rotulo: "Data", tipo: "data", obrigatorio: true },
              ]}
              inicial={{ data: hoje() }}
              gatilho={
                <Button variant="outline">
                  <ClipboardCheck aria-hidden /> Checklist diário
                </Button>
              }
              onSalvar={async (v) => {
                const itens = ITENS_CHECKLIST.map((item, i) => ({ item, ok: v.sim(`item${i}`) }));
                await acoes.criar(
                  "checklists",
                  { maquina_id: id, itens, observacoes: v.txt("observacoes"), data: v.txt("data") },
                  "maquinas",
                  `fez o checklist diário de ${m.codigo} (${itens.filter((x) => x.ok).length} de ${itens.length} OK)`,
                );
              }}
            />
            <Formulario
              titulo={`Editar ${m.codigo}`}
              campos={CAMPOS_MAQUINA}
              pastaFotos="maquinas"
              inicial={{
                codigo: m.codigo,
                nome: m.nome,
                marca_modelo: m.marca_modelo,
                ano: m.ano == null ? "" : String(m.ano),
                serial: m.serial,
                horimetro_data: m.horimetro_data ?? "",
                horimetro: String(m.horimetro).replace(".", ","),
                observacoes: m.observacoes,
              }}
              gatilho={
                <Button variant="outline">
                  <Pencil aria-hidden /> Editar
                </Button>
              }
              onSalvar={async (v) => {
                const foto = v.foto("foto_url");
                await acoes.editar(
                  "maquinas",
                  id,
                  {
                    codigo: v.txt("codigo"),
                    nome: v.txt("nome"),
                    marca_modelo: v.txt("marca_modelo"),
                    ano: v.numOuNulo("ano"),
                    serial: v.txt("serial"),
                    horimetro_data: v.txt("horimetro_data") || null,
                    horimetro: v.num("horimetro"),
                    observacoes: v.txt("observacoes"),
                    ...(foto ? { foto_url: foto } : {}),
                  },
                  "maquinas",
                  `editou os dados de ${v.txt("codigo")}`,
                );
              }}
            />
            <BotaoExcluir
              rotulo="Excluir"
              oQue={`a máquina ${m.codigo}`}
              onConfirmar={async () => {
                await acoes.remover("maquinas", id, "maquinas", `excluiu a máquina ${m.codigo}`);
                await navigate({ to: "/maquinas" });
              }}
            />
          </div>
        </div>
      </div>

      <Secao
        titulo={`Manutenção (${sis.length} sistemas)`}
        acao={
          <Formulario
            titulo="Novo sistema de manutenção"
            campos={[
              { nome: "nome", rotulo: "Sistema", obrigatorio: true },
              { nome: "intervalo_horas", rotulo: "Intervalo (h)", tipo: "numero", obrigatorio: true },
              { nome: "ultima_troca_h", rotulo: "Última troca (horímetro)", tipo: "numero" },
              { nome: "ultima_troca_data", rotulo: "Data da última troca", tipo: "data" },
            ]}
            gatilho={
              <Button variant="outline">
                <Plus aria-hidden /> Sistema
              </Button>
            }
            onSalvar={async (v) => {
              await acoes.criar(
                "sistemas_manutencao",
                {
                  maquina_id: id,
                  nome: v.txt("nome"),
                  intervalo_horas: v.num("intervalo_horas"),
                  ultima_troca_h: v.numOuNulo("ultima_troca_h"),
                  ultima_troca_data: v.txt("ultima_troca_data") || null,
                },
                "maquinas",
                `adicionou o sistema ${v.txt("nome")} em ${m.codigo}`,
              );
            }}
          />
        }
      >
        {sis.length === 0 ? (
          <Vazio>Nenhum sistema de manutenção cadastrado.</Vazio>
        ) : (
          <div className="grid gap-2 md:grid-cols-2">
            {sis.map((s) => {
              const proxima = proximaTroca(s.ultima_troca_h, s.intervalo_horas);
              const st = STATUS[statusManutencao(m.horimetro, proxima)];
              return (
                <Item key={s.id}>
                  <div className="min-w-0">
                    <div className="flex flex-wrap items-center gap-2">
                      <span className="font-bold">{s.nome}</span>
                      <span className={`rounded-full px-2 py-0.5 text-xs font-bold ${st.classe}`}>{st.texto}</span>
                    </div>
                    <div className="text-sm text-muted-foreground">
                      {s.ultima_troca_h != null && <>Última troca: {s.ultima_troca_data ? `${dataBr(s.ultima_troca_data)} · ` : ""}{horas(s.ultima_troca_h)}<br /></>}
                      A cada {horas(s.intervalo_horas)} ·{" "}
                      {proxima == null
                        ? "informe a última troca"
                        : `próxima às ${horas(proxima)} (faltam ${horas(Math.max(0, proxima - m.horimetro))})`}
                    </div>
                  </div>
                  <div className="flex">
                    <Formulario
                      titulo={`Editar ${s.nome}`}
                      campos={[
                        { nome: "nome", rotulo: "Sistema", obrigatorio: true },
                        { nome: "intervalo_horas", rotulo: "Intervalo (h)", tipo: "numero", obrigatorio: true },
                        { nome: "ultima_troca_h", rotulo: "Última troca (horímetro)", tipo: "numero" },
              { nome: "ultima_troca_data", rotulo: "Data da última troca", tipo: "data" },
                      ]}
                      inicial={{
                        nome: s.nome,
                        intervalo_horas: String(s.intervalo_horas).replace(".", ","),
                        ultima_troca_h: s.ultima_troca_h == null ? "" : String(s.ultima_troca_h).replace(".", ","),
                        ultima_troca_data: s.ultima_troca_data ?? "",
                      }}
                      gatilho={
                        <Button variant="ghost" size="icon" aria-label={`Editar ${s.nome}`}>
                          <Pencil aria-hidden />
                        </Button>
                      }
                      onSalvar={async (v) => {
                        await acoes.editar(
                          "sistemas_manutencao",
                          s.id,
                          {
                            nome: v.txt("nome"),
                            intervalo_horas: v.num("intervalo_horas"),
                            ultima_troca_h: v.numOuNulo("ultima_troca_h"),
                  ultima_troca_data: v.txt("ultima_troca_data") || null,
                          },
                          "maquinas",
                          `atualizou ${v.txt("nome")} em ${m.codigo}`,
                        );
                      }}
                    />
                    <BotaoExcluir
                      oQue={`o sistema ${s.nome}`}
                      onConfirmar={() =>
                        acoes.remover("sistemas_manutencao", s.id, "maquinas", `excluiu o sistema ${s.nome} de ${m.codigo}`)
                      }
                    />
                  </div>
                </Item>
              );
            })}
          </div>
        )}
      </Secao>

      <Secao titulo={`Serviços (${serv.length}) · ${brl(totalServicos)}`}>
        {serv.length === 0 ? (
          <Vazio>Nenhum serviço lançado.</Vazio>
        ) : (
          <div className="grid gap-2">
            {serv.map((s) => (
              <Item key={s.id}>
                <div className="min-w-0">
                  <div className="font-bold">
                    {s.descricao} · {brl(s.valor)}
                  </div>
                  {s.horimetro != null && <p className="text-sm text-muted-foreground">Horímetro no serviço: {horas(s.horimetro)}</p>}
                  <Assinatura autor={s.autor} data={s.data} />
                </div>
                <BotaoExcluir
                  oQue={`o serviço “${s.descricao}”`}
                  onConfirmar={() =>
                    acoes.remover("servicos_maquina", s.id, "maquinas", `excluiu um serviço de ${m.codigo}: ${s.descricao}`)
                  }
                />
              </Item>
            ))}
          </div>
        )}
      </Secao>

      <Secao titulo="Checklists diários">
        {chk.length === 0 ? (
          <Vazio>Nenhum checklist feito ainda.</Vazio>
        ) : (
          <div className="grid gap-2">
            {chk.map((c) => {
              const itens = (Array.isArray(c.itens) ? c.itens : []) as unknown as { item: string; ok: boolean }[];
              const faltando = itens.filter((x) => !x.ok).map((x) => x.item);
              return (
                <Item key={c.id}>
                  <div className="min-w-0">
                    <div className="font-bold">
                      {itens.length - faltando.length} de {itens.length} itens OK
                    </div>
                    {faltando.length > 0 && (
                      <div className="text-sm text-destructive">Atenção: {faltando.join(", ")}</div>
                    )}
                    {c.observacoes && <div className="text-sm">{c.observacoes}</div>}
                    <Assinatura autor={c.autor} data={c.data} />
                  </div>
                  <BotaoExcluir
                    oQue="este checklist"
                    onConfirmar={() => acoes.remover("checklists", c.id, "maquinas", `excluiu um checklist de ${m.codigo}`)}
                  />
                </Item>
              );
            })}
          </div>
        )}
      </Secao>

      <Secao titulo="Leituras de horímetro">
        {leit.length === 0 ? (
          <Vazio>Nenhuma leitura lançada.</Vazio>
        ) : (
          <div className="grid gap-2">
            {leit.map((l) => (
              <Item key={l.id}>
                <div className="min-w-0">
                  <div className="font-bold">{horas(l.horas)}</div>
                  <Assinatura autor={l.autor} data={l.data} />
                </div>
                <BotaoExcluir
                  oQue="esta leitura"
                  onConfirmar={() => acoes.remover("leituras_horimetro", l.id, "maquinas", `excluiu uma leitura de ${m.codigo}`)}
                />
              </Item>
            ))}
          </div>
        )}
      </Secao>
    </>
  );
}
