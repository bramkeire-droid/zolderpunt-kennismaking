// Leesclient voor het mail-crm-loket (edge function `compass-loket` in het aparte
// mail-crm-Supabaseproject, ref ipnebgcuokehllepqwwm). Zie SPRINTPLAN-COMMUNICATIE.md.
//
// Auth: we sturen het access-token van de ingelogde Compass-gebruiker mee; het loket
// legt dat token zelf voor aan Compass' auth-endpoint en serveert daarna alleen-lezen
// data uit de mail-crm-database. Hier staan dus géén geheimen — het loket-adres is
// publiek en zonder geldige Compass-sessie antwoordt het 401.

import { supabase } from '@/integrations/supabase/client';

const LOKET_URL = 'https://ipnebgcuokehllepqwwm.supabase.co/functions/v1/compass-loket';

export type LoketMail = {
  id: string;
  datum: string | null;
  richting: 'in' | 'uit' | null;
  mailbox: string | null;
  onderwerp: string | null;
  samenvatting: string | null;
  koppel_status: string | null;
  bevat_beslissing: boolean | null;
  beslissing: string | null;
  van_contact_id: string | null;
  thread_id: string | null;
};

export type LoketCall = {
  id: string;
  datum: string | null;
  titel: string | null;
  duur_seconden: number | null;
  samenvatting: string | null;
  koppel_status: string | null;
  bevat_beslissing: boolean | null;
  beslissing: string | null;
};

export type LoketContact = {
  naam: string | null;
  email: string | null;
  rol: string | null;
  /** IDEE-7: nodig om leverancierscommunicatie per bedrijf te groeperen. */
  bedrijf_id?: string | null;
  bedrijf?: string | null;
};

export type Leverancier = {
  bedrijf_id: string | null;
  /** Alle bedrijf-ids van deze leverancier: naamvarianten worden samengevoegd. */
  bedrijf_ids?: string[];
  naam: string;
  mails: number;
  beslissingen: number;
  laatste: string | null;
  /** ZL-nummers van de dossiers waar deze leverancier aan meewerkte. */
  dossiers: string[];
  contacten: string[];
};

export type CommunicatieData = {
  gevonden: boolean;
  project: { id: string; naam: string | null; status: string | null; extern_dossier_id: string | null } | null;
  /** Alleen gezet bij het terugvalpad via e-mailadres. */
  contact?: (LoketContact & { id: string }) | null;
  mails: LoketMail[];
  calls: LoketCall[];
  /** email_id → contact_id[] (cc'ers). */
  cc?: Record<string, string[]>;
  /** call_id → contact_id[] (deelnemers). */
  deelnemers?: Record<string, string[]>;
  /** contact_id → gegevens, dekt afzenders, cc'ers en deelnemers. */
  contacten?: Record<string, LoketContact>;
};

export type MailInhoud = {
  onderwerp: string | null;
  van: string | null;
  van_naam: string | null;
  aan: string[];
  cc: string[];
  datum: string | null;
  heeft_bijlagen: boolean;
  /** null: Outlook gaf de lijst niet. */
  bijlagen?: MailBijlage[] | null;
  inhoud: string;
};

export type MailBijlage = {
  bijlage_id: string | null;
  naam: string | null;
  type: string | null;
  grootte: number | null;
  /** Staat in de tekst van de mail: een geplakte foto, of een logo uit een handtekening. */
  in_tekst: boolean;
};

/** Zonder logo's uit handtekeningen: een beeld in de tekst telt pas vanaf 50 kB. */
export const echteBijlagen = (lijst: MailBijlage[] | null | undefined) =>
  (lijst ?? []).filter((b) => b.bijlage_id && (!b.in_tekst || (b.grootte ?? 0) >= 50 * 1024));

/**
 * De soort waarmee een bijlage in een tabblad mag openen, of null: dan alleen downloaden. Een blob-adres draait
 * onder Compass zelf, dus html of svg van buiten mag hier nooit in een tabblad komen.
 */
export function openbareSoort(naam: string | null): string | null {
  const ext = /\.([a-z0-9]+)$/i.exec(naam ?? '')?.[1].toLowerCase() ?? '';
  if (ext === 'pdf') return 'application/pdf';
  if (ext === 'jpg' || ext === 'jpeg') return 'image/jpeg';
  return ['png', 'gif', 'webp'].includes(ext) ? `image/${ext}` : null;
}

async function loketFetch(body: Record<string, unknown>): Promise<Response> {
  const { data: sessie } = await supabase.auth.getSession();
  const token = sessie.session?.access_token;
  if (!token) throw new Error('Niet ingelogd.');

  const res = await fetch(LOKET_URL, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${token}` },
    body: JSON.stringify(body),
  });
  if (!res.ok) {
    const json = await res.json().catch(() => null);
    throw new Error((json as { error?: string } | null)?.error ?? `Mail-CRM-loket gaf HTTP ${res.status}`);
  }
  return res;
}

const loketCall = async <T>(body: Record<string, unknown>): Promise<T> =>
  (await loketFetch(body)).json().catch(() => null) as Promise<T>;

/** Eén bijlage van één mail, live uit Exchange. */
export const fetchMailBijlage = async (emailId: string, bijlageId: string) =>
  (await loketFetch({ action: 'mail_bijlage', email_id: emailId, bijlage_id: bijlageId })).arrayBuffer();

/** Alle communicatie van het dossier met dit ZL-nummer (mails + Leexi-calls). */
export const fetchCommunicatie = (zl: string) => loketCall<CommunicatieData>({ action: 'mails', zl });

/** Terugvalpad voor dossiers zonder ZL-nummer: alles van het contact met dit e-mailadres. */
export const fetchCommunicatieViaEmail = (email: string) =>
  loketCall<CommunicatieData>({ action: 'mails_via_email', email });

/** Volledige inhoud van één mail, live uit Exchange. Platte tekst — nooit als HTML renderen. */
export const fetchMailInhoud = (emailId: string) => loketCall<MailInhoud>({ action: 'mail_inhoud', email_id: emailId });

/** IDEE-7: dossier-overstijgend overzicht van alle leveranciers, meest actieve eerst. */
export const fetchLeveranciers = () =>
  loketCall<{ leveranciers: Leverancier[] }>({ action: 'leveranciers' }).then((r) => r.leveranciers);

/** IDEE-7: alle mail van één leveranciersbedrijf, over alle dossiers heen. */
export const fetchLeverancierMails = (bedrijfIds: string[]) =>
  loketCall<CommunicatieData & { bedrijf: { naam: string | null } | null; projecten: Record<string, string> }>({
    action: 'leverancier_mails',
    bedrijf_ids: bedrijfIds,
  });

export type HistoriekResultaat = {
  kandidaten: number;
  verwerkt: number;
  gekoppeld: number;
  genegeerd: number;
  bewaard_ongekoppeld: number;
  mislukt: number;
  mislukt_reden?: string;
  resterend: number;
  /** Alleen bij tellen: hoeveel mails per jaar, zodat de UI toont waar het gewicht zit. */
  per_jaar?: Record<string, number>;
  oudste?: string | null;
  nieuwste?: string | null;
};

/**
 * Afbakening van "Historiek aanvullen". Elke filter werkt zowel bij tellen als verwerken,
 * dus de gratis telling komt exact overeen met wat de AI daarna zou doen.
 */
export type HistoriekFilters = {
  /** Eén of meer e-mailadressen (klant, partner, tweede adres). Leeg = alleen de klant. */
  adressen?: string[];
  vanDatum?: string | null;
  totDatum?: string | null;
  mailbox?: string | null;
  richting?: 'in' | 'uit' | null;
};

const historiekBody = (zl: string, klantEmail: string, kandidaatZls: string[], f?: HistoriekFilters) => ({
  action: 'historiek',
  zl,
  klant_email: klantEmail,
  adressen: f?.adressen?.length ? f.adressen : [klantEmail],
  kandidaat_zls: kandidaatZls,
  ...(f?.vanDatum ? { van_datum: f.vanDatum } : {}),
  ...(f?.totDatum ? { tot_datum: f.totDatum } : {}),
  ...(f?.mailbox ? { mailbox: f.mailbox } : {}),
  ...(f?.richting ? { richting: f.richting } : {}),
});

/** Sprint 4: telt hoeveel oude, nooit-geanalyseerde mails er binnen de filters vallen (gratis). */
export const telHistoriek = (zl: string, klantEmail: string, kandidaatZls: string[], filters?: HistoriekFilters) =>
  loketCall<HistoriekResultaat>({ ...historiekBody(zl, klantEmail, kandidaatZls, filters), modus: 'tellen' });

/** Sprint 4: verwerkt een batch oude mails (samenvatting + koppeling) — kost per mail een AI-call. */
export const verwerkHistoriek = (zl: string, klantEmail: string, kandidaatZls: string[], max = 8, filters?: HistoriekFilters) =>
  loketCall<HistoriekResultaat>({ ...historiekBody(zl, klantEmail, kandidaatZls, filters), modus: 'verwerken', max });

/** De twee mailboxen die Mail-CRM ophaalt — vaste lijst, spiegelt de allowlist in het loket. */
export const MAILBOXEN = ['hello@zolderpunt.be', 'info@belhouse-atelier.be'] as const;

export function formatDatumTijd(value: string | null | undefined): string {
  if (!value) return '—';
  const d = new Date(value);
  if (Number.isNaN(d.getTime())) return String(value);
  return d.toLocaleString('nl-BE', {
    day: '2-digit', month: '2-digit', year: 'numeric', hour: '2-digit', minute: '2-digit',
  });
}

export function formatDuur(seconden: number | null | undefined): string {
  if (!seconden || seconden <= 0) return '';
  const min = Math.round(seconden / 60);
  return min < 1 ? '<1 min' : `${min} min`;
}
