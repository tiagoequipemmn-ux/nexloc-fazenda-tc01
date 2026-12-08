import type { ReactNode } from "react";
import { ImageOff, Trash2 } from "lucide-react";

import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
  AlertDialogTrigger,
} from "@/components/ui/alert-dialog";
import { Button } from "@/components/ui/button";
import { dataBr } from "@/lib/calc";
import { useFotoUrl } from "@/lib/db";
import { cn } from "@/lib/utils";

export function Foto({
  caminho,
  alt,
  className,
}: {
  caminho: string | null | undefined;
  alt: string;
  className?: string;
}) {
  const { data } = useFotoUrl(caminho);
  if (!caminho || !data) {
    return (
      <div
        className={cn(
          "flex aspect-4/3 items-center justify-center rounded-xl bg-muted text-muted-foreground",
          className,
        )}
      >
        <div className="flex flex-col items-center gap-1 text-xs">
          <ImageOff className="size-6" aria-hidden />
          {caminho ? "Carregando…" : "Sem foto"}
        </div>
      </div>
    );
  }
  return (
    <a href={data} target="_blank" rel="noreferrer" className="block">
      <img
        src={data}
        alt={alt}
        loading="lazy"
        className={cn("aspect-4/3 w-full rounded-xl object-cover", className)}
      />
    </a>
  );
}

export function BotaoExcluir({
  oQue,
  onConfirmar,
  rotulo,
}: {
  oQue: string;
  onConfirmar: () => Promise<unknown> | void;
  rotulo?: string;
}) {
  return (
    <AlertDialog>
      <AlertDialogTrigger asChild>
        {rotulo ? (
          <Button variant="outline" className="text-destructive">
            <Trash2 aria-hidden /> {rotulo}
          </Button>
        ) : (
          <Button variant="ghost" size="icon" className="shrink-0 text-destructive" aria-label={`Excluir ${oQue}`}>
            <Trash2 aria-hidden />
          </Button>
        )}
      </AlertDialogTrigger>
      <AlertDialogContent>
        <AlertDialogHeader>
          <AlertDialogTitle>Excluir {oQue}?</AlertDialogTitle>
          <AlertDialogDescription>
            Isso apaga o registro para todo mundo e não dá para desfazer.
          </AlertDialogDescription>
        </AlertDialogHeader>
        <AlertDialogFooter>
          <AlertDialogCancel>Cancelar</AlertDialogCancel>
          <AlertDialogAction
            className="bg-destructive text-destructive-foreground hover:bg-destructive/90"
            onClick={() => void Promise.resolve(onConfirmar()).catch(() => {})}
          >
            Excluir
          </AlertDialogAction>
        </AlertDialogFooter>
      </AlertDialogContent>
    </AlertDialog>
  );
}

export function Assinatura({ autor, data }: { autor: string; data: string }) {
  return (
    <span className="text-xs text-muted-foreground">
      {dataBr(data)} · por <strong className="font-bold text-foreground/80">{autor || "—"}</strong>
    </span>
  );
}

export function Vazio({ children }: { children: ReactNode }) {
  return (
    <p className="rounded-xl border border-dashed bg-card/60 px-4 py-8 text-center text-sm text-muted-foreground">
      {children}
    </p>
  );
}

export function Resumo({
  rotulo,
  valor,
  tom = "padrao",
  icone,
}: {
  rotulo: string;
  valor: string;
  tom?: "padrao" | "verde" | "amarelo" | "alerta";
  icone?: ReactNode;
}) {
  const tons = {
    padrao: "bg-card",
    verde: "bg-primary text-primary-foreground",
    amarelo: "bg-sun text-secondary-foreground",
    alerta: "bg-warning/15",
  };
  return (
    <div className={cn("rounded-2xl border p-4 shadow-soft", tons[tom])}>
      <div className="flex items-center gap-2 text-sm font-semibold opacity-80">
        {icone}
        {rotulo}
      </div>
      <div className="mt-1 font-display text-2xl font-bold">{valor}</div>
    </div>
  );
}

export function Secao({
  titulo,
  acao,
  children,
}: {
  titulo: string;
  acao?: ReactNode;
  children: ReactNode;
}) {
  return (
    <section className="grid gap-3">
      <div className="grid grid-cols-[minmax(0,1fr)_auto] items-center gap-3">
        <h2 className="truncate text-xl font-bold">{titulo}</h2>
        {acao}
      </div>
      {children}
    </section>
  );
}

export function Item({ children, className }: { children: ReactNode; className?: string }) {
  return (
    <div
      className={cn(
        "grid grid-cols-[minmax(0,1fr)_auto] items-center gap-3 rounded-xl border bg-card px-4 py-3",
        className,
      )}
    >
      {children}
    </div>
  );
}

export function Carregando() {
  return <p className="py-10 text-center text-muted-foreground">Carregando…</p>;
}
