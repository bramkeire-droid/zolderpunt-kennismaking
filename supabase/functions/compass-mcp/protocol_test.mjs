// node --test supabase/functions/compass-mcp/protocol_test.mjs
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { behandel } from './protocol.ts';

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
