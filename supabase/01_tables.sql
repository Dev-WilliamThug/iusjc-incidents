-- =====================================================================
-- SJI FIX - Étape 2 : création des tables
-- À coller dans Supabase > SQL Editor, puis « Run ». À exécuter une seule fois.
-- Tout ou rien : à la moindre erreur, rien n'est créé.
-- =====================================================================
begin;

-- ---------------------------------------------------------------------
-- 1. Listes de valeurs autorisées (les mêmes que dans l'application)
-- ---------------------------------------------------------------------
create type public.user_role as enum ('student', 'technician', 'manager');
create type public.incident_stage as enum ('new', 'assigned', 'in_progress', 'resolved', 'closed');
create type public.incident_category as enum
  ('plumbing', 'electricity', 'furniture', 'ventilation', 'reseau', 'other');

-- ---------------------------------------------------------------------
-- 2. Les lieux : bâtiment > étage > chambre > équipement
-- ---------------------------------------------------------------------
create table public.buildings (
  id   bigint generated always as identity primary key,
  name text not null unique                                   -- ex. 'B'
);

create table public.floors (
  id          bigint generated always as identity primary key,
  building_id bigint not null references public.buildings (id),
  number      smallint not null check (number >= 0),          -- 0 = RDC
  unique (building_id, number),
  unique (id, building_id)                                    -- utilisé par rooms
);

create table public.rooms (
  id          bigint generated always as identity primary key,
  building_id bigint not null,
  floor_id    bigint not null,
  name        text not null,                                  -- ex. 'B-204'
  qr_code     text not null unique
              default 'IUSJC:ROOM:' || upper(left(replace(gen_random_uuid()::text, '-', ''), 10)),
  unique (building_id, name),                                 -- nom unique dans son bâtiment
  foreign key (floor_id, building_id)                         -- l'étage est bien dans ce bâtiment
    references public.floors (id, building_id)
);

create table public.equipments (
  id       bigint generated always as identity primary key,
  room_id  bigint not null references public.rooms (id),      -- toujours rattaché à une chambre
  name     text not null,                                     -- ex. 'Lavabo'
  category public.incident_category not null default 'other',
  qr_code  text not null unique
           default 'IUSJC:EQ:' || upper(left(replace(gen_random_uuid()::text, '-', ''), 10))
);

-- ---------------------------------------------------------------------
-- 3. Les utilisateurs : étudiants, techniciens, responsable
--    Le mot de passe n'est pas ici : Supabase le gère dans auth.users.
-- ---------------------------------------------------------------------
create table public.profiles (
  id         uuid primary key references auth.users (id),
  role       public.user_role not null,
  full_name  text not null check (length(trim(full_name)) >= 3),
  email      text not null unique check (email = lower(email)), -- identifiant de connexion
  phone      text,
  matricule  text unique,                                     -- optionnel
  room_id    bigint unique references public.rooms (id),      -- unique = un seul étudiant par chambre
  is_active  boolean not null default true,
  created_at timestamptz not null default now(),
  check (role = 'student' or (room_id is null and matricule is null)),
  check (is_active or room_id is null)                        -- compte désactivé = chambre libérée
);

-- ---------------------------------------------------------------------
-- 4. Les incidents
-- ---------------------------------------------------------------------
create table public.incidents (
  id                bigint generated always as identity primary key,
  client_uuid       text not null unique,                     -- évite les doublons (envoi hors connexion)
  title             text not null check (length(trim(title)) >= 3),
  description       text not null default '',
  category          public.incident_category not null,
  priority          smallint not null default 1 check (priority between 0 and 3), -- 0 faible, 3 urgente
  stage             public.incident_stage not null default 'new',
  room_id           bigint not null references public.rooms (id),
  equipment_id      bigint references public.equipments (id), -- facultatif
  reporter_id       uuid not null references public.profiles (id), -- qui a déclaré : obligatoire
  technician_id     uuid references public.profiles (id),     -- technicien actuel, vide au départ
  resolution_report text,                                     -- compte rendu du technicien
  created_at        timestamptz not null default now(),
  updated_at        timestamptz not null default now(),
  -- Seul un incident « nouveau » n'a pas de technicien
  check ((stage = 'new') = (technician_id is null)),
  -- Résolu ou clôturé = compte rendu obligatoire
  check (stage not in ('resolved', 'closed') or length(trim(coalesce(resolution_report, ''))) > 0)
);

create table public.incident_photos (
  id          bigint generated always as identity primary key,
  incident_id bigint not null references public.incidents (id),
  position    smallint not null check (position between 1 and 3), -- 3 photos maximum
  path        text not null,                                  -- emplacement du fichier
  created_at  timestamptz not null default now(),
  unique (incident_id, position)
);

-- Historique : une ligne à chaque changement d'étape (rempli automatiquement)
create table public.incident_history (
  id          bigint generated always as identity primary key,
  incident_id bigint not null references public.incidents (id),
  stage       public.incident_stage not null,
  changed_by  uuid references public.profiles (id),           -- vide si fait depuis Supabase
  changed_at  timestamptz not null default now()
);

-- Index : accélèrent les recherches les plus fréquentes
create index on public.equipments (room_id);
create index on public.incidents (room_id);
create index on public.incidents (equipment_id);
create index on public.incidents (reporter_id);
create index on public.incidents (technician_id);
create index on public.incident_history (incident_id);

-- ---------------------------------------------------------------------
-- 5. Règles automatiques (« triggers »), vérifiées par la base elle-même
-- ---------------------------------------------------------------------

-- Désactiver un compte libère sa chambre
create function public.profiles_before_update() returns trigger
language plpgsql set search_path = '' as $$
begin
  if not new.is_active then new.room_id := null; end if;
  return new;
end $$;
create trigger profiles_before_update before update on public.profiles
  for each row execute function public.profiles_before_update();

-- Contrôles à la création et à la modification d'un incident
create function public.incidents_check() returns trigger
language plpgsql security definer set search_path = '' as $$
begin
  if tg_op = 'INSERT' then
    if new.stage <> 'new' then
      raise exception 'Un incident commence toujours à l''étape Nouveau.';
    end if;
    -- Un étudiant ne signale que les incidents de sa chambre
    if not exists (select 1 from public.profiles p
                   where p.id = new.reporter_id and p.role = 'student'
                     and p.is_active and p.room_id = new.room_id) then
      raise exception 'Un étudiant ne peut signaler que les incidents de sa chambre.';
    end if;
  else
    if (new.reporter_id, new.room_id, new.client_uuid, new.created_at)
       is distinct from (old.reporter_id, old.room_id, old.client_uuid, old.created_at) then
      raise exception 'Le déclarant, la chambre et la date d''un incident ne changent pas.';
    end if;
    -- Les étapes se suivent une par une, sans saut ni retour
    if new.stage <> old.stage
       and array_position(enum_range(null::public.incident_stage), new.stage)
        <> array_position(enum_range(null::public.incident_stage), old.stage) + 1 then
      raise exception 'Étape impossible : % vers %.', old.stage, new.stage;
    end if;
    if new.technician_id is distinct from old.technician_id and old.stage in ('resolved', 'closed') then
      raise exception 'Un incident résolu ne peut plus être réaffecté.';
    end if;
    new.updated_at := now();
  end if;

  -- L'équipement doit être dans la chambre de l'incident
  if new.equipment_id is not null
     and (tg_op = 'INSERT' or new.equipment_id is distinct from old.equipment_id)
     and not exists (select 1 from public.equipments e
                     where e.id = new.equipment_id and e.room_id = new.room_id) then
    raise exception 'Cet équipement n''est pas dans cette chambre.';
  end if;

  -- On n'affecte qu'à un technicien actif
  if new.technician_id is not null
     and (tg_op = 'INSERT' or new.technician_id is distinct from old.technician_id)
     and not exists (select 1 from public.profiles p
                     where p.id = new.technician_id and p.role = 'technician' and p.is_active) then
    raise exception 'Un incident ne peut être affecté qu''à un technicien actif.';
  end if;
  return new;
end $$;
create trigger incidents_check before insert or update on public.incidents
  for each row execute function public.incidents_check();

-- Remplit l'historique (une réaffectation n'y laisse pas de trace)
create function public.incidents_log() returns trigger
language plpgsql security definer set search_path = '' as $$
begin
  if tg_op = 'INSERT' or new.stage <> old.stage then
    insert into public.incident_history (incident_id, stage, changed_by)
    values (new.id, new.stage, auth.uid());
  end if;
  return null;
end $$;
create trigger incidents_log after insert or update on public.incidents
  for each row execute function public.incidents_log();

-- Un incident n'est jamais supprimé
create function public.incidents_no_delete() returns trigger
language plpgsql set search_path = '' as $$
begin
  raise exception 'Un incident ne peut pas être supprimé.';
end $$;
create trigger incidents_no_delete before delete on public.incidents
  for each row execute function public.incidents_no_delete();

-- ---------------------------------------------------------------------
-- 6. Sécurité : tout est fermé par défaut
--    Sans règle d'accès, l'appli ne peut rien lire ni écrire.
--    On ouvrira les accès rôle par rôle à une prochaine étape.
-- ---------------------------------------------------------------------
alter table public.buildings        enable row level security;
alter table public.floors           enable row level security;
alter table public.rooms            enable row level security;
alter table public.equipments       enable row level security;
alter table public.profiles         enable row level security;
alter table public.incidents        enable row level security;
alter table public.incident_photos  enable row level security;
alter table public.incident_history enable row level security;

commit;
