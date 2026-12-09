-- Banderas de los emisores ---------------------------------------------------
--
-- `GET /issuers` de Numista trae la URL de la bandera de cada emisor, pero
-- `coins_regions` sólo guardaba el código y el nombre. La bandera no se puede
-- deducir del código (Albania es `albanie.gif`), y la ficha de cada tipo trae
-- el emisor sin ella, así que se guarda aquí.
--
-- La columna empieza vacía: la Edge Function la llena la próxima vez que se
-- pida `listIssuers`, con una única llamada más a Numista (ver index.ts).

alter table coins_regions add column flag_url text;

-- La vista pública suma la bandera al final, como pide `create or replace`:
-- Postgres exige conservar nombre, tipo y orden de las columnas que ya había.
-- No expone nada privado: la bandera es del emisor, no del ejemplar.

create or replace view coins_public_items
with (security_invoker = off) as
select
  i.id,
  i.grade,
  i.condition_notes,
  i.created_at,
  t.numista_id,
  t.title,
  t.issuer_code,
  t.issuer_name,
  t.km_number      as type_km_number,
  t.composition_text,
  t.weight,
  t.size,
  t.obverse_thumbnail,
  t.reverse_thumbnail,
  s.numista_issue_id,
  s.year           as issue_year,
  s.mint_letter,
  s.km_number      as issue_km_number,
  r.continent,
  s.gregorian_year as issue_gregorian_year,
  t.raw->'references' as type_refs,
  s.raw->'references' as issue_refs,
  -- Desde aquí, lo que se agrega.
  r.flag_url       as issuer_flag
from coins_items i
join coins_types t on t.numista_id = i.numista_id
left join coins_issues s on s.numista_issue_id = i.numista_issue_id
left join coins_regions r on r.issuer_code = t.issuer_code;

grant select on coins_public_items to anon, authenticated;
