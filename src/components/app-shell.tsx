import { useEffect, useState, type FormEvent, type ReactNode } from "react";
import { Link } from "@tanstack/react-router";
import { Bell, Fuel, LayoutDashboard, Newspaper, Sprout, Tractor, UserRound } from "lucide-react";

import mascote from "@/assets/mascote.webp";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover";
import { useTabela, useTempoReal } from "@/lib/db";
import { useAcesso } from "@/components/acesso-equipe";
import { useUsuario } from "@/lib/usuario";

const ABAS = [
  { to: "/", rotulo: "Painel", Icone: LayoutDashboard },
  { to: "/maquinas", rotulo: "Máquinas", Icone: Tractor },
  { to: "/custos", rotulo: "Custos", Icone: Fuel },
  { to: "/fazenda", rotulo: "Fazenda TC", Icone: Sprout },
  { to: "/atualizacoes", rotulo: "Atualizações", Icone: Newspaper },
] as const;

const VISTO = "nexloc-visto";

export function quando(iso: string) {
  return new Date(iso).toLocaleString("pt-BR", {
    day: "2-digit",
    month: "2-digit",
    hour: "2-digit",
    minute: "2-digit",
  });
}

function BoasVindas() {
  const { definirNome } = useUsuario();
  const [nome, setNome] = useState("");
  const entrar = (e: FormEvent) => {
    e.preventDefault();
    if (nome.trim()) definirNome(nome.trim());
  };
  return (
    <main className="flex min-h-screen items-center justify-center bg-sun px-4 py-10">
      <div className="w-full max-w-md rounded-3xl bg-card p-8 text-center shadow-soft">
        <img
          src={mascote}
          alt="Mascote: boi sorrindo com a marca TC ao lado de uma retroescavadeira amarela"
          width={400}
          height={400}
          fetchPriority="high"
          className="mx-auto size-48"
        />
        <h1 className="mt-2 text-3xl font-extrabold text-primary">NexLoc &amp; Fazenda TC</h1>
        <p className="mt-2 text-muted-foreground">
          Frota e fazenda num lugar só. Diga quem está usando para assinar os lançamentos.
        </p>
        <form onSubmit={entrar} className="mt-6 grid gap-3 text-left">
          <Label htmlFor="nome-usuario">Qual é o seu nome?</Label>
          <Input
            id="nome-usuario"
            value={nome}
            onChange={(e) => setNome(e.target.value)}
            placeholder="Ex.: Tiago"
            autoComplete="name"
            className="h-12 text-base"
            required
          />
          <Button type="submit" size="lg" className="h-12 text-base font-bold">
            Entrar
          </Button>
        </form>
      </div>
    </main>
  );
}

function Sino() {
  const { nome } = useUsuario();
  const { data: atividades = [] } = useTabela("atividades");
  const [visto, setVisto] = useState<string>("");

  useEffect(() => {
    setVisto(window.localStorage.getItem(VISTO) ?? new Date(0).toISOString());
  }, []);

  const novas = visto
    ? atividades.filter((a) => a.autor !== nome && a.created_at > visto).length
    : 0;

  const marcar = (aberto: boolean) => {
    if (aberto) return;
    const agora = new Date().toISOString();
    window.localStorage.setItem(VISTO, agora);
    setVisto(agora);
  };

  return (
    <Popover onOpenChange={marcar}>
      <PopoverTrigger asChild>
        <Button
          variant="ghost"
          size="icon"
          className="relative shrink-0 rounded-full bg-card/70"
          aria-label={novas ? `Notificações: ${novas} novas` : "Notificações"}
        >
          <Bell aria-hidden />
          {novas > 0 && (
            <span className="absolute -top-1 -right-1 flex min-w-5 items-center justify-center rounded-full bg-destructive px-1 text-xs font-bold text-destructive-foreground">
              {novas > 9 ? "9+" : novas}
            </span>
          )}
        </Button>
      </PopoverTrigger>
      <PopoverContent align="end" className="w-80 p-0">
        <div className="border-b px-4 py-3 font-display text-lg font-bold">Últimas atualizações</div>
        <ul className="max-h-80 divide-y overflow-y-auto">
          {atividades.length === 0 && (
            <li className="px-4 py-6 text-center text-sm text-muted-foreground">Nada por aqui ainda.</li>
          )}
          {atividades.slice(0, 8).map((a) => (
            <li key={a.id} className="px-4 py-2.5 text-sm">
              <strong>{a.autor}</strong> {a.mensagem}
              <div className="text-xs text-muted-foreground">{quando(a.created_at)}</div>
            </li>
          ))}
        </ul>
        <Link to="/atualizacoes" className="block border-t px-4 py-3 text-center text-sm font-bold text-primary">
          Ver tudo
        </Link>
      </PopoverContent>
    </Popover>
  );
}

function Interior({ children }: { children: ReactNode }) {
  const { nome, definirNome } = useUsuario();
  const acesso = useAcesso();
  useTempoReal();
  return (
    <div className="min-h-screen pb-24 md:pb-10">
      <header className="sticky top-0 z-30 bg-sun shadow-soft">
        <div className="mx-auto grid max-w-6xl grid-cols-[minmax(0,1fr)_auto] items-center gap-3 px-4 py-2">
          <Link to="/" className="flex min-w-0 items-center gap-2">
            <img src={mascote} alt="" width={400} height={400} className="size-14 shrink-0" />
            <span className="truncate font-display text-xl font-extrabold text-secondary-foreground sm:text-2xl">
              NexLoc &amp; Fazenda TC
            </span>
          </Link>
          <div className="flex items-center gap-2">
            <Button
              variant="ghost"
              className="max-w-36 rounded-full bg-card/70 px-3"
              onClick={() => definirNome(null)}
              aria-label={`Usando como ${nome}. Trocar nome`}
            >
              <UserRound aria-hidden />
              <span className="truncate">{nome}</span>
            </Button>
            <Button variant="ghost" onClick={acesso.gerenciar}>Senha da equipe</Button>
            <Button variant="ghost" onClick={acesso.sair}>Sair</Button>
            <Sino />
          </div>
        </div>
        <nav aria-label="Seções" className="hidden border-t border-secondary-foreground/10 bg-card/60 md:block">
          <div className="mx-auto flex max-w-6xl gap-1 px-4">
            {ABAS.map(({ to, rotulo, Icone }) => (
              <Link
                key={to}
                to={to}
                activeOptions={{ exact: to === "/" }}
                className="flex items-center gap-2 border-b-4 border-transparent px-4 py-3 text-sm font-bold text-secondary-foreground/75 hover:text-primary"
                activeProps={{ className: "border-primary! text-primary!" }}
              >
                <Icone className="size-4" aria-hidden /> {rotulo}
              </Link>
            ))}
          </div>
        </nav>
      </header>
      <main className="mx-auto grid max-w-6xl gap-8 px-4 py-6">{children}</main>
      <nav
        aria-label="Seções"
        className="fixed inset-x-0 bottom-0 z-30 grid grid-cols-5 border-t bg-card md:hidden"
      >
        {ABAS.map(({ to, rotulo, Icone }) => (
          <Link
            key={to}
            to={to}
            activeOptions={{ exact: to === "/" }}
            className="flex min-w-0 flex-col items-center gap-0.5 px-1 py-2 text-[11px] font-bold text-muted-foreground"
            activeProps={{ className: "text-primary! bg-accent" }}
          >
            <Icone className="size-5" aria-hidden />
            <span className="max-w-full truncate">{rotulo}</span>
          </Link>
        ))}
      </nav>
    </div>
  );
}

export function AppShell({ children }: { children: ReactNode }) {
  const { nome } = useUsuario();
  if (nome === undefined) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-sun">
        <img src={mascote} alt="Carregando NexLoc & Fazenda TC" width={400} height={400} className="size-40" />
      </div>
    );
  }
  if (nome === null) return <BoasVindas />;
  return <Interior>{children}</Interior>;
}
