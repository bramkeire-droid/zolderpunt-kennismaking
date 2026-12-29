-- Schrijven via de Claude-connector (compass-mcp), met een logboek per dossier.
-- Additief: een nieuwe tabel en vier functies; bestaande tabellen, regels en functies blijven zoals ze zijn.
--
-- De connector werkt met de login van de gebruiker. De functies draaien als eigenaar (security definer), zodat de
-- wijziging en haar logregel samen lukken of samen mislukken, en niemand rechtstreeks in het logboek kan schrijven.
-- Elke functie kijkt zelf na of de gebruiker admin of user is. Een fout (raise) maakt alles ongedaan.
--
-- Terugdraaien van deze migratie: de vier functies en compass_mag_schrijven droppen, dan de tabel.

create table if not exists public.dossier_logboek (
  id uuid primary key default gen_random_uuid(),
  lead_id uuid not null references public.leads(id) on delete cascade,
  user_id uuid not null,
  door text not null,                    -- naam of mailadres op dat moment (profiles is alleen voor jezelf leesbaar)
  actie text not null check (actie in ('velden', 'notitie', 'fase')),
  samenvatting text not null,
  oud jsonb not null default '{}'::jsonb,
  nieuw jsonb not null default '{}'::jsonb,
  ref_id uuid,                           -- dossier_wijziging_log, gesprek_notities of zarvis_fase_opdrachten
  created_at timestamptz not null default now(),
  teruggedraaid_op timestamptz,
  teruggedraaid_door text
);
create index if not exists dossier_logboek_lead_idx on public.dossier_logboek (lead_id, created_at desc);
alter table public.dossier_logboek enable row level security;
drop policy if exists "rol leest dossier_logboek" on public.dossier_logboek;
create policy "rol leest dossier_logboek" on public.dossier_logboek for select to authenticated
  using (exists (select 1 from public.user_roles r where r.user_id = auth.uid()));
revoke all on public.dossier_logboek from anon, authenticated;
grant select on public.dossier_logboek to authenticated;

-- Wie schrijft er? Geeft de naam, of weigert.
create or replace function public.compass_mag_schrijven() returns text
language plpgsql stable security definer set search_path = public as $$
declare wie text;
begin
  if auth.uid() is null or not (has_role(auth.uid(), 'admin') or has_role(auth.uid(), 'user')) then
    raise exception 'Je rol in Compass mag niets wijzigen.';
  end if;
  select coalesce(nullif(btrim(p.display_name), ''), u.email) into wie
    from auth.users u left join public.profiles p on p.user_id = u.id where u.id = auth.uid() limit 1;
  return coalesce(wie, 'onbekend');
end $$;

-- Velden wijzigen. p_oud is wat de aanroeper las: klopt dat niet meer, dan gebeurt er niets.
-- Welke velden en waarden mogen, beslist zarvis_dossier_aanvullen (één plaats voor die regels). Alles of niets.
create or replace function public.compass_dossier_wijzigen(p_lead uuid, p_oud jsonb, p_nieuw jsonb) returns jsonb
language plpgsql security definer set search_path = public as $$
declare wie text := compass_mag_schrijven(); l jsonb; k text; nu text; dacht text; uit jsonb; v jsonb; w public.dossier_wijziging_log; logid uuid; zin text;
begin
  select to_jsonb(x) into l from public.leads x where id = p_lead for update;
  if l is null then raise exception 'Dossier niet gevonden.'; end if;
  if p_nieuw is null or jsonb_typeof(p_nieuw) <> 'object' or p_nieuw = '{}'::jsonb then raise exception 'Geef minstens één veld.'; end if;

  uit := zarvis_dossier_aanvullen(p_lead, p_nieuw, false, wie);
  for v in select * from jsonb_array_elements(coalesce(uit->'velden', '[]')) loop
    if not (v->>'toegelaten')::boolean then raise exception 'Niets gewijzigd. %: %.', v->>'veld', v->>'reden'; end if;
  end loop;

  for k in select jsonb_object_keys(p_nieuw) loop
    nu := coalesce(btrim(l->>k), ''); dacht := coalesce(btrim(p_oud->>k), '');
    if k = 'oppervlakte_m2' and nu <> '' and dacht ~ '^\d+([.,]\d+)?$' and nu::numeric = replace(dacht, ',', '.')::numeric then continue; end if;
    if nu <> dacht then raise exception 'Niets gewijzigd. % is intussen "%", niet "%". Lees het dossier opnieuw.', k, nu, dacht; end if;
  end loop;

  uit := zarvis_dossier_aanvullen(p_lead, p_nieuw, true, wie);
  if uit ? 'fout' then raise exception '%', uit->>'fout'; end if;
  select * into w from public.dossier_wijziging_log where id = (uit->>'log_id')::uuid;
  select string_agg(format('%s: "%s" werd "%s"', key, coalesce(w.oud->>key, ''), value), '; ' order by key) into zin from jsonb_each_text(w.nieuw);
  insert into public.dossier_logboek (lead_id, user_id, door, actie, samenvatting, oud, nieuw, ref_id)
    values (p_lead, auth.uid(), wie, 'velden', zin, w.oud, w.nieuw, w.id) returning id into logid;
  return jsonb_build_object('gedaan', true, 'log_id', logid, 'samenvatting', zin);
end $$;

create or replace function public.compass_notitie_toevoegen(p_lead uuid, p_tekst text, p_soort text default 'notitie') returns jsonb
language plpgsql security definer set search_path = public as $$
declare wie text := compass_mag_schrijven(); t text := btrim(coalesce(p_tekst, '')); nid uuid; logid uuid;
begin
  if not exists (select 1 from public.leads where id = p_lead) then raise exception 'Dossier niet gevonden.'; end if;
  if length(t) not between 1 and 4000 then raise exception 'Geef een tekst van 1 tot 4000 tekens.'; end if;
  if p_soort is null or p_soort not in ('notitie', 'beslissing') then raise exception 'soort is notitie of beslissing.'; end if;
  insert into public.gesprek_notities (lead_id, soort, tekst, door_user, bron) values (p_lead, p_soort, t, auth.uid(), 'claude') returning id into nid;
  insert into public.dossier_logboek (lead_id, user_id, door, actie, samenvatting, nieuw, ref_id)
    values (p_lead, auth.uid(), wie, 'notitie', t, jsonb_build_object('soort', p_soort, 'tekst', t), nid) returning id into logid;
  return jsonb_build_object('gedaan', true, 'log_id', logid);
end $$;

-- De fase kan alleen in Bouwflow gewijzigd worden: hier komt een opdracht, langs dezelfde weg als Zarvis.
create or replace function public.compass_fase_wijzigen(p_lead uuid, p_van text, p_naar text, p_reden text default null) returns jsonb
language plpgsql security definer set search_path = public as $$
declare
  wie text := compass_mag_schrijven(); l public.leads; f public.bouwflow_phase_category_map; nu text;
  reden text := nullif(left(btrim(coalesce(p_reden, '')), 500), ''); weg boolean; oid uuid; logid uuid; zin text;
begin
  select * into l from public.leads where id = p_lead for update;
  if not found then raise exception 'Dossier niet gevonden.'; end if;
  if coalesce(l.bouwflow_project_number, '') = '' then raise exception 'Dit dossier heeft geen Bouwflow-projectnummer; de fase kan niet gewijzigd worden.'; end if;
  select * into f from public.bouwflow_phase_category_map where lower(phase_title) = lower(btrim(p_naar)) or phase_id::text = btrim(p_naar) limit 1;
  if not found then
    raise exception 'Onbekende fase. Kies uit: %.', (select string_agg(phase_title, ', ' order by sort_order) from public.bouwflow_phase_category_map);
  end if;
  select phase_title into nu from public.bouwflow_phase_category_map where phase_id::text = l.bouwflow_phase;
  if lower(coalesce(nu, '')) <> lower(btrim(coalesce(p_van, ''))) then raise exception 'Niets gewijzigd. De fase is nu "%", niet "%". Lees het dossier opnieuw.', coalesce(nu, ''), coalesce(p_van, ''); end if;
  if f.phase_id::text = l.bouwflow_phase then raise exception 'Het dossier staat al op "%".', f.phase_title; end if;
  weg := f.compass_category = 'afgewezen';
  if weg and reden is null then raise exception 'Bij % is een reden verplicht.', f.phase_title; end if;
  if exists (select 1 from public.zarvis_fase_opdrachten where lead_id = p_lead and status in ('wacht', 'bezig')) then
    raise exception 'Er staat al een fasewijziging klaar voor dit dossier.';
  end if;
  insert into public.zarvis_fase_opdrachten (lead_id, project_nummer, van_fase, naar_fase, naar_titel, reden, vorige_reden, afwijs_reden_zetten, afwijs_reden_na, door)
    values (p_lead, l.bouwflow_project_number, l.bouwflow_phase, f.phase_id, f.phase_title, reden, l.afwijs_reden, weg, case when weg then reden end, wie) returning id into oid;
  zin := format('fase: "%s" naar "%s"%s', coalesce(nu, 'geen fase'), f.phase_title, coalesce(' (' || reden || ')', ''));
  insert into public.dossier_logboek (lead_id, user_id, door, actie, samenvatting, oud, nieuw, ref_id)
    values (p_lead, auth.uid(), wie, 'fase', zin, jsonb_build_object('fase', nu), jsonb_build_object('fase', f.phase_title), oid) returning id into logid;
  return jsonb_build_object('klaargezet', true, 'log_id', logid, 'samenvatting', zin);
end $$;

-- Eén regel van het logboek terugzetten, alleen als er sindsdien niets anders aan veranderde.
create or replace function public.compass_wijziging_terugzetten(p_log uuid) returns jsonb
language plpgsql security definer set search_path = public as $$
declare
  wie text := compass_mag_schrijven(); g public.dossier_logboek; l jsonb; k text; nu text; na text; uit jsonb; o public.zarvis_fase_opdrachten; titel text;
begin
  select * into g from public.dossier_logboek where id = p_log for update;
  if not found then raise exception 'Geen wijziging met dat id.'; end if;
  if g.teruggedraaid_op is not null then raise exception 'Deze wijziging is al teruggezet.'; end if;
  select to_jsonb(x) into l from public.leads x where id = g.lead_id for update;

  if g.actie = 'velden' then
    for k, na in select key, value from jsonb_each_text(g.nieuw) loop
      nu := coalesce(btrim(l->>k), '');
      if k = 'oppervlakte_m2' and nu <> '' and nu::numeric = replace(na, ',', '.')::numeric then continue; end if;
      if nu <> btrim(na) then raise exception 'Niet teruggezet: % werd sindsdien opnieuw gewijzigd (nu "%").', k, nu; end if;
    end loop;
    uit := zarvis_dossier_aanvullen_terug(g.ref_id, true);
    if uit ? 'fout' then raise exception '%', uit->>'fout'; end if;
  elsif g.actie = 'notitie' then
    delete from public.gesprek_notities where id = g.ref_id and bron = 'claude' and tekst = g.nieuw->>'tekst';
    if not found then raise exception 'Niet teruggezet: de notitie werd sindsdien gewijzigd of gewist.'; end if;
  else
    select * into o from public.zarvis_fase_opdrachten where id = g.ref_id for update;
    if not found then raise exception 'De opdracht voor deze fasewijziging bestaat niet meer.'; end if;
    if o.status = 'wacht' then
      update public.zarvis_fase_opdrachten set status = 'mislukt', melding = 'Ingetrokken in Compass, niets gewijzigd.', uitgevoerd_op = now() where id = o.id;
    elsif o.status = 'gedaan' then
      if o.van_fase is null then raise exception 'Het dossier had vooraf geen fase; terugzetten kan niet.'; end if;
      if l->>'bouwflow_phase' is distinct from o.naar_fase::text then raise exception 'Niet teruggezet: het dossier veranderde sindsdien van fase.'; end if;
      if exists (select 1 from public.zarvis_fase_opdrachten where lead_id = g.lead_id and status in ('wacht', 'bezig')) then raise exception 'Er staat al een fasewijziging klaar voor dit dossier.'; end if;
      select phase_title into titel from public.bouwflow_phase_category_map where phase_id::text = o.van_fase;
      insert into public.zarvis_fase_opdrachten (lead_id, project_nummer, van_fase, naar_fase, naar_titel, reden, vorige_reden, afwijs_reden_zetten, afwijs_reden_na, terug_van, door)
        values (g.lead_id, o.project_nummer, o.naar_fase::text, o.van_fase::integer, coalesce(titel, 'fase ' || o.van_fase), 'terugzetten', o.afwijs_reden_na,
                o.afwijs_reden_zetten, case when o.afwijs_reden_zetten then o.vorige_reden end, o.id, wie);
    else
      raise exception 'Deze fasewijziging is %; er is niets terug te zetten.', case o.status when 'bezig' then 'nog bezig' else 'niet uitgevoerd' end;
    end if;
  end if;
  update public.dossier_logboek set teruggedraaid_op = now(), teruggedraaid_door = wie where id = g.id;
  return jsonb_build_object('teruggezet', true, 'log_id', g.id, 'samenvatting', g.samenvatting);
end $$;

revoke all on function public.compass_mag_schrijven() from public, anon, authenticated;
revoke all on function public.compass_dossier_wijzigen(uuid, jsonb, jsonb) from public, anon;
revoke all on function public.compass_notitie_toevoegen(uuid, text, text) from public, anon;
revoke all on function public.compass_fase_wijzigen(uuid, text, text, text) from public, anon;
revoke all on function public.compass_wijziging_terugzetten(uuid) from public, anon;
grant execute on function public.compass_dossier_wijzigen(uuid, jsonb, jsonb) to authenticated;
grant execute on function public.compass_notitie_toevoegen(uuid, text, text) to authenticated;
grant execute on function public.compass_fase_wijzigen(uuid, text, text, text) to authenticated;
grant execute on function public.compass_wijziging_terugzetten(uuid) to authenticated;
