import { createFileRoute, Link } from "@tanstack/react-router";
import { AlertTriangle, Sprout, Tractor, Wallet } from "lucide-react";
import {
  Bar,
  BarChart,
  CartesianGrid,
  Cell,
  Legend,
  Pie,
  PieChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";

import { Carregando, Resumo, Secao, Vazio } from "@/components/comuns";
import { TabelaFrota } from "@/components/tabela-frota";
import {
  brl,
  gastosPorMaquina,
  horas,
  mesesRecentes,
  proximaTroca,
  resumoFazenda,
  somaDoMes,
  statusManutencao,
  totalCusto,
} from "@/lib/calc";
import { useTabela } from "@/lib/db";
import { CATEGORIAS_CUSTO, TIPOS_FAZENDA, cabeca } from "@/lib/opcoes";
import { useUsuario } from "@/lib/usuario";

export const Route = createFileRoute("/")({
  head: () =>
    cabeca("Painel", "Gastos da frota e da fazenda, manutenção das máquinas e totais do mês."),
  component: Painel,
});

const CORES = [
  "var(--chart-1)",
  "var(--chart-2)",
  "var(--chart-3)",
  "var(--chart-4)",
  "var(--chart-5)",
  "var(--chart-6)",
];
const cor = (i: number) => CORES[i % CORES.length] ?? "var(--chart-1)";
const emReais = (v: unknown) => brl(Number(v));
const eixoReais = (v: number) => (v >= 1000 ? `${Math.round(v / 100) / 10} mil` : String(v));

function Cartao({ titulo, children }: { titulo: string; children: React.ReactNode }) {
  return (
    <div className="rounded-2xl border bg-card p-4 shadow-soft">
      <h3 className="mb-3 text-lg font-bold">{titulo}</h3>
      <div className="h-64">{children}</div>
    </div>
  );
}

function Painel() {
  const { nome } = useUsuario();
  const maquinas = useTabela("maquinas");
  const sistemas = useTabela("sistemas_manutencao");
  const servicos = useTabela("servicos_maquina");
  const custos = useTabela("custos");
  const fazenda = useTabela("fazenda_lancamentos");

  if (maquinas.isLoading || servicos.isLoading || custos.isLoading || fazenda.isLoading) {
    return <Carregando />;
  }
  const ms = maquinas.data ?? [];
  const ss = servicos.data ?? [];
  const cs = custos.data ?? [];
  const fs = fazenda.data ?? [];

  const frota = gastosPorMaquina(ms, cs, ss);
  const faz = resumoFazenda(fs);

  const itensFrota = [
    ...cs.map((c) => ({ data: c.data, valor: totalCusto(c.quantidade, c.preco_unitario) })),
    ...ss.map((s) => ({ data: s.data, valor: s.valor })),
  ];
  const mensal = mesesRecentes(new Date()).map((m) => ({
    mes: m.rotulo,
    Frota: somaDoMes(itensFrota, m.chave),
    Fazenda: somaDoMes(fs, m.chave),
  }));

  const categorias = [
    ...CATEGORIAS_CUSTO.map((c) => ({
      nome: c.rotulo,
      valor: cs
        .filter((x) => x.categoria === c.valor)
        .reduce((s, x) => s + totalCusto(x.quantidade, x.preco_unitario), 0),
    })),
    { nome: "Serviços de máquinas", valor: ss.reduce((s, x) => s + x.valor, 0) },
    ...TIPOS_FAZENDA.map((t) => ({
      nome: `Fazenda: ${t.rotulo}`,
      valor: fs.filter((x) => x.tipo === t.valor).reduce((s, x) => s + x.valor, 0),
    })),
  ].filter((c) => c.valor > 0);

  const manutencao = frota.linhas
    .filter((l) => l.id)
    .map((l) => ({ maquina: l.codigo, Manutenção: l.servicos }));

  const avisos = (sistemas.data ?? [])
    .map((s) => {
      const m = ms.find((x) => x.id === s.maquina_id);
      const proxima = proximaTroca(s.ultima_troca_h, s.intervalo_horas);
      return m && proxima != null
        ? { s, m, proxima, falta: proxima - m.horimetro, status: statusManutencao(m.horimetro, proxima) }
        : null;
    })
    .filter((a) => a !== null)
    .sort((a, b) => a.falta - b.falta)
    .slice(0, 5);

  return (
    <>
      <div>
        <h1 className="text-3xl font-extrabold text-primary">Olá, {nome}!</h1>
        <p className="text-muted-foreground">Veja como estão a frota e a fazenda hoje.</p>
      </div>

      <div className="grid grid-cols-2 gap-3 lg:grid-cols-4">
        <Resumo rotulo="Total da frota" valor={brl(frota.totalFrota)} tom="amarelo" icone={<Tractor className="size-4" aria-hidden />} />
        <Resumo rotulo="Total da fazenda" valor={brl(faz.total)} tom="verde" icone={<Sprout className="size-4" aria-hidden />} />
        <Resumo rotulo="Fazenda: pendente" valor={brl(faz.pendente)} tom="alerta" icone={<AlertTriangle className="size-4" aria-hidden />} />
        <Resumo rotulo="Gasto geral" valor={brl(frota.totalFrota + faz.total)} icone={<Wallet className="size-4" aria-hidden />} />
      </div>

      <Secao titulo="Próximas manutenções">
        {avisos.length === 0 ? (
          <Vazio>Nenhuma manutenção com data marcada ainda.</Vazio>
        ) : (
          <div className="grid gap-2">
            {avisos.map((a) => (
              <Link
                key={a.s.id}
                to="/maquinas/$id"
                params={{ id: a.m.id }}
                className="grid grid-cols-[minmax(0,1fr)_auto] items-center gap-3 rounded-xl border bg-card px-4 py-3 hover:bg-accent"
              >
                <div className="min-w-0">
                  <div className="truncate font-bold">
                    {a.m.codigo} · {a.s.nome}
                  </div>
                  <div className="text-sm text-muted-foreground">
                    Próxima troca às {horas(a.proxima)} · horímetro atual {horas(a.m.horimetro)}
                  </div>
                </div>
                <span
                  className={
                    a.status === "vencida"
                      ? "rounded-full bg-destructive/15 px-3 py-1 text-sm font-bold text-destructive"
                      : a.status === "proxima"
                        ? "rounded-full bg-warning/20 px-3 py-1 text-sm font-bold"
                        : "rounded-full bg-primary/15 px-3 py-1 text-sm font-bold text-primary"
                  }
                >
                  {a.falta <= 0 ? `Vencida há ${horas(-a.falta)}` : `Faltam ${horas(a.falta)}`}
                </span>
              </Link>
            ))}
          </div>
        )}
      </Secao>

      <Secao titulo="Gráficos de gastos">
        <div className="grid gap-4 lg:grid-cols-2">
          <div className="lg:col-span-2">
            <Cartao titulo="Gastos por mês (últimos 6 meses)">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={mensal}>
                  <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="var(--border)" />
                  <XAxis dataKey="mes" tickLine={false} axisLine={false} />
                  <YAxis tickLine={false} axisLine={false} width={56} tickFormatter={eixoReais} />
                  <Tooltip formatter={emReais} cursor={{ fill: "var(--muted)" }} />
                  <Legend />
                  <Bar dataKey="Frota" stackId="g" fill="var(--chart-2)" />
                  <Bar dataKey="Fazenda" stackId="g" fill="var(--chart-1)" radius={[8, 8, 0, 0]} />
                </BarChart>
              </ResponsiveContainer>
            </Cartao>
          </div>
          <Cartao titulo="Gastos por categoria">
            {categorias.length === 0 ? (
              <Vazio>Sem gastos lançados ainda.</Vazio>
            ) : (
              <ResponsiveContainer width="100%" height="100%">
                <PieChart>
                  <Pie data={categorias} dataKey="valor" nameKey="nome" innerRadius={45} outerRadius={80} paddingAngle={2}>
                    {categorias.map((c, i) => (
                      <Cell key={c.nome} fill={cor(i)} />
                    ))}
                  </Pie>
                  <Tooltip formatter={emReais} />
                  <Legend />
                </PieChart>
              </ResponsiveContainer>
            )}
          </Cartao>
          <Cartao titulo="Manutenção por máquina">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={manutencao}>
                <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="var(--border)" />
                <XAxis dataKey="maquina" tickLine={false} axisLine={false} />
                <YAxis tickLine={false} axisLine={false} width={56} tickFormatter={eixoReais} />
                <Tooltip formatter={emReais} cursor={{ fill: "var(--muted)" }} />
                <Bar dataKey="Manutenção" fill="var(--chart-3)" radius={[8, 8, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </Cartao>
        </div>
      </Secao>

      <Secao titulo="Gastos por máquina">
        <TabelaFrota linhas={frota.linhas} total={frota.totalFrota} />
      </Secao>
    </>
  );
}
