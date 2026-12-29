import { useState } from 'react';
import { Loader2, Paperclip } from 'lucide-react';
import { toast } from 'sonner';
import { echteBijlagen, fetchMailBijlage, openbareSoort, type MailBijlage, type MailInhoud } from '@/lib/mailcrm';

const grootte = (b: number) => (b >= 1048576 ? `${(b / 1048576).toFixed(1).replace('.', ',')} MB` : `${Math.max(1, Math.round(b / 1024))} kB`);

/** De bijlagen van één mail: PDF en foto openen in een tabblad, de rest wordt gedownload. */
export default function MailBijlagen({ emailId, inhoud }: { emailId: string; inhoud: MailInhoud }) {
  const [bezig, setBezig] = useState<string | null>(null);
  const lijst = echteBijlagen(inhoud.bijlagen);

  const open = async (b: MailBijlage) => {
    const soort = openbareSoort(b.naam);
    // Het tabblad moet in de klik zelf opengaan; na het ophalen houdt de browser het tegen.
    const tab = soort ? window.open('', '_blank') : null;
    if (tab) tab.opener = null;
    setBezig(b.bijlage_id);
    try {
      const url = URL.createObjectURL(new Blob([await fetchMailBijlage(emailId, b.bijlage_id!)], { type: soort ?? 'application/octet-stream' }));
      if (tab) {
        tab.location.href = url;
      } else {
        const a = document.createElement('a');
        a.href = url;
        a.download = b.naam || 'bijlage';
        a.click();
      }
      // Ruim genoeg om het tabblad te laten laden.
      setTimeout(() => URL.revokeObjectURL(url), 10 * 60_000);
    } catch (e) {
      tab?.close();
      toast.error(`Bijlage niet geopend: ${(e as Error).message}`);
    } finally {
      setBezig(null);
    }
  };

  if (!lijst.length) {
    return inhoud.heeft_bijlagen && !inhoud.bijlagen
      ? <p className="text-xs text-muted-foreground">De bijlagen konden niet geladen worden. Open de mail opnieuw.</p>
      : null;
  }
  return (
    <ul className="flex flex-wrap gap-2" aria-label="Bijlagen">
      {lijst.map((b) => (
        <li key={b.bijlage_id} className="max-w-full">
          <button type="button" disabled={bezig !== null} onClick={() => void open(b)}
            className="inline-flex min-h-11 max-w-full items-center gap-2 rounded-md border border-border bg-background px-3 text-left text-sm hover:bg-muted/40 disabled:opacity-60">
            {bezig === b.bijlage_id
              ? <Loader2 className="h-4 w-4 shrink-0 animate-spin text-primary" aria-hidden="true" />
              : <Paperclip className="h-4 w-4 shrink-0 text-primary" aria-hidden="true" />}
            <span className="truncate">{b.naam || 'bijlage'}</span>
            {b.grootte != null && <span className="shrink-0 text-xs text-muted-foreground">{grootte(b.grootte)}</span>}
          </button>
        </li>
      ))}
    </ul>
  );
}
