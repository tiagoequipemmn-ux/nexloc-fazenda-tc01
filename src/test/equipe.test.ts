import { describe, it, expect } from 'vitest';
import { donoEquipe, EMAIL_TIAGO } from '@/lib/equipe';
describe('Reserva da senha ao Tiago', () => {
 it('aceita somente o e-mail reservado confirmado', () => { expect(donoEquipe(EMAIL_TIAGO, true)).toBe(true); expect(donoEquipe('outra@exemplo.com', true)).toBe(false); });
 it('não aceita e-mail sem confirmação ou identidade ausente', () => { expect(donoEquipe(EMAIL_TIAGO, false)).toBe(false); expect(donoEquipe(undefined, true)).toBe(false); });
});
