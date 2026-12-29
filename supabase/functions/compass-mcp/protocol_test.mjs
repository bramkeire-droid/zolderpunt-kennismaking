// node --test supabase/functions/compass-mcp/protocol_test.mjs
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { behandel } from './protocol.ts';
import { opdrachtVoor, SCHRIJF_TOOLS } from './schrijven.ts';

const tools = [{ name: 'lees_dossier', description: 'x', inputSchema: {} }];
const roep = async () => ({ content: [{ type: 'text', text: 'ok' }] });
const vraag = (method, params, r = roep) => behandel({ id: 1, method, params }, tools, r);

test('lijst is als alleen-lezen gemerkt', async () => {
  assert.equal((await vraag('tools/list')).result.tools[0].annotations.readOnlyHint, true);
});
test('gereedschap buiten de lijst wordt niet uitgevoerd', async () => {
  let geroepen = false;
  const uit = await vraag('tools/call', { name: 'maak_taak' }, async () => { geroepen = true; });
  assert.equal(uit.error.code, -32602);
  assert.equal(geroepen, false);
});
test('een fout in het gereedschap komt terug als isError', async () => {
  const uit = await vraag('tools/call', { name: 'lees_dossier' }, async () => { throw new Error('weg'); });
  assert.deepEqual(uit.result, { content: [{ type: 'text', text: 'weg' }], isError: true });
});
test('een melding krijgt geen antwoord', async () => {
  assert.equal(await behandel({ method: 'notifications/initialized' }, tools, roep), null);
});
test('schrijvend gereedschap is niet als alleen-lezen gemerkt, zonder eigen velden in de lijst', async () => {
  const lijst = (await behandel({ id: 1, method: 'tools/list' }, SCHRIJF_TOOLS, roep)).result.tools;
  assert.equal(lijst.length, 4);
  for (const t of lijst) {
    assert.equal(t.annotations.readOnlyHint, false);
    assert.equal('schrijft' in t || 'ingrijpend' in t, false);
  }
});
test('wijzig_dossier splitst oud en nieuw, en weigert vreemde of dubbele velden', () => {
  const w = (...x) => opdrachtVoor('wijzig_dossier', { dossier_id: 'd', wijzigingen: x });
  assert.deepEqual(w({ veld: 'volgende_stap', oud: 'a', nieuw: 'b' }).args, { p_lead: 'd', p_oud: { volgende_stap: 'a' }, p_nieuw: { volgende_stap: 'b' } });
  assert.throws(() => w({ veld: 'offerte_bedrag_excl', oud: '1', nieuw: '2' }));
  assert.throws(() => w({ veld: 'adres', oud: '', nieuw: 'a' }, { veld: 'adres', oud: '', nieuw: 'b' }));
  assert.throws(() => w());
  assert.equal(opdrachtVoor('lees_dossier', {}), null);
});
