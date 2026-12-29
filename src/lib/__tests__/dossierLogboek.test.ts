import { describe, expect, it } from 'vitest';
import { regelsVan } from '@/lib/dossierLogboek';

describe('regelsVan', () => {
  it('toont oud en nieuw per veld, en "leeg" voor een lege waarde', () => {
    expect(regelsVan({ actie: 'velden', samenvatting: '', oud: { volgende_stap: '', oppervlakte_m2: null }, nieuw: { volgende_stap: 'bellen', oppervlakte_m2: '45' } }))
      .toEqual([{ label: 'Volgende stap', tekst: 'leeg → bellen' }, { label: 'Oppervlakte (m²)', tekst: 'leeg → 45' }]);
  });
  it('toont een beslissing met haar tekst', () => {
    expect(regelsVan({ actie: 'notitie', samenvatting: 'x', oud: {}, nieuw: { soort: 'beslissing', tekst: 'Eik' } })).toEqual([{ label: 'Beslissing', tekst: 'Eik' }]);
  });
});
