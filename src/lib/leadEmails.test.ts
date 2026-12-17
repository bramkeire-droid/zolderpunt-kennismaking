import { describe, expect, it } from 'vitest';
import { alleAdressen, mergeCommunicatie } from './leadEmails';

describe('leadEmails', () => {
  it('ontdubbelt en lowercaset, hoofdadres eerst', () => {
    expect(alleAdressen('A@Test.example', ['b@test.example', 'a@test.example '])).toEqual(['a@test.example', 'b@test.example']);
    expect(alleAdressen(null, [])).toEqual([]);
  });
  it('voegt mails van meerdere adressen samen zonder dubbels', () => {
    const r = mergeCommunicatie([
      { gevonden: false, mails: [{ id: '1' }], calls: [] },
      { gevonden: true, mails: [{ id: '1' }, { id: '2' }], calls: [] },
    ]);
    expect(r?.mails.map((m) => m.id)).toEqual(['1', '2']);
    expect(r?.gevonden).toBe(true);
  });
});
