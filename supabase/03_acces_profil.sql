-- =====================================================================
-- SJI FIX - Étape 4 : la connexion
-- Une personne connectée peut lire SON profil (rôle, nom, chambre), et rien d'autre.
-- À coller dans Supabase > SQL Editor, puis « Run ». À exécuter une seule fois.
-- =====================================================================
begin;

-- Les personnes connectées ont le droit de consulter la table...
grant select on public.profiles to authenticated;

-- ... mais seulement la ligne qui porte leur propre identifiant
create policy "Chacun lit son propre profil" on public.profiles
  for select to authenticated
  using (id = (select auth.uid()));

commit;
