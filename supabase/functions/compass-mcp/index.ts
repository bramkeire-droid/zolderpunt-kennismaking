// compass-mcp: de connector waarmee Claude dossiers leest en, na toestemming van de gebruiker, wijzigt (schrijven.ts).
// Elke vraag loopt met het token van de ingelogde gebruiker, dus RLS is de grens, niet deze code.
// Verstuurt niets. Het leesgereedschap is dat van Zarvis (_shared/zarvis), alleen de lezende helft.
import { createClient } from 'npm:@supabase/supabase-js@2';
import { alleenIngelogd } from '../_shared/alleenIngelogd.ts';
import { GEREEDSCHAP, voerUit } from '../_shared/zarvis/gereedschap.ts';
import { MAIL_GEREEDSCHAP } from '../_shared/zarvis/mail.ts';
import { documentenUit, fotosUit, VERKLEIN } from '../_shared/beelden.ts';
import { behandel, type Tool, type Uitkomst } from './protocol.ts';
import { opdrachtVoor, SCHRIJF_TOOLS } from './schrijven.ts';
import { BIJLAGE_TOOLS, mailbijlagen, openBijlage } from './mailbijlagen.ts';

// Vaste lijst: nieuw gereedschap bij Zarvis komt hier niet vanzelf bij.
const GEDEELD = ['zoek_dossier', 'lees_dossier', 'lees_gesprekken', 'lees_calculaties', 'lees_whatsapp', 'pijplijn_overzicht', 'lees_mails', 'lees_mail'];

const dossierInvoer = { type: 'object', properties: { dossier_id: { type: 'string' } }, required: ['dossier_id'] };
const TOOLS: Tool[] = [
  ...[...GEREEDSCHAP.filter((g) => !MAIL_GEREEDSCHAP.some((m) => m.name === g.name)), ...MAIL_GEREEDSCHAP]
    .filter((g) => GEDEELD.includes(g.name))
    .map((g) => ({ name: g.name, description: g.description, inputSchema: g.input_schema })),
  { name: 'lees_bestanden', description: "Alle foto's en documenten van een dossier, nieuwste eerst, met bron, datum, een link (een uur geldig) en het pad voor bekijk_foto.", inputSchema: dossierInvoer },
  {
    name: 'bekijk_foto', description: "Toont één foto van een dossier. Geef dossier_id en het pad uit lees_bestanden.",
    inputSchema: { type: 'object', properties: { dossier_id: { type: 'string' }, pad: { type: 'string' } }, required: ['dossier_id', 'pad'] },
  },
  { name: 'lees_logboek', description: 'Wat er via Claude in een dossier gewijzigd werd: wie, wanneer, oude en nieuwe waarde, en of het teruggezet is. Nieuwste eerst.', inputSchema: dossierInvoer },
  ...BIJLAGE_TOOLS,
  ...SCHRIJF_TOOLS,
];

const cors = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Headers': 'authorization, apikey, content-type, mcp-protocol-version, mcp-session-id',
  'Access-Control-Allow-Methods': 'POST, GET, OPTIONS',
  'Access-Control-Expose-Headers': 'www-authenticate',
};
const json = (b: unknown, status = 200, extra: Record<string, string> = {}) =>
  new Response(JSON.stringify(b), { status, headers: { ...cors, ...extra, 'Content-Type': 'application/json' } });

const tekst = (t: unknown): Uitkomst => ({ content: [{ type: 'text', text: typeof t === 'string' ? t : JSON.stringify(t) }] });

// deno-lint-ignore no-explicit-any
async function bestanden(db: any, id: unknown) {
  const { data: l, error } = await db.from('leads').select('id, fotos').eq('id', String(id)).maybeSingle();
  if (error) throw new Error(error.message);
  if (!l) throw new Error('Dossier niet gevonden.');
  const opslag = db.storage.from('dossier-documenten');
  const lijst = async (map: string) => {
    const { data, error: e } = await opslag.list(map, { limit: 200 });
    if (e) throw new Error(e.message);
    return (data ?? []) as { id: string | null; name: string; created_at?: string }[];
  };
  const docs = (await Promise.all((await lijst(l.id)).map(async (o) =>
    o.id ? [{ pad: `${l.id}/${o.name}`, created_at: o.created_at }]
      : (await lijst(`${l.id}/${o.name}`)).filter((p) => p.id).map((p) => ({ pad: `${l.id}/${o.name}/${p.name}`, created_at: p.created_at }))))).flat();
  return [...fotosUit(l.fotos), ...documentenUit(docs)].sort((a, z) => (z.ontvangen_op ?? '').localeCompare(a.ontvangen_op ?? ''));
}

Deno.serve(async (req) => {
  if (req.method === 'OPTIONS') return new Response('ok', { headers: cors });

  const basis = `${Deno.env.get('SUPABASE_URL')}/functions/v1/compass-mcp`;
  // RFC 9728: hier leest Claude bij wie de gebruiker moet aanmelden.
  if (req.method === 'GET' && new URL(req.url).pathname.endsWith('/oauth-protected-resource')) {
    return json({ resource: basis, authorization_servers: [`${Deno.env.get('SUPABASE_URL')}/auth/v1`] });
  }
  if (req.method !== 'POST') return json({ error: 'Alleen POST.' }, 405);

  const geweigerd = await alleenIngelogd(req, cors);
  if (geweigerd) {
    if (geweigerd.status === 401) geweigerd.headers.set('WWW-Authenticate', `Bearer resource_metadata="${basis}/oauth-protected-resource"`);
    return geweigerd;
  }

  const auth = req.headers.get('Authorization')!;
  const token = auth.slice('Bearer '.length);
  const db = createClient(Deno.env.get('SUPABASE_URL')!, Deno.env.get('SUPABASE_ANON_KEY') ?? Deno.env.get('SUPABASE_PUBLISHABLE_KEY')!, {
    global: { headers: { Authorization: auth } },
  });

  const msg = await req.json().catch(() => null);
  if (!msg || Array.isArray(msg)) return json({ jsonrpc: '2.0', id: null, error: { code: -32700, message: 'Ongeldig bericht.' } }, 400);

  const uit = await behandel(msg, TOOLS, async (naam, invoer) => {
    const opdracht = opdrachtVoor(naam, invoer);
    if (opdracht) {
      const { data, error } = await db.rpc(opdracht.fn, opdracht.args);
      if (error) throw new Error(error.message);
      return tekst(naam === 'wijzig_fase' ? { ...data, let_op: 'Nog niet uitgevoerd: Bouwflow volgt zodra een Compass met de Bouwflow-extensie openstaat. De stand staat in lees_logboek.' } : data);
    }
    if (naam === 'lees_logboek') {
      const [log, fase] = await Promise.all([
        db.from('dossier_logboek').select('id, door, actie, samenvatting, oud, nieuw, ref_id, created_at, teruggedraaid_op, teruggedraaid_door').eq('lead_id', String(invoer.dossier_id)).order('created_at', { ascending: false }).limit(50),
        db.from('zarvis_fase_opdrachten').select('id, status, melding').eq('lead_id', String(invoer.dossier_id)),
      ]);
      if (log.error) throw new Error(log.error.message);
      return tekst((log.data ?? []).map(({ id, ref_id, ...x }) => {
        const o = x.actie === 'fase' ? fase.data?.find((f) => f.id === ref_id) : null;
        return { log_id: id, ...x, ...(o ? { stand_in_bouwflow: o.status, melding: o.melding } : {}) };
      }));
    }
    if (naam === 'lees_bestanden') {
      const alle = await bestanden(db, invoer.dossier_id);
      const rij = await Promise.all(alle.slice(0, 100).map(async (b) => {
        const { data } = await db.storage.from(b.bucket).createSignedUrl(b.pad, 3600);
        return { ...b, link: data?.signedUrl ?? null };
      }));
      return tekst({ totaal: alle.length, getoond: rij.length, bestanden: rij });
    }
    if (naam === 'lees_mailbijlagen') return await mailbijlagen(db, token, invoer.dossier_id);
    if (naam === 'open_mailbijlage') return await openBijlage(token, invoer);
    if (naam === 'bekijk_foto') {
      // Alleen een foto die echt bij dit dossier hoort.
      const foto = (await bestanden(db, invoer.dossier_id)).find((b) => b.soort === 'foto' && b.pad === invoer.pad);
      if (!foto) throw new Error('Die foto hoort niet bij dit dossier.');
      const { data, error } = await db.storage.from(foto.bucket).download(foto.pad, { transform: VERKLEIN });
      if (error || !data) throw new Error(error?.message ?? 'Foto niet gelezen.');
      if (!data.type.startsWith('image/') || data.size > 3 * 1024 * 1024) throw new Error('Deze foto is te groot of geen beeld; gebruik de link uit lees_bestanden.');
      const bytes = new Uint8Array(await data.arrayBuffer());
      let b = '';
      for (let i = 0; i < bytes.length; i += 0x8000) b += String.fromCharCode(...bytes.subarray(i, i + 0x8000));
      return { content: [{ type: 'image', data: btoa(b), mimeType: data.type }] };
    }
    const r = await voerUit(db, naam, invoer, { token });
    return { ...tekst(r.tekst), ...(r.ok ? {} : { isError: true }) };
  });
  return uit ? json(uit) : new Response(null, { status: 202, headers: cors });
});
