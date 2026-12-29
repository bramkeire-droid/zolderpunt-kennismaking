// kern-lezen (taak 0.4): de alleen-lezen weg van de kern naar de dossierapp (Compass) en Mail-CRM.
// Dezelfde code staat als edge function in beide projecten. Ze wijzigt, wist en verstuurt niets:
//  - elke vraag loopt in een READ ONLY-transactie, dus Postgres zelf weigert elke schrijfopdracht (code 25006);
//  - alleen tabellen uit de vaste lijst hieronder, geen vrije SQL;
//  - toegang alleen met de sleutel waarvan de SHA-256 hier staat. De sleutel zelf staat als geheim
//    KERN_LEES_SLEUTEL in de Zarvis-databank, nergens anders.
// Acties: { actie: 'tel' } -> { tabel: aantal }
//         { actie: 'lees', tabel, van?, max? } -> { rijen }   (max 200 per keer, van = offset)
//         { actie: 'proef_schrijven' } -> probeert een UPDATE die niets raakt; bewijst de weigering
import postgres from 'npm:postgres@3.4.5';

const SLEUTEL_SHA256 = '34ea2c042ef10d1a2f84c4b4705d1b04574b00d74abb1dbc446d90b8322d64bf';
const MAILCRM = ['companies', 'contacts', 'projects', 'emails', 'email_cc', 'calls', 'call_deelnemers', 'email_dossiers', 'verstuurde_mails'];
const COMPASS = ['leads', 'customers', 'klant_contactgegevens', 'dossier_fase_log', 'dossier_chat', 'pre_intake', 'calculaties', 'gesprekken', 'gesprek_notities', 'rapporten', 'inbound_memos', 'bouwflow_phases'];
const TABELLEN = (Deno.env.get('SUPABASE_URL') ?? '').includes('ipnebgcuokehllepqwwm') ? MAILCRM : COMPASS;

const json = (b: unknown, status = 200) => new Response(JSON.stringify(b), { status, headers: { 'content-type': 'application/json' } });

async function sha256(t: string) {
  const h = new Uint8Array(await crypto.subtle.digest('SHA-256', new TextEncoder().encode(t)));
  return Array.from(h, (x) => x.toString(16).padStart(2, '0')).join('');
}
function gelijk(a: string, b: string) {
  if (a.length !== b.length) return false;
  let v = 0;
  for (let i = 0; i < a.length; i++) v |= a.charCodeAt(i) ^ b.charCodeAt(i);
  return v === 0;
}

// Compass-only, eenmalig (kern 3.2): de meldsleutel van de trigger kern_meld in de vault zetten. Afgeleid van de leessleutel, nooit de leessleutel zelf; de waarde komt nergens terug.
async function meldSleutel(leesSleutel: string): Promise<string> {
  const k = await crypto.subtle.importKey('raw', new TextEncoder().encode(leesSleutel), { name: 'HMAC', hash: 'SHA-256' }, false, ['sign']);
  const h = new Uint8Array(await crypto.subtle.sign('HMAC', k, new TextEncoder().encode('kern-meld-compass')));
  return Array.from(h, (x) => x.toString(16).padStart(2, '0')).join('');
}
async function initMeldsleutel(db: { q(sql: string, p?: unknown[]): Promise<Record<string, any>[]> }, leesSleutel: string, url = 'https://jerekxoryumsnddalket.supabase.co/functions/v1/kern-ontvanger?bron=compass'): Promise<{ status: number; body: object }> {
  if ((await db.q(`select 1 from vault.secrets where name in ('kern_ontvanger_geheim', 'kern_ontvanger_url')`)).length) return { status: 409, body: { fout: 'bestaat al' } };
  try {
    await db.q(`select vault.create_secret($1, 'kern_ontvanger_geheim', 'meldsleutel kern-trigger'), vault.create_secret($2, 'kern_ontvanger_url', 'adres kern-ontvanger')`, [await meldSleutel(leesSleutel), url]);
  } catch { return { status: 500, body: { fout: 'bewaren mislukt' } }; }
  return { status: 200, body: { ok: true } };
}

Deno.serve(async (req) => {
  if (req.method !== 'POST') return json({ fout: 'alleen POST' }, 405);
  if (!gelijk(await sha256(req.headers.get('x-kern-sleutel') ?? ''), SLEUTEL_SHA256)) return json({ fout: 'geen toegang' }, 401);
  const url = Deno.env.get('SUPABASE_DB_URL');
  if (!url) return json({ fout: 'SUPABASE_DB_URL ontbreekt' }, 500);
  const b = await req.json().catch(() => ({}));
  const sql = postgres(url, { max: 1, prepare: false });
  if (b.actie === 'init_meldsleutel') {
    if (TABELLEN !== COMPASS) return json({ fout: 'alleen Compass' }, 400);
    const r = await initMeldsleutel({ q: async (s, p) => [...await sql.unsafe(s, (p ?? []) as never[])] }, req.headers.get('x-kern-sleutel') ?? '');
    await sql.end({ timeout: 2 });
    return json(r.body, r.status);
  }
  try {
    const uit = await sql.begin('read only', async (tx) => {
      if (b.actie === 'tel') {
        const r: Record<string, number> = {};
        for (const t of TABELLEN) r[t] = Number((await tx`select count(*)::int as n from ${tx('public.' + t)}`)[0].n);
        return r;
      }
      if (b.actie === 'lees') {
        if (!TABELLEN.includes(b.tabel)) throw new Error('tabel niet toegelaten');
        const max = Math.min(Math.max(Number(b.max) || 50, 1), 200), van = Math.max(Number(b.van) || 0, 0);
        return { rijen: await tx`select * from ${tx('public.' + b.tabel)} order by 1 limit ${max} offset ${van}` };
      }
      if (b.actie === 'proef_schrijven') {
        // Raakt geen rij (where false) en de transactie is read only: Postgres weigert ze toch.
        await tx`update ${tx('public.' + TABELLEN[0])} set id = id where false`;
        return { geweigerd: false };
      }
      throw new Error('onbekende actie');
    });
    return json(uit);
  } catch (e) {
    const code = (e as { code?: string }).code;
    return json({ fout: String((e as Error).message).slice(0, 200), code }, code === '25006' ? 403 : 400);
  } finally {
    await sql.end({ timeout: 2 });
  }
});
