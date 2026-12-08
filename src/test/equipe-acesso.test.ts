import { describe, it, expect } from 'vitest';
import { readFileSync } from 'node:fs';
import { createClient } from '@supabase/supabase-js';

// Exercita as permissões reais sem definir senha nem criar conta para a equipe.
const env = Object.fromEntries(readFileSync('.env', 'utf8').split('\n').filter(s => s.includes('=')).map(s => { const i=s.indexOf('='); return [s.slice(0,i), s.slice(i+1).replace(/^"|"$/g,'')]; }));
function visitante() {
 const key=env['SUPABASE_PUBLISHABLE_KEY']!;
 return createClient(env['SUPABASE_URL']!,key,{auth:{persistSession:false,autoRefreshToken:false},global:{fetch:(input,init)=>{
  const headers=new Headers(init?.headers); if(headers.get('Authorization')===`Bearer ${key}`) headers.delete('Authorization'); headers.set('apikey',key); return fetch(input,{...init,headers});
 }}});
}
describe('Dados da equipe sem senha',()=>{
 it('não dá acesso nem devolve máquinas',async()=>{const c=visitante();const acesso=await c.rpc('equipe_tem_acesso');expect(acesso.error).toBeNull();expect(acesso.data).toBe(false);const r=await c.from('maquinas').select('id');expect(r.error).toBeNull();expect(r.data).toEqual([]);});
 it('não permite criar um lançamento',async()=>{const r=await visitante().from('atividades').insert({autor:'Teste de proteção',area:'maquinas',mensagem:'Este registro não pode ser criado'});expect(r.error?.code).toBe('42501');});
 it('não permite editar ou apagar registros',async()=>{const c=visitante();const editar=await c.from('atividades').update({mensagem:'Este texto não pode ser salvo'}).not('id','is',null).select('id');expect(editar.data).toEqual([]);const apagar=await c.from('atividades').delete().not('id','is',null).select('id');expect(apagar.data).toEqual([]);});
 it('não permite definir a senha sem confirmação do Tiago',async()=>{const r=await visitante().rpc('equipe_definir_senha',{senha:'Valor somente para testar recusa',primeira:true});expect(r.error?.code).toBe('42501');});
});
