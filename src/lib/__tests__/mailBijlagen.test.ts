import { describe, expect, it, vi } from 'vitest';

vi.mock('@/integrations/supabase/client', () => ({ supabase: {} }));
import { echteBijlagen, openbareSoort } from '@/lib/mailcrm';

const b = (x: object) => ({ bijlage_id: 'a', naam: 'x.png', type: 'image/png', grootte: 5000, in_tekst: false, ...x });

describe('mailbijlagen', () => {
  it('laat logo\'s uit handtekeningen weg, maar houdt geplakte foto\'s', () => {
    expect(echteBijlagen([b({}), b({ in_tekst: true }), b({ in_tekst: true, grootte: 200_000 }), b({ bijlage_id: null })])).toHaveLength(2);
    expect(echteBijlagen(null)).toEqual([]);
  });
  it('opent html, svg en onbekend nooit in een tabblad', () => {
    expect(openbareSoort('Offerte.PDF')).toBe('application/pdf');
    for (const n of ['a.html', 'a.svg', 'a.pdf.html', 'a.constructor', 'pdf', null]) expect(openbareSoort(n)).toBeNull();
  });
});
