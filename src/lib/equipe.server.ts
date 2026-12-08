import { createClient } from '@supabase/supabase-js';
import { getCookie, setCookie, deleteCookie, setResponseHeader } from '@tanstack/react-start/server';
import type { Database } from '@/integrations/supabase/types';

export function clienteEquipe() {
  setResponseHeader('Cache-Control', 'private, no-store');
  const key = process.env['SUPABASE_PUBLISHABLE_KEY']!;
  return createClient<Database>(process.env['SUPABASE_URL']!, key, {
    auth: { persistSession: false, autoRefreshToken: false },
    global: { headers: { 'x-equipe-token': getCookie('nexloc-equipe') ?? '' }, fetch: (input, init) => {
      const headers = new Headers(init?.headers);
      if (headers.get('Authorization') === `Bearer ${key}`) headers.delete('Authorization');
      headers.set('apikey', key);
      return fetch(input, { ...init, headers });
    } },
  });
}
export function guardarEquipe(token: string) {
  setCookie('nexloc-equipe', token, { httpOnly: true, secure: true, sameSite: 'none', path: '/', maxAge: 604800 });
}
export function esquecerEquipe() { deleteCookie('nexloc-equipe', { path: '/' }); }
export async function exigirEquipe() {
  const cliente = clienteEquipe();
  const { data, error } = await cliente.rpc('equipe_tem_acesso');
  if (error || !data) throw new Error('Entre novamente com a senha da equipe.');
  return cliente;
}
