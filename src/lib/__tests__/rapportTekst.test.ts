import { describe, it, expect } from 'vitest';
import { bouwRapportTekst, leesRapportTekst, heeftSamenvatting } from '@/lib/rapportTekst';

// Wat Bram op Slide 9 aanpast moet in de PDF komen: de PDF leest de vier
// velden, dus leesRapportTekst moet ze uit de bewerkte tekst terughalen.

const velden = {
  rapport_situatie_ai: 'Bungalow, zolder van 160 m².',
  rapport_verwachtingen_ai: 'Een speelruimte.',
  rapport_besproken_ai: 'Trap en isolatie.\n\nTweede alinea.',
  rapport_aandachtspunten_ai: 'Stabiliteit nagaan.',
};
const lead = { voornaam: 'Test', achternaam: 'Dossier', gesprek_datum: '2026-12-17' };

describe('rapportTekst', () => {
  it('leest ongewijzigde tekst terug naar dezelfde velden', () => {
    expect(leesRapportTekst(bouwRapportTekst(lead, velden))).toEqual(velden);
  });

  it('neemt een bewerking in één sectie mee, de rest blijft', () => {
    const tekst = bouwRapportTekst(lead, velden).replace('Een speelruimte.', 'Een speelruimte met bureau.');
    expect(leesRapportTekst(tekst)).toEqual({ ...velden, rapport_verwachtingen_ai: 'Een speelruimte met bureau.' });
  });

  it('verliest geen tekst zonder koppen of boven de eerste kop', () => {
    expect(leesRapportTekst('Rapport voor Test\nDatum: 17/12/2026\n\nZelf getypt.').rapport_situatie_ai).toBe('Zelf getypt.');
    const metIntro = bouwRapportTekst(lead, velden).replace('— Situatie —', 'Intro.\n— Situatie —');
    expect(leesRapportTekst(metIntro).rapport_situatie_ai).toBe('Intro.\n' + velden.rapport_situatie_ai);
  });

  it('een geleegde sectie telt nog als samenvatting (geen AI-overschrijving)', () => {
    expect(heeftSamenvatting({ ...velden, rapport_verwachtingen_ai: '' })).toBe(true);
    expect(heeftSamenvatting({})).toBe(false);
  });
});
