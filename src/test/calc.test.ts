import { describe, expect, it } from "vitest";

import {
  deltaGado,
  gastosPorMaquina,
  paraNumero,
  proximaTroca,
  resumoFazenda,
  statusManutencao,
  totalCusto,
} from "@/lib/calc";

describe("regras de cálculo", () => {
  it("custo = quantidade x preço unitário", () => {
    expect(totalCusto(40, 6.19)).toBe(247.6);
  });

  it("próxima troca do óleo do motor da NX-01 cai em 9136,1h", () => {
    expect(proximaTroca(8886.1, 250)).toBe(9136.1);
    expect(statusManutencao(8912.9, 9136.1)).toBe("em_dia");
    expect(statusManutencao(9136.1, 9136.1)).toBe("vencida");
    expect(proximaTroca(null, 500)).toBeNull();
  });


  it.each([
    [8886.1, 250, 9136.1],
    [8901.7, 250, 9151.7],
    [8886.1, 500, 9386.1],
    [8886.1, 1000, 9886.1],
    [8886.1, 2000, 10886.1],
  ])("última troca %s + intervalo %s = próxima %s", (ultima, intervalo, proxima) => {
    expect(proximaTroca(ultima, intervalo)).toBe(proxima);
  });

  it("eventos do gado mudam a contagem só quando entram ou saem animais", () => {
    expect(deltaGado("nascimento", 3)).toBe(3);
    expect(deltaGado("compra", 10)).toBe(10);
    expect(deltaGado("venda", 4)).toBe(-4);
    expect(deltaGado("morte", 1)).toBe(-1);
    expect(deltaGado("transferencia", 5)).toBe(-5);
    expect(deltaGado("vacinacao", 20)).toBe(0);
    expect(deltaGado("vermifugacao", 20)).toBe(0);
    expect(deltaGado("pesagem", 20)).toBe(0);
  });

  it("fazenda: total, pago e pendente", () => {
    expect(
      resumoFazenda([
        { valor: 1000, pago: true },
        { valor: 350.5, pago: false },
      ]),
    ).toEqual({ total: 1350.5, pago: 1000, pendente: 350.5 });
  });

  it("gastos por máquina somam insumos e serviços, e a frota soma tudo", () => {
    const r = gastosPorMaquina(
      [
        { id: "nx", codigo: "NX-01" },
        { id: "tr", codigo: "TR-01" },
      ],
      [
        { maquina_id: "nx", quantidade: 10, preco_unitario: 6 },
        { maquina_id: null, quantidade: 2, preco_unitario: 15 },
      ],
      [0, 0, 0, 236, 50].map((valor) => ({ maquina_id: "nx", valor })),
    );
    expect(r.linhas[0]).toMatchObject({ codigo: "NX-01", insumos: 60, servicos: 286, total: 346 });
    expect(r.linhas[1]).toMatchObject({ codigo: "TR-01", total: 0 });
    expect(r.linhas[2]).toMatchObject({ codigo: "Sem máquina", total: 30 });
    expect(r.totalFrota).toBe(376);
  });

  it("lê números digitados com vírgula", () => {
    expect(paraNumero("8912,9")).toBe(8912.9);
    expect(paraNumero("8.912,9")).toBe(8912.9);
    expect(paraNumero("8912.9")).toBe(8912.9);
    expect(paraNumero("")).toBeNull();
  });
});
