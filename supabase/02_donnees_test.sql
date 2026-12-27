-- =====================================================================
-- SJI FIX - Étape 3 : données de TEST (lieux, comptes, incidents)
-- À coller dans Supabase > SQL Editor après avoir choisi le mot de passe.
-- À exécuter une seule fois. À la moindre erreur, rien n'est ajouté.
-- =====================================================================
begin;

-- 1. Mot de passe commun aux comptes de test : remplacez A_REMPLACER.
--    Ne l'écrivez que dans Supabase, pas dans ce fichier (il part sur GitHub).
create temp table config on commit drop as select 'password123'::text as mot_de_passe;

-- 2. Les lieux : bâtiments A et B, 3 étages chacun, 5 chambres par étage
insert into public.buildings (name) values ('A'), ('B');

insert into public.floors (building_id, number)
select b.id, n
from public.buildings b
join (values ('A', 0), ('A', 1), ('A', 2), ('B', 1), ('B', 2), ('B', 3)) as e (batiment, n)
  on e.batiment = b.name;

-- Nom : bâtiment, étage, numéro. Ex. B-204 = bâtiment B, 2e étage, chambre 4
insert into public.rooms (building_id, floor_id, name, qr_code)
select b.id, f.id,
       b.name || '-' || f.number || '0' || n,
       'IUSJC:ROOM:' || b.name || f.number || '0' || n
from public.floors f
join public.buildings b on b.id = f.building_id
cross join generate_series(1, 5) as n
order by b.name, f.number, n;

-- Les mêmes 6 équipements dans chaque chambre
insert into public.equipments (room_id, name, category, qr_code)
select r.id, k.nom, k.categorie::public.incident_category,
       'IUSJC:EQ:' || k.code || '-' || replace(r.name, '-', '')
from public.rooms r
cross join (values
  ('Lit',          'furniture',   'LIT'),
  ('Armoire',      'furniture',   'ARM'),
  ('Lavabo',       'plumbing',    'LAV'),
  ('Prise murale', 'electricity', 'PRI'),
  ('Éclairage',    'electricity', 'ECL'),
  ('Ventilateur',  'ventilation', 'VEN')
) as k (nom, categorie, code)
order by r.id;

-- 3. Les comptes de test
create temp table comptes on commit drop as
select gen_random_uuid() as id, c.*
from (values
  ('manager',    'Claire Essomba', 'responsable@sjifix.test', null,         null),
  ('technician', 'Alain Mbarga',   'alain@sjifix.test',       null,         null),
  ('technician', 'Paul Ngono',     'paul@sjifix.test',        null,         null),
  ('student',    'Jordan Tchinda', 'jordan@sjifix.test',      'SJI2026001', 'B-204'),
  ('student',    'Awa Ndiaye',     'awa@sjifix.test',         'SJI2026002', 'B-104'),
  ('student',    'Brice Kamga',    'brice@sjifix.test',       null,         'B-205'),
  ('student',    'Linda Fotso',    'linda@sjifix.test',       null,         'B-305')
) as c (role, nom, email, matricule, chambre);

-- 3a. Côté Supabase : de quoi se connecter (mot de passe chiffré)
insert into auth.users (instance_id, id, aud, role, email, encrypted_password, email_confirmed_at,
                        raw_app_meta_data, raw_user_meta_data, created_at, updated_at,
                        confirmation_token, recovery_token, email_change, email_change_token_new)
select '00000000-0000-0000-0000-000000000000', c.id, 'authenticated', 'authenticated', c.email,
       extensions.crypt(config.mot_de_passe, extensions.gen_salt('bf')), now(),
       '{"provider":"email","providers":["email"]}', '{}', now(), now(), '', '', '', ''
from comptes c cross join config;

insert into auth.identities (provider_id, user_id, identity_data, provider, last_sign_in_at, created_at, updated_at)
select id::text, id, jsonb_build_object('sub', id::text, 'email', email, 'email_verified', true),
       'email', now(), now(), now()
from comptes;

-- 3b. Côté SJI FIX : rôle, nom et chambre
insert into public.profiles (id, role, full_name, email, matricule, room_id)
select c.id, c.role::public.user_role, c.nom, c.email, c.matricule, r.id
from comptes c left join public.rooms r on r.name = c.chambre;

-- 4. Quatre incidents, tous déclarés « Nouveau » au départ
insert into public.incidents (client_uuid, title, description, category, priority, room_id, equipment_id, reporter_id)
select i.code, i.titre, i.description, i.categorie::public.incident_category, i.priorite, p.room_id, e.id, p.id
from (values
  ('test-1', 'Prise murale défectueuse', 'La prise près du bureau ne fonctionne plus.',        'electricity', 1, 'jordan@sjifix.test', 'Prise murale'),
  ('test-2', 'Fuite sous le lavabo',     'De l''eau coule sous le lavabo depuis ce matin.',    'plumbing',    2, 'jordan@sjifix.test', 'Lavabo'),
  ('test-3', 'Lit cassé',                'Un pied du lit est cassé.',                          'furniture',   1, 'awa@sjifix.test',    'Lit'),
  ('test-4', 'Wi-Fi coupé',              'Plus de réseau dans la chambre depuis hier soir.',   'reseau',      3, 'brice@sjifix.test',  null)
) as i (code, titre, description, categorie, priorite, email, equipement)
join public.profiles p on p.email = i.email
left join public.equipments e on e.room_id = p.room_id and e.name = i.equipement
order by i.code;

-- On les fait avancer étape par étape, comme dans l'application :
-- test-1 résolu, test-2 en cours, test-3 affecté, test-4 reste nouveau
update public.incidents set stage = 'assigned',
  technician_id = (select id from public.profiles where email = 'alain@sjifix.test')
  where client_uuid in ('test-1', 'test-2');
update public.incidents set stage = 'assigned',
  technician_id = (select id from public.profiles where email = 'paul@sjifix.test')
  where client_uuid = 'test-3';
update public.incidents set stage = 'in_progress' where client_uuid in ('test-1', 'test-2');
update public.incidents set stage = 'resolved', resolution_report = 'Prise remplacée et testée.'
  where client_uuid = 'test-1';

commit;

-- 5. Résumé affiché après « Run »
select (select count(*) from public.buildings)  as batiments,
       (select count(*) from public.floors)     as etages,
       (select count(*) from public.rooms)      as chambres,
       (select count(*) from public.equipments) as equipements,
       (select count(*) from public.profiles)   as comptes,
       (select count(*) from public.incidents)  as incidents;
