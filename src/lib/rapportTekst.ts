import { formatDatum } from '@/components/report/reportConstants';

/**
 * Slide 9 toont het rapport als één bewerkbare tekst (`rapport_tekst`), maar de
 * PDF, het klantportaal en de analyses lezen de vier losse velden. Tot
 * 17/12/2026 bleef een aanpassing op Slide 9 daardoor in `rapport_tekst` steken
 * en kwam ze nooit in de PDF (dossier ZL-0165). bouwRapportTekst maakt de tekst
 * uit de velden, leesRapportTekst haalt de velden terug uit de bewerkte tekst.
 */
const KOPPEN = [
  ['Situatie', 'rapport_situatie_ai'],
  ['Verwachtingen', 'rapport_verwachtingen_ai'],
  ['Wat we bespraken', 'rapport_besproken_ai'],
  ['Aandachtspunten', 'rapport_aandachtspunten_ai'],
] as const;

type VeldNaam = (typeof KOPPEN)[number][1];
export type RapportVelden = Record<VeldNaam, string>;

export function bouwRapportTekst(
  lead: { voornaam?: string | null; achternaam?: string | null; gesprek_datum?: string | null },
  velden: RapportVelden,
): string {
  return [
    `Rapport voor ${lead.voornaam || 'klant'} ${lead.achternaam || ''}`.trim(),
    `Datum: ${formatDatum(lead.gesprek_datum || new Date().toISOString().split('T')[0])}`,
    ...KOPPEN.flatMap(([naam, veld]) => ['', `— ${naam} —`, velden[veld]]),
  ].join('\n');
}

/**
 * Tekst onder een kop gaat naar dat veld. Wat boven de eerste kop staat (buiten
 * de titel- en datumregel) telt als situatie, net als een rapport zonder koppen:
 * zo valt geen getypte zin stil weg. Wie een kop wist, voegt die alinea samen
 * met de vorige.
 */
export function leesRapportTekst(tekst: string): RapportVelden {
  const regels: Record<VeldNaam, string[]> = {
    rapport_situatie_ai: [], rapport_verwachtingen_ai: [],
    rapport_besproken_ai: [], rapport_aandachtspunten_ai: [],
  };
  let veld: VeldNaam = 'rapport_situatie_ai';
  let voorEersteKop = true;

  for (const regel of tekst.split('\n')) {
    const kop = regel.trim().match(/^[—–-]+\s*(.+?)\s*[—–-]+$/)?.[1].toLowerCase();
    const gevonden = KOPPEN.find(([naam]) => naam.toLowerCase() === kop);
    if (gevonden) { veld = gevonden[1]; voorEersteKop = false; continue; }
    if (voorEersteKop && /^(Rapport voor\b|Datum:)/.test(regel.trim())) continue;
    regels[veld].push(regel);
  }

  return Object.fromEntries(
    Object.entries(regels).map(([k, v]) => [k, v.join('\n').trim()]),
  ) as RapportVelden;
}

/** Staat er een samenvatting, AI of zelf getypt? Dan niet opnieuw genereren. */
export const heeftSamenvatting = (v: Partial<RapportVelden>) =>
  KOPPEN.some(([, veld]) => !!v[veld]?.trim());
