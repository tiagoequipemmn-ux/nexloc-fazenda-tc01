import { fireEvent, render, screen, waitFor } from "@testing-library/react";
import { toast } from "sonner";
import { beforeEach, describe, expect, it, vi } from "vitest";

import { Formulario, Valores } from "@/components/formulario";
import { enviarFoto } from "@/lib/db";

vi.mock("@/lib/db", () => ({ enviarFoto: vi.fn() }));
vi.mock("sonner", () => ({ toast: { error: vi.fn(), success: vi.fn(), warning: vi.fn() } }));

const campos = [
  { nome: "codigo", rotulo: "Código", obrigatorio: true },
  { nome: "ano", rotulo: "Ano", tipo: "numero" as const },
  { nome: "serial", rotulo: "Número de série" },
  { nome: "horimetro", rotulo: "Horímetro", tipo: "numero" as const },
  { nome: "horimetro_data", rotulo: "Data do horímetro", tipo: "data" as const },
  { nome: "foto_url", rotulo: "Foto", tipo: "foto" as const },
];

function abrirFormulario(onSalvar: (valores: Valores) => Promise<void>) {
  render(
    <Formulario
      titulo="Nova máquina"
      campos={campos}
      gatilho={<button>Nova máquina</button>}
      onSalvar={onSalvar}
    />,
  );
  fireEvent.click(screen.getByRole("button", { name: "Nova máquina" }));
  fireEvent.change(screen.getByLabelText("Código"), { target: { value: "TR-TESTE" } });
}

async function valoresSalvos(onSalvar: ReturnType<typeof vi.fn>) {
  await waitFor(() => expect(onSalvar).toHaveBeenCalledOnce());
  return onSalvar.mock.calls[0]?.[0] as Valores;
}

describe("Cadastro de máquina", () => {
  beforeEach(() => vi.clearAllMocks());

  it("aceita ano, série, data e horímetro em branco", async () => {
    const salvar = vi.fn().mockResolvedValue(undefined);
    abrirFormulario(salvar);
    fireEvent.click(screen.getByRole("button", { name: "Salvar" }));

    const valores = await valoresSalvos(salvar);
    expect(valores.numOuNulo("ano")).toBeNull();
    expect(valores.txt("serial")).toBe("");
    expect(valores.txt("horimetro_data")).toBe("");
    expect(valores.num("horimetro")).toBe(0);
  });

  it("aceita horímetro zero sem exigir os demais campos", async () => {
    const salvar = vi.fn().mockResolvedValue(undefined);
    abrirFormulario(salvar);
    fireEvent.change(screen.getByLabelText("Horímetro"), { target: { value: "0" } });
    fireEvent.click(screen.getByRole("button", { name: "Salvar" }));

    const valores = await valoresSalvos(salvar);
    expect(valores.numOuNulo("horimetro")).toBe(0);
    expect(valores.num("horimetro")).toBe(0);
  });

  it("salva os dados mesmo quando o envio da foto falha", async () => {
    vi.mocked(enviarFoto).mockRejectedValue(new Error("Falha simulada de rede"));
    const salvar = vi.fn().mockResolvedValue(undefined);
    abrirFormulario(salvar);
    fireEvent.change(screen.getByLabelText("Foto"), {
      target: { files: [new File(["foto"], "1743.jpg", { type: "image/jpeg" })] },
    });
    fireEvent.click(screen.getByRole("button", { name: "Salvar" }));

    const valores = await valoresSalvos(salvar);
    expect(valores.foto("foto_url")).toBeUndefined();
    expect(toast.warning).toHaveBeenCalledWith(
      "Dados salvos sem a foto. Edite o registro para tentar enviá-la de novo.",
    );
    await waitFor(() => expect(screen.queryByRole("dialog")).not.toBeInTheDocument());
  });
});
