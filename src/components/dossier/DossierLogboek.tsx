import { useCallback, useEffect, useState } from 'react';
import { History, Undo2 } from 'lucide-react';
import { toast } from 'sonner';
import { supabase } from '@/integrations/supabase/client';
import { FASE_STAND, regelsVan, type LogRij } from '@/lib/dossierLogboek';

// Wat er via Claude in dit dossier gewijzigd werd: wie, wanneer, van wat naar wat. Terugzetten kan per regel;
// de databank weigert als er sindsdien iets anders aan veranderde.

// eslint-disable-next-line @typescript-eslint/no-explicit-any
const db = supabase as any;
const tijdstip = (iso: string) =>
  new Date(iso).toLocaleString('nl-BE', { day: '2-digit', month: '2-digit', year: 'numeric', hour: '2-digit', minute: '2-digit' });

export default function DossierLogboek({ leadId, onTeruggezet }: { leadId: string; onTeruggezet?: () => void }) {
  const [rijen, setRijen] = useState<LogRij[]>([]);
  const [standen, setStanden] = useState<Record<string, { status: string; melding: string | null }>>({});
  const [stand, setStand] = useState<'laden' | 'klaar' | 'fout'>('laden');
  const [bezig, setBezig] = useState<string | null>(null);
  const [alles, setAlles] = useState(false);

  const laad = useCallback(async () => {
    const [log, fase] = await Promise.all([
      db.from('dossier_logboek').select('*').eq('lead_id', leadId).order('created_at', { ascending: false }).limit(100),
      db.from('zarvis_fase_opdrachten').select('id, status, melding').eq('lead_id', leadId),
    ]);
    setRijen(log.data ?? []);
    setStanden(Object.fromEntries((fase.data ?? []).map((f: { id: string; status: string; melding: string | null }) => [f.id, f])));
    setStand(log.error ? 'fout' : 'klaar');
  }, [leadId]);

  useEffect(() => { setStand('laden'); setAlles(false); void laad(); }, [laad]);

  const terug = async (r: LogRij) => {
    if (!window.confirm(`Deze wijziging terugzetten?\n\n${r.samenvatting}`)) return;
    setBezig(r.id);
    const { error } = await db.rpc('compass_wijziging_terugzetten', { p_log: r.id });
    setBezig(null);
    if (error) { toast.error(error.message); return; }
    toast.success('Teruggezet');
    await laad();
    onTeruggezet?.();
  };

  return (
    <section className="rounded-lg border border-slate-200 bg-white p-4">
      <h2 className="mb-3 flex items-center gap-2 text-sm font-semibold text-slate-900">
        <History className="h-4 w-4 text-slate-400" aria-hidden="true" />
        Logboek Claude
      </h2>
      {stand === 'laden' ? (
        <p className="text-sm text-slate-500">Laden…</p>
      ) : stand === 'fout' ? (
        <p className="text-sm text-slate-500">Het logboek kon niet geladen worden.</p>
      ) : rijen.length === 0 ? (
        <p className="text-sm text-slate-500">Nog niets gewijzigd via Claude.</p>
      ) : (
        <ul className="divide-y divide-slate-100">
          {(alles ? rijen : rijen.slice(0, 5)).map((r) => {
            const fase = r.actie === 'fase' && r.ref_id ? standen[r.ref_id] : undefined;
            const kanTerug = !r.teruggedraaid_op && (r.actie !== 'fase' || fase?.status === 'wacht' || fase?.status === 'gedaan');
            return (
              <li key={r.id} className="flex items-start gap-3 py-2">
                <div className="min-w-0 flex-1">
                  <p className="text-xs text-slate-500">{tijdstip(r.created_at)} · {r.door} via Claude</p>
                  {regelsVan(r).map((x) => (
                    <p key={x.label} className={`whitespace-pre-wrap break-words text-sm text-slate-700 ${r.teruggedraaid_op ? 'line-through decoration-slate-400' : ''}`}>
                      <span className="font-medium text-slate-900">{x.label}:</span> {x.tekst}
                    </p>
                  ))}
                  {fase && !r.teruggedraaid_op && (
                    <p className="text-xs text-slate-500">{FASE_STAND[fase.status] ?? fase.status}{fase.status === 'mislukt' && fase.melding ? ` ${fase.melding}` : ''}</p>
                  )}
                  {r.teruggedraaid_op && <p className="text-xs text-slate-500">Teruggezet op {tijdstip(r.teruggedraaid_op)} door {r.teruggedraaid_door}</p>}
                </div>
                {kanTerug && (
                  <button type="button" disabled={bezig === r.id} onClick={() => void terug(r)}
                    className="-my-1 inline-flex min-h-11 shrink-0 items-center gap-1 px-1 text-xs font-medium text-primary hover:underline disabled:opacity-50">
                    <Undo2 className="h-3 w-3" aria-hidden="true" /> Terugzetten
                  </button>
                )}
              </li>
            );
          })}
        </ul>
      )}
      {!alles && rijen.length > 5 && (
        <button type="button" onClick={() => setAlles(true)} className="mt-1 min-h-11 text-xs font-medium text-primary hover:underline">
          Alle {rijen.length} tonen
        </button>
      )}
    </section>
  );
}
