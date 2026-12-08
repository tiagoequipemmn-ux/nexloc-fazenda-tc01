import { createServerFn } from '@tanstack/react-start';
import { z } from 'zod';
import { requireSupabaseAuth } from '@/integrations/supabase/auth-middleware';
import { donoEquipe, senhaEquipe, tabelaEquipe } from './equipe';

export const estadoEquipe = createServerFn({ method: 'GET' }).handler(async () => {
  const { clienteEquipe } = await import('./equipe.server');
  const { data, error } = await clienteEquipe().rpc('equipe_estado');
  if (error) throw new Error('Não foi possível conferir o acesso. Tente novamente.');
  const estado = data as { configurada: boolean; aviso: string | null };
  return estado;
});
export const entrarEquipe = createServerFn({ method: 'POST' })
 .inputValidator(z.object({ senha: z.string().min(1).max(128) }))
 .handler(async ({ data }) => {
   const { clienteEquipe, guardarEquipe } = await import('./equipe.server');
   const { data: token, error } = await clienteEquipe().rpc('equipe_entrar', data);
   if (error) throw new Error('Não foi possível entrar. Tente novamente.');
   if (!token) return { ok: false };
   guardarEquipe(token);
   return { ok: true };
 });
export const definirSenhaEquipe = createServerFn({ method: 'POST' })
 .inputValidator(z.object({ senha: senhaEquipe, primeira: z.boolean() }))
 .middleware([requireSupabaseAuth])
 .handler(async ({ data, context }) => {
   const { data: usuario, error: erroUsuario } = await context.supabase.auth.getUser();
   if (erroUsuario || !donoEquipe(usuario.user?.email, !!usuario.user?.email_confirmed_at)) throw new Error('Confirme o e-mail reservado ao Tiago.');
   const { error } = await context.supabase.rpc('equipe_definir_senha', data);
   if (error) throw new Error('Não foi possível definir a senha. Confirme o e-mail e tente novamente.');
   const { clienteEquipe, guardarEquipe } = await import('./equipe.server');
   const { data: token } = await clienteEquipe().rpc('equipe_entrar', { senha: data.senha });
   if (!token) throw new Error('Entre com a nova senha.');
   guardarEquipe(token);
   return { ok: true };
 });
export const sairEquipe = createServerFn({ method: 'POST' }).handler(async () => {
  const { clienteEquipe, esquecerEquipe } = await import('./equipe.server');
  await clienteEquipe().rpc('equipe_sair'); esquecerEquipe(); return { ok: true };
});
export const lerEquipe = createServerFn({ method: 'GET' }).inputValidator(z.object({ tabela: tabelaEquipe })).handler(async ({ data }) => {
 const { exigirEquipe } = await import('./equipe.server');
 const cliente = await exigirEquipe();
 const { data: linhas, error } = await cliente.from(data.tabela as 'maquinas').select('*').order('created_at', { ascending: false }).limit(data.tabela === 'atividades' ? 100 : 1000);
 if (error) throw new Error('Não foi possível carregar os dados.');
 return linhas;
});
export const alterarEquipe = createServerFn({ method: 'POST' }).inputValidator(z.object({ tabela: tabelaEquipe, acao: z.enum(['criar','editar','remover']), id: z.string().uuid().optional(), valores: z.record(z.string(), z.unknown()).default({}) })).handler(async ({ data }) => {
 const { exigirEquipe } = await import('./equipe.server');
 const cliente = await exigirEquipe();
 const tabela = cliente.from(data.tabela as 'maquinas');
 if (data.acao === 'criar') {
   const { data: linha, error } = await tabela.insert(data.valores as never).select().single();
   if (error) throw new Error('Não foi possível salvar.'); return linha;
 }
 if (!data.id) throw new Error('Informe o registro.');
 const { error } = data.acao === 'editar' ? await tabela.update(data.valores as never).eq('id', data.id) : await tabela.delete().eq('id', data.id);
 if (error) throw new Error('Não foi possível salvar.'); return null;
});
export const fotoEquipe = createServerFn({ method: 'GET' }).inputValidator(z.object({ caminho: z.string().min(1).max(300) })).handler(async ({ data }) => {
 const { exigirEquipe } = await import('./equipe.server');
 const cliente = await exigirEquipe();
 const { data: foto, error } = await cliente.storage.from('fotos').createSignedUrl(data.caminho, 300);
 if (error) throw new Error('Não foi possível abrir a foto.');
 return foto.signedUrl.replace(process.env['SUPABASE_URL']!, process.env['VITE_SUPABASE_URL'] ?? process.env['SUPABASE_URL']!);
});
export const enviarFotoEquipe = createServerFn({ method: 'POST' }).inputValidator((data: FormData) => { if (!(data instanceof FormData)) throw new Error('Foto inválida.'); return data; }).handler(async ({ data }) => {
 const { exigirEquipe } = await import('./equipe.server'); const cliente = await exigirEquipe();
 const arquivo = data.get('arquivo'); const pasta = data.get('pasta');
 if (!(arquivo instanceof File) || !arquivo.type.startsWith('image/') || arquivo.size > 10*1024*1024 || typeof pasta !== 'string' || !/^[\w-]+$/.test(pasta)) throw new Error('Envie uma imagem de até 10 MB.');
 const caminho = `${pasta}/${crypto.randomUUID()}.${arquivo.type.split('/')[1]?.replace(/[^a-z0-9]/gi,'') || 'jpg'}`;
 const { error } = await cliente.storage.from('fotos').upload(caminho, arquivo);
 if (error) throw new Error('Não foi possível enviar a foto.'); return caminho;
});
