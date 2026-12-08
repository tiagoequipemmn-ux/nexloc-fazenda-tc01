import { brl } from "@/lib/calc";

export function TabelaFrota({
  linhas,
  total,
}: {
  linhas: { id: string | null; codigo: string; insumos: number; servicos: number; total: number }[];
  total: number;
}) {
  return (
    <div className="overflow-x-auto rounded-2xl border bg-card shadow-soft">
      <table className="w-full text-sm">
        <thead className="bg-muted text-left">
          <tr>
            <th className="px-4 py-3">Máquina</th>
            <th className="px-4 py-3 text-right">Insumos</th>
            <th className="px-4 py-3 text-right">Serviços</th>
            <th className="px-4 py-3 text-right">Total</th>
          </tr>
        </thead>
        <tbody>
          {linhas.map((l) => (
            <tr key={l.id ?? "geral"} className="border-t">
              <td className="px-4 py-3 font-bold">{l.codigo}</td>
              <td className="px-4 py-3 text-right">{brl(l.insumos)}</td>
              <td className="px-4 py-3 text-right">{brl(l.servicos)}</td>
              <td className="px-4 py-3 text-right font-bold">{brl(l.total)}</td>
            </tr>
          ))}
        </tbody>
        <tfoot>
          <tr className="border-t bg-sun font-display text-base font-bold text-secondary-foreground">
            <td className="px-4 py-3" colSpan={3}>
              Total da frota
            </td>
            <td className="px-4 py-3 text-right">{brl(total)}</td>
          </tr>
        </tfoot>
      </table>
    </div>
  );
}
