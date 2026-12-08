import { useState, type FormEvent, type ReactNode } from "react";
import { toast } from "sonner";

import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { paraNumero } from "@/lib/calc";
import { enviarFoto } from "@/lib/db";

export type Campo = {
  nome: string;
  rotulo: string;
  tipo?: "texto" | "numero" | "data" | "selecao" | "area" | "caixa" | "foto";
  opcoes?: { valor: string; rotulo: string }[];
  obrigatorio?: boolean;
  dica?: string;
};

type Dados = Record<string, string | boolean>;

export class Valores {
  constructor(
    private dados: Dados,
    private fotos: Record<string, string>,
  ) {}
  txt(nome: string) {
    const v = this.dados[nome];
    return typeof v === "string" ? v.trim() : "";
  }
  num(nome: string) {
    return paraNumero(this.txt(nome)) ?? 0;
  }
  numOuNulo(nome: string) {
    return paraNumero(this.txt(nome));
  }
  idOuNulo(nome: string) {
    return this.txt(nome) || null;
  }
  sim(nome: string) {
    return this.dados[nome] === true;
  }
  /** Caminho da foto recém-enviada; undefined quando nenhuma foto nova foi escolhida. */
  foto(nome: string) {
    return this.fotos[nome];
  }
}

export class ErroDeFormulario extends Error {}

const seletor =
  "h-10 w-full rounded-md border border-input bg-background px-3 text-sm focus-visible:outline-hidden focus-visible:ring-2 focus-visible:ring-ring";

export function Formulario({
  titulo,
  descricao,
  campos,
  inicial,
  gatilho,
  onSalvar,
  resumo,
  pastaFotos = "geral",
}: {
  titulo: string;
  descricao?: string | undefined;
  campos: Campo[];
  inicial?: Dados | undefined;
  gatilho: ReactNode;
  onSalvar: (valores: Valores) => Promise<void>;
  resumo?: ((valores: Valores) => ReactNode) | undefined;
  pastaFotos?: string;
}) {
  const [aberto, setAberto] = useState(false);
  const [dados, setDados] = useState<Dados>({});
  const [arquivos, setArquivos] = useState<Record<string, File>>({});
  const [salvando, setSalvando] = useState(false);

  const abrir = (abrindo: boolean) => {
    if (abrindo) {
      setDados({ ...inicial });
      setArquivos({});
    }
    setAberto(abrindo);
  };
  const mudar = (nome: string, valor: string | boolean) =>
    setDados((d) => ({ ...d, [nome]: valor }));

  const enviar = async (e: FormEvent) => {
    e.preventDefault();
    for (const c of campos) {
      if (c.tipo === "numero" && paraNumero(String(dados[c.nome] ?? "")) == null) {
        if (c.obrigatorio || String(dados[c.nome] ?? "").trim()) {
          toast.error(`Confira o campo "${c.rotulo}".`);
          return;
        }
      }
    }
    setSalvando(true);
    try {
      const fotos: Record<string, string> = {};
      let fotoPendente = false;
      for (const [nome, arquivo] of Object.entries(arquivos)) {
        try {
          fotos[nome] = await enviarFoto(arquivo, pastaFotos);
        } catch (erro) {
          // A foto pode ser reenviada depois; ela nunca cancela o salvamento dos dados.
          console.error("Não foi possível enviar a foto", erro);
          fotoPendente = true;
        }
      }
      await onSalvar(new Valores(dados, fotos));
      if (fotoPendente) {
        toast.warning("Dados salvos sem a foto. Edite o registro para tentar enviá-la de novo.");
      } else {
        toast.success("Salvo!");
      }
      setAberto(false);
    } catch (erro) {
      // Erros de banco já avisam o usuário em useAcoes; aqui o formulário só continua aberto.
      if (erro instanceof ErroDeFormulario) toast.error(erro.message);
      else console.error(erro);
    } finally {
      setSalvando(false);
    }
  };

  return (
    <Dialog open={aberto} onOpenChange={abrir}>
      <DialogTrigger asChild>{gatilho}</DialogTrigger>
      <DialogContent className="max-h-[90vh] overflow-y-auto sm:max-w-md">
        <DialogHeader>
          <DialogTitle className="text-xl">{titulo}</DialogTitle>
          <DialogDescription>{descricao ?? "Preencha e toque em salvar."}</DialogDescription>
        </DialogHeader>
        <form onSubmit={enviar} className="grid gap-4">
          {campos.map((c) => {
            const id = `campo-${c.nome}`;
            const valor = dados[c.nome];
            const texto = typeof valor === "string" ? valor : "";
            if (c.tipo === "caixa") {
              return (
                <label key={c.nome} htmlFor={id} className="flex items-center gap-3 text-sm font-semibold">
                  <input
                    id={id}
                    type="checkbox"
                    className="size-5 accent-primary"
                    checked={valor === true}
                    onChange={(e) => mudar(c.nome, e.target.checked)}
                  />
                  {c.rotulo}
                </label>
              );
            }
            return (
              <div key={c.nome} className="grid gap-1.5">
                <Label htmlFor={id}>{c.rotulo}</Label>
                {c.tipo === "selecao" ? (
                  <select
                    id={id}
                    className={seletor}
                    value={texto}
                    required={c.obrigatorio}
                    onChange={(e) => mudar(c.nome, e.target.value)}
                  >
                    {!c.obrigatorio && <option value="">— Nenhum —</option>}
                    {c.obrigatorio && !texto && <option value="">Escolha…</option>}
                    {c.opcoes?.map((o) => (
                      <option key={o.valor} value={o.valor}>
                        {o.rotulo}
                      </option>
                    ))}
                  </select>
                ) : c.tipo === "area" ? (
                  <Textarea id={id} value={texto} onChange={(e) => mudar(c.nome, e.target.value)} />
                ) : c.tipo === "foto" ? (
                  <Input
                    id={id}
                    type="file"
                    accept="image/*"
                    onChange={(e) => {
                      const arquivo = e.target.files?.[0];
                      setArquivos((a) => {
                        const { [c.nome]: _antigo, ...resto } = a;
                        return arquivo ? { ...resto, [c.nome]: arquivo } : resto;
                      });
                    }}
                  />
                ) : (
                  <Input
                    id={id}
                    type={c.tipo === "data" ? "date" : "text"}
                    inputMode={c.tipo === "numero" ? "decimal" : undefined}
                    value={texto}
                    required={c.obrigatorio}
                    onChange={(e) => mudar(c.nome, e.target.value)}
                  />
                )}
                {c.dica && <p className="text-xs text-muted-foreground">{c.dica}</p>}
              </div>
            );
          })}
          {resumo && (
            <div className="rounded-xl bg-accent px-4 py-3 text-sm font-semibold text-accent-foreground">
              {resumo(new Valores(dados, {}))}
            </div>
          )}
          <DialogFooter>
            <Button type="submit" size="lg" disabled={salvando} className="w-full">
              {salvando ? "Salvando…" : "Salvar"}
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}
