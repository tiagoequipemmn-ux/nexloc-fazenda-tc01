import { createContext, useContext, useEffect, useState, type ReactNode, type FormEvent } from 'react';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { useServerFn } from '@tanstack/react-start';
import { supabase } from '@/integrations/supabase/client';
import { estadoEquipe, entrarEquipe, definirSenhaEquipe, sairEquipe } from '@/lib/equipe.functions';
import { EMAIL_TIAGO, donoEquipe, senhaEquipe } from '@/lib/equipe';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription } from '@/components/ui/dialog';
import mascote from '@/assets/mascote.webp';

const AcessoContext = createContext<{ aviso: string | null; gerenciar: () => void; sair: () => void }>({ aviso: null, gerenciar: () => {}, sair: () => {} });
export const useAcesso = () => useContext(AcessoContext);
export function AcessoEquipe({ children }: { children: ReactNode }) {
  const qc = useQueryClient();
  const estado = useServerFn(estadoEquipe);
  const entrar = useServerFn(entrarEquipe);
  const definir = useServerFn(definirSenhaEquipe);
  const sair = useServerFn(sairEquipe);
  const acesso = useQuery({ queryKey: ['acesso-equipe'], queryFn: () => estado(), retry: false });
  const [dono, setDono] = useState(false);
  const [senha, setSenha] = useState('');
  const [confirmacao, setConfirmacao] = useState('');
  const [mensagem, setMensagem] = useState('');
  const [gerenciando, setGerenciando] = useState(false);
  useEffect(() => {
    let ativo = true;
    const conferir = async () => {
      const { data } = await supabase.auth.getUser();
      if (ativo) setDono(donoEquipe(data.user?.email, !!data.user?.email_confirmed_at));
    };
    const { data: { subscription } } = supabase.auth.onAuthStateChange((event) => {
      if (event === 'SIGNED_IN' || event === 'SIGNED_OUT' || event === 'USER_UPDATED') void conferir();
    });
    void conferir();
    return () => { ativo = false; subscription.unsubscribe(); };
  }, []);
  const renovar = async () => {
    setSenha(''); setConfirmacao(''); setMensagem(''); setGerenciando(false);
    await qc.cancelQueries(); qc.clear(); await acesso.refetch();
  };
  const login = useMutation({ mutationFn: () => entrar({ data: { senha } }), onSuccess: async (r) => {
    if (r.ok) await renovar(); else setMensagem('Senha incorreta ou ainda não definida.');
  }, onError: () => setMensagem('Não foi possível entrar. Tente novamente.') });
  const salvar = useMutation({ mutationFn: () => definir({ data: { senha, primeira: !acesso.data?.configurada } }), onSuccess: renovar,
    onError: (e) => setMensagem(e.message) });
  const email = useMutation({ mutationFn: async () => {
    const { error } = await supabase.auth.signInWithOtp({ email: EMAIL_TIAGO, options: { emailRedirectTo: window.location.origin } });
    if (error) throw error;
  }, onSuccess: () => setMensagem('Confirmação solicitada. Abra o link enviado ao e-mail do Tiago neste aparelho. Confira também o spam.'),
    onError: () => setMensagem('Não foi possível enviar agora. Aguarde um pouco e tente novamente.') });
  const logout = useMutation({ mutationFn: () => sair(), onSuccess: renovar });
  const configurando = dono && (!acesso.data?.configurada || gerenciando);
  const submit = (e: FormEvent) => {
    e.preventDefault(); setMensagem('');
    if (configurando) {
      const resultado = senhaEquipe.safeParse(senha);
      if (!resultado.success) { setMensagem('Use uma senha de 8 a 128 caracteres.'); return; }
      if (senha !== confirmacao) { setMensagem('As senhas precisam ser iguais.'); return; }
      salvar.mutate();
    } else login.mutate();
  };
  const formulario = <>
    <p className="text-sm text-muted-foreground">Esta é a senha da equipe. Compartilhe somente com quem trabalha na NexLoc e na Fazenda TC.</p>
    {!acesso.data?.configurada && !dono && <p className="mt-3 text-sm">A primeira senha está reservada ao Tiago. Ele precisa confirmar o e-mail antes de defini-la.</p>}
    <form onSubmit={submit} className="mt-5 grid gap-3 text-left">
      <Label htmlFor="senha-equipe">{configurando ? 'Nova senha da equipe' : 'Senha da equipe'}</Label>
      <Input id="senha-equipe" type="password" value={senha} onChange={e => setSenha(e.target.value)} autoComplete={configurando ? 'new-password' : 'current-password'} required maxLength={128} />
      {configurando && <><Label htmlFor="confirma-equipe">Repita a nova senha</Label><Input id="confirma-equipe" type="password" value={confirmacao} onChange={e => setConfirmacao(e.target.value)} autoComplete="new-password" required maxLength={128} /></>}
      {configurando && acesso.data?.configurada && <p className="text-sm text-muted-foreground">A troca encerra os acessos anteriores. A equipe precisará entrar com a nova senha.</p>}
      <Button type="submit" disabled={login.isPending || salvar.isPending}>{configurando ? (acesso.data?.configurada ? 'Salvar nova senha' : 'Definir primeira senha') : 'Entrar com a senha'}</Button>
    </form>
    {!dono && <Button variant="outline" className="mt-3 w-full" disabled={email.isPending} onClick={() => email.mutate()}>Confirmar e-mail do Tiago</Button>}
    {!dono && <p className="mt-2 text-xs text-muted-foreground">Somente {EMAIL_TIAGO} pode definir ou trocar a senha.</p>}
    {mensagem && <p role="status" className="mt-4 text-sm">{mensagem}</p>}
  </>;
  if (acesso.isPending) return <main className="grid min-h-screen place-items-center bg-sun"><p>Conferindo acesso…</p></main>;
  if (acesso.isError) return <main className="grid min-h-screen place-items-center"><div><p>Não foi possível conferir o acesso.</p><Button onClick={() => acesso.refetch()}>Tentar novamente</Button></div></main>;
  if (!acesso.data?.aviso) return <main className="flex min-h-screen items-center justify-center bg-sun px-4 py-10"><div className="w-full max-w-md rounded-3xl bg-card p-8 text-center shadow-soft"><img src={mascote} alt="Mascote NexLoc e Fazenda TC" width={400} height={400} className="mx-auto size-40" /><h1 className="mb-4 text-2xl font-extrabold text-primary">{configurando ? 'Definir primeira senha' : 'Acesso da equipe'}</h1>{formulario}</div></main>;
  return <AcessoContext.Provider value={{ aviso: acesso.data.aviso, gerenciar: () => { setGerenciando(true); setMensagem(''); }, sair: () => logout.mutate() }}>
    {children}
    <Dialog open={gerenciando} onOpenChange={setGerenciando}><DialogContent><DialogHeader><DialogTitle>Trocar senha da equipe</DialogTitle><DialogDescription>Somente o Tiago, com seu e-mail confirmado, pode trocar a senha.</DialogDescription></DialogHeader>{formulario}</DialogContent></Dialog>
  </AcessoContext.Provider>;
}
