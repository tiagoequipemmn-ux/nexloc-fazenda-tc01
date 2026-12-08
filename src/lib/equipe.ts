import { z } from 'zod';
export const EMAIL_TIAGO = 'tiago.equipemmn@gmail.com';
export const senhaEquipe = z.string().min(8, 'Use pelo menos 8 caracteres.').max(128);
export const tabelaEquipe = z.enum(['maquinas','sistemas_manutencao','leituras_horimetro','servicos_maquina','checklists','custos','lotes','fazenda_lancamentos','gado_grupos','gado_eventos','implementos','atividades']);
export function donoEquipe(email: string | undefined, confirmado: boolean) { return confirmado && email?.toLowerCase() === EMAIL_TIAGO; }
