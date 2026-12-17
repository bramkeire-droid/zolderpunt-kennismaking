/** Hoofdadres + extra adressen (klant_contactgegevens), lowercase, zonder dubbels. Hoofdadres eerst. */
export function alleAdressen(hoofd: string | null | undefined, extra: string[]): string[] {
  const set = new Set<string>();
  for (const e of [hoofd ?? '', ...extra]) {
    const n = e.trim().toLowerCase();
    if (n) set.add(n);
  }
  return [...set];
}

/** Resultaten van één loket-call per adres samenvoegen, ontdubbeld op id. */
export function mergeCommunicatie<T extends { gevonden: boolean; mails: { id: string }[]; calls: { id: string }[] }>(
  resultaten: T[],
): T | null {
  const [eerste] = resultaten;
  if (!eerste) return null;
  const merged: any = { ...eerste, gevonden: resultaten.some((r) => r.gevonden) };
  for (const sleutel of ['mails', 'calls'] as const) {
    const gezien = new Set<string>();
    merged[sleutel] = resultaten.flatMap((r) => r[sleutel] ?? []).filter((m) => !gezien.has(m.id) && gezien.add(m.id));
  }
  for (const sleutel of ['cc', 'deelnemers', 'contacten'] as const) {
    merged[sleutel] = Object.assign({}, ...resultaten.map((r: any) => r[sleutel] ?? {}));
  }
  return merged as T;
}
