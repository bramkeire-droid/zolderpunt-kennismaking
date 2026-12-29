/** Eén regel uit dossier_logboek (zie migratie 20261229210000). */
export type LogRij = {
  id: string;
  door: string;
  actie: 'velden' | 'notitie' | 'fase';
  samenvatting: string;
  oud: Record<string, string | number | null>;
  nieuw: Record<string, string | number | null>;
  ref_id: string | null;
  created_at: string;
  teruggedraaid_op: string | null;
  teruggedraaid_door: string | null;
};

const LABEL: Record<string, string> = {
  volgende_stap: 'Volgende stap', oppervlakte_m2: 'Oppervlakte (m²)', project_type: 'Type project',
  telefoon: 'Telefoon', adres: 'Adres', fase: 'Fase',
};

export const FASE_STAND: Record<string, string> = {
  wacht: 'Wacht op uitvoering in Bouwflow.', bezig: 'Wordt nu uitgevoerd in Bouwflow.',
  gedaan: 'Uitgevoerd in Bouwflow.', mislukt: 'Niet uitgevoerd.',
};

/** De leesbare regels van één wijziging: "Volgende stap: leeg → bellen". */
export function regelsVan(r: Pick<LogRij, 'actie' | 'oud' | 'nieuw' | 'samenvatting'>): { label: string; tekst: string }[] {
  if (r.actie === 'notitie') return [{ label: r.nieuw.soort === 'beslissing' ? 'Beslissing' : 'Notitie', tekst: String(r.nieuw.tekst ?? r.samenvatting) }];
  const toon = (v: unknown) => (v === null || v === undefined || String(v).trim() === '' ? 'leeg' : String(v));
  return Object.keys(r.nieuw).map((k) => ({ label: LABEL[k] ?? k, tekst: `${toon(r.oud[k])} → ${toon(r.nieuw[k])}` }));
}
