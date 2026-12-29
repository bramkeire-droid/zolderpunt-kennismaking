import { useEffect, useState } from 'react';
import { Loader2 } from 'lucide-react';
import { useAuth } from '@/contexts/AuthContext';
import { supabase } from '@/integrations/supabase/client';
import { Button } from '@/components/ui/button';
import logoBlauw from '@/assets/logo-blauw.svg';

/** Hier stuurt de aanmeldserver een programma (Claude) naartoe dat namens een Compass-gebruiker wil werken. */
export const TOESTEMMING_PAD = '/.lovable/oauth/consent';

type Aanvraag = { naam: string; terugNaar: string };

const hostVan = (url: string) => {
  try { return new URL(url).host; } catch { return url; }
};

export default function ToestemmingPage() {
  const { user, signOut } = useAuth();
  const id = new URLSearchParams(window.location.search).get('authorization_id');
  const [aanvraag, setAanvraag] = useState<Aanvraag | null>(null);
  const [fout, setFout] = useState(id ? '' : 'Deze link is onvolledig. Start de koppeling opnieuw vanuit Claude.');
  const [bezig, setBezig] = useState(false);

  useEffect(() => {
    if (!id) return;
    let weg = false;
    void supabase.auth.oauth.getAuthorizationDetails(id).then(({ data, error }) => {
      if (weg) return;
      if (error || !data) setFout('Deze aanvraag is verlopen of ongeldig. Start de koppeling opnieuw vanuit Claude.');
      else if ('redirect_url' in data) window.location.assign(data.redirect_url); // eerder al toegestaan
      else setAanvraag({ naam: data.client.name, terugNaar: hostVan(data.redirect_uri) });
    });
    return () => { weg = true; };
  }, [id]);

  const beslis = async (ja: boolean) => {
    if (!id) return;
    setBezig(true);
    // Bij succes stuurt de bibliotheek de browser zelf terug.
    const { error } = ja
      ? await supabase.auth.oauth.approveAuthorization(id)
      : await supabase.auth.oauth.denyAuthorization(id);
    if (error) {
      setFout('Dat lukte niet. Start de koppeling opnieuw vanuit Claude.');
      setBezig(false);
    }
  };

  return (
    <main className="min-h-screen flex flex-col items-center justify-center bg-background p-4">
      <img src={logoBlauw} alt="Zolderpunt" className="h-14 mb-12" />
      <div className="w-full max-w-md p-8 bg-card border border-border space-y-5 font-body text-foreground">
        {fout ? (
          <p role="alert">{fout}</p>
        ) : !aanvraag ? (
          <p role="status" className="flex items-center gap-2"><Loader2 className="h-4 w-4 animate-spin" /> Aanvraag ophalen</p>
        ) : (
          <>
            <h1 className="text-xl font-headline font-bold">{aanvraag.naam} toegang geven tot Compass?</h1>
            <p>Het programma krijgt dezelfde toegang tot Compass als jij: dossiers, mails, foto's en documenten.</p>
            <dl className="text-sm space-y-1">
              <div><dt className="inline font-bold">Jij: </dt><dd className="inline">{user?.email}</dd></div>
              <div><dt className="inline font-bold">Gaat terug naar: </dt><dd className="inline break-all">{aanvraag.terugNaar}</dd></div>
            </dl>
            <p className="text-sm text-muted-foreground">Sta dit alleen toe als je de koppeling zelf net gestart hebt.</p>
            <div className="flex gap-3">
              <Button onClick={() => void beslis(true)} disabled={bezig} className="flex-1 font-headline">Toestaan</Button>
              <Button onClick={() => void beslis(false)} disabled={bezig} variant="outline" className="flex-1 font-headline">Weigeren</Button>
            </div>
            <button type="button" onClick={() => void signOut()} className="text-sm text-primary hover:underline">Met een andere login</button>
          </>
        )}
      </div>
    </main>
  );
}
