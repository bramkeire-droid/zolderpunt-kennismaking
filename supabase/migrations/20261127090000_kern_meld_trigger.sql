-- kern 3.2: trigger die elke wijziging meldt aan de kern-ontvanger. Alleen actief nadat kern-lezen (actie init_meldsleutel) de vault-geheimen zette; ervoor blijft hij stil.
-- De vault-geheimen kern_ontvanger_url en kern_ontvanger_geheim worden NIET met de hand gezet en gaan nooit door een chat: de init-actie van kern-lezen in Compass
-- (kern/bronnen/compass/init.ts) zet ze, op aanroep van Zarvis (actie 'koppel-compass'); de waarde is afgeleid van KERN_LEES_SLEUTEL. Pas na die aanroep stuurt de trigger iets; ervoor blijft hij stil.
-- Het bericht draagt alleen {tabel, id, op, versie}: geen klantgegevens, dus niets dat lekt als het verzoek wordt onderschept. Lukt de aanroep niet
-- (pg_net is best effort), dan vult de inhaalronde (kern/bronnen/compass/inhaal.ts) het aan, binnen het uur. Een fout hier mag Compass nooit blokkeren:
-- de functie vangt elke fout op.

create or replace function public.kern_meld() returns trigger language plpgsql security definer set search_path = '' as $f$
declare
  v_rij jsonb := to_jsonb(coalesce(new, old));
  v_ts timestamptz := coalesce((v_rij->>'updated_at')::timestamptz, (v_rij->>'created_at')::timestamptz);
  v_url text; v_geheim text;
begin
  select decrypted_secret into v_url from vault.decrypted_secrets where name = 'kern_ontvanger_url';
  select decrypted_secret into v_geheim from vault.decrypted_secrets where name = 'kern_ontvanger_geheim';
  if v_url is null or v_geheim is null then return coalesce(new, old); end if; -- niet ingesteld: stil
  perform net.http_post(
    url := v_url,
    body := jsonb_build_object('tabel', tg_table_name, 'id', v_rij->>'id', 'op', tg_op,
      -- Zelfde tekst als de inhaalronde (ISO, milliseconden, Z), anders staat één wijziging twee keer in de inbox. Een verwijdering krijgt een eigen versie.
      'versie', case when tg_op = 'DELETE' then 'deleted:' else '' end ||
        to_char(coalesce(v_ts, clock_timestamp()) at time zone 'UTC', 'YYYY-MM-DD"T"HH24:MI:SS.MS"Z"')),
    headers := jsonb_build_object('Content-Type', 'application/json', 'x-kern-sleutel', v_geheim),
    timeout_milliseconds := 5000);
  return coalesce(new, old);
exception when others then
  return coalesce(new, old); -- Compass gaat voor
end $f$;
revoke all on function public.kern_meld() from public, anon, authenticated;

do $$ declare t text; begin
  foreach t in array array['leads', 'customers', 'klant_contactgegevens', 'dossier_fase_log', 'dossier_chat', 'pre_intake', 'calculaties', 'gesprekken', 'gesprek_notities', 'rapporten', 'inbound_memos'] loop
    execute format('drop trigger if exists kern_meld on public.%I', t);
    execute format('create trigger kern_meld after insert or update or delete on public.%I for each row execute function public.kern_meld()', t);
  end loop;
end $$;

-- Terugdraaien:
-- do $$ declare t text; begin foreach t in array array['leads','customers','klant_contactgegevens','dossier_fase_log','dossier_chat','pre_intake','calculaties','gesprekken','gesprek_notities','rapporten','inbound_memos'] loop execute format('drop trigger if exists kern_meld on public.%I', t); end loop; end $$;
-- drop function public.kern_meld();
