// Wat de connector kan wijzigen. Elke functie in de databank kijkt de rol na, doet de wijziging en schrijft de regel
// in dossier_logboek, samen of niet (migratie 20261229210000_dossier_logboek.sql).
// Claude vraagt per aanroep toestemming; daarom staan de oude en de nieuwe waarde allebei in de invoer.
import type { Tool } from './protocol.ts';

const id = { type: 'string', description: 'Het dossier_id uit zoek_dossier.' };
const VELDEN = ['volgende_stap', 'oppervlakte_m2', 'project_type', 'telefoon', 'adres'];

export const SCHRIJF_TOOLS: Tool[] = [
  {
    name: 'wijzig_dossier', schrijft: true,
    description: 'Wijzigt velden van een dossier en zet dat in het logboek. telefoon en adres kan je alleen invullen als ze leeg zijn. Lees eerst het dossier; "oud" moet de waarde zijn die er nu staat (leeg als er niets staat).',
    inputSchema: {
      type: 'object', required: ['dossier_id', 'klant', 'wijzigingen'],
      properties: {
        dossier_id: id,
        klant: { type: 'string', description: 'Naam van de klant, zodat de gebruiker ziet om wie het gaat.' },
        wijzigingen: {
          type: 'array', minItems: 1,
          items: { type: 'object', required: ['veld', 'oud', 'nieuw'], properties: { veld: { type: 'string', enum: VELDEN }, oud: { type: 'string' }, nieuw: { type: 'string' } } },
        },
      },
    },
  },
  {
    name: 'voeg_notitie_toe', schrijft: true,
    description: 'Zet een notitie of beslissing bij een dossier en in het logboek. Dit is intern: de klant ziet het niet.',
    inputSchema: {
      type: 'object', required: ['dossier_id', 'klant', 'tekst'],
      properties: { dossier_id: id, klant: { type: 'string' }, soort: { type: 'string', enum: ['notitie', 'beslissing'] }, tekst: { type: 'string', maxLength: 4000 } },
    },
  },
  {
    name: 'wijzig_fase', schrijft: true, ingrijpend: true,
    description: 'Zet een fasewijziging klaar. Die wordt daarna in Bouwflow uitgevoerd en is dus niet meteen gedaan. Bij Geweigerd is een reden verplicht. "van" is de fase uit lees_dossier.',
    inputSchema: {
      type: 'object', required: ['dossier_id', 'klant', 'van', 'naar'],
      properties: { dossier_id: id, klant: { type: 'string' }, van: { type: 'string' }, naar: { type: 'string' }, reden: { type: 'string' } },
    },
  },
  {
    name: 'zet_terug', schrijft: true, ingrijpend: true,
    description: 'Zet één wijziging uit het logboek terug. Geef het log_id uit lees_logboek.',
    inputSchema: { type: 'object', required: ['log_id', 'wat'], properties: { log_id: { type: 'string' }, wat: { type: 'string', description: 'Wat er teruggezet wordt, in gewone woorden.' } } },
  },
];

/** Geeft de databankfunctie en haar invoer, of null als het geen schrijvend gereedschap is. */
export function opdrachtVoor(naam: string, i: Record<string, unknown>): { fn: string; args: Record<string, unknown> } | null {
  switch (naam) {
    case 'wijzig_dossier': {
      const w = Array.isArray(i.wijzigingen) ? i.wijzigingen as { veld?: unknown; oud?: unknown; nieuw?: unknown }[] : [];
      const namen = w.map((x) => String(x?.veld));
      if (!w.length || namen.some((n) => !VELDEN.includes(n))) throw new Error(`Geef wijzigingen met een van deze velden: ${VELDEN.join(', ')}.`);
      if (new Set(namen).size !== namen.length) throw new Error('Elk veld mag maar één keer voorkomen.');
      const kolom = (k: 'oud' | 'nieuw') => Object.fromEntries(w.map((x) => [String(x.veld), String(x[k] ?? '')]));
      return { fn: 'compass_dossier_wijzigen', args: { p_lead: i.dossier_id, p_oud: kolom('oud'), p_nieuw: kolom('nieuw') } };
    }
    case 'voeg_notitie_toe':
      return { fn: 'compass_notitie_toevoegen', args: { p_lead: i.dossier_id, p_tekst: i.tekst, p_soort: i.soort ?? 'notitie' } };
    case 'wijzig_fase':
      return { fn: 'compass_fase_wijzigen', args: { p_lead: i.dossier_id, p_van: i.van, p_naar: i.naar, p_reden: i.reden ?? null } };
    case 'zet_terug':
      return { fn: 'compass_wijziging_terugzetten', args: { p_log: i.log_id } };
    default:
      return null;
  }
}
