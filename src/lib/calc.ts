// Regras de cálculo do app (sem acesso a banco), cobertas por src/test/calc.test.ts.

export const arred = (v: number, casas = 2) => {
  const f = 10 ** casas;
  return Math.round((v + Number.EPSILON) * f) / f;
};

export const totalCusto = (quantidade: number, precoUnitario: number) =>
  arred(quantidade * precoUnitario);

export const proximaTroca = (ultimaTroca: number | null, intervalo: number) =>
  ultimaTroca == null ? null : arred(ultimaTroca + intervalo, 1);

export type StatusManutencao = "a_definir" | "em_dia" | "proxima" | "vencida";

export function statusManutencao(
  horimetro: number,
  proxima: number | null,
  aviso = 50,
): StatusManutencao {
  if (proxima == null) return "a_definir";
  if (horimetro >= proxima) return "vencida";
  if (proxima - horimetro <= aviso) return "proxima";
  return "em_dia";
}

export function deltaGado(tipo: string, quantidade: number) {
  if (tipo === "nascimento" || tipo === "compra") return quantidade;
  if (tipo === "venda" || tipo === "morte" || tipo === "transferencia") return -quantidade;
  return 0;
}

export function resumoFazenda(lancamentos: { valor: number; pago: boolean }[]) {
  const total = arred(lancamentos.reduce((s, l) => s + l.valor, 0));
  const pago = arred(lancamentos.filter((l) => l.pago).reduce((s, l) => s + l.valor, 0));
  return { total, pago, pendente: arred(total - pago) };
}

export type GastoMaquina = {
  id: string | null;
  codigo: string;
  insumos: number;
  servicos: number;
  total: number;
};

export function gastosPorMaquina(
  maquinas: { id: string; codigo: string }[],
  custos: { maquina_id: string | null; quantidade: number; preco_unitario: number }[],
  servicos: { maquina_id: string; valor: number }[],
) {
  const ids = new Set(maquinas.map((m) => m.id));
  const linha = (id: string | null, codigo: string): GastoMaquina => {
    const insumos = arred(
      custos
        .filter((c) => (id ? c.maquina_id === id : !c.maquina_id || !ids.has(c.maquina_id)))
        .reduce((s, c) => s + totalCusto(c.quantidade, c.preco_unitario), 0),
    );
    const serv = arred(
      servicos.filter((s) => s.maquina_id === id).reduce((s, x) => s + x.valor, 0),
    );
    return { id, codigo, insumos, servicos: serv, total: arred(insumos + serv) };
  };
  const linhas = maquinas.map((m) => linha(m.id, m.codigo));
  const geral = linha(null, "Sem máquina");
  if (geral.total > 0) linhas.push(geral);
  return { linhas, totalFrota: arred(linhas.reduce((s, l) => s + l.total, 0)) };
}

export function mesesRecentes(hoje: Date, n = 6) {
  const meses: { chave: string; rotulo: string }[] = [];
  for (let i = n - 1; i >= 0; i--) {
    const d = new Date(hoje.getFullYear(), hoje.getMonth() - i, 1);
    const chave = `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}`;
    const rotulo = d.toLocaleDateString("pt-BR", { month: "short" }).replace(".", "");
    meses.push({ chave, rotulo: `${rotulo}/${String(d.getFullYear()).slice(2)}` });
  }
  return meses;
}

export const somaDoMes = (itens: { data: string; valor: number }[], chave: string) =>
  arred(itens.filter((i) => i.data.startsWith(chave)).reduce((s, i) => s + i.valor, 0));

/** Aceita "8912,9", "8.912,9" e "8912.9". */
export function paraNumero(texto: string): number | null {
  const t = texto.trim();
  if (!t) return null;
  const n = Number(t.includes(",") ? t.replace(/\./g, "").replace(",", ".") : t);
  return Number.isFinite(n) ? n : null;
}

export const brl = (v: number) =>
  v.toLocaleString("pt-BR", { style: "currency", currency: "BRL" });

export const horas = (v: number) =>
  `${v.toLocaleString("pt-BR", { minimumFractionDigits: 1, maximumFractionDigits: 1 })}h`;

export const numero = (v: number) => v.toLocaleString("pt-BR", { maximumFractionDigits: 2 });

export const dataBr = (d: string) => d.slice(0, 10).split("-").reverse().join("/");

export const hoje = () => new Date().toLocaleDateString("sv-SE");
