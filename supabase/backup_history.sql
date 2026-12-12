-- DevisElecPro: automatic cloud version history (keeps the latest 30 versions per user).
-- Run this migration once in the Supabase SQL Editor.

create table if not exists public.user_data_history (
  id bigint generated always as identity primary key,
  user_id uuid not null references auth.users(id) on delete cascade,
  data jsonb not null,
  updated_at timestamptz,
  archived_at timestamptz not null default now()
);

create index if not exists user_data_history_user_archived_idx
  on public.user_data_history (user_id, archived_at desc, id desc);

alter table public.user_data_history enable row level security;

drop policy if exists "Users can read their own DevisElecPro history" on public.user_data_history;
create policy "Users can read their own DevisElecPro history"
  on public.user_data_history for select
  to authenticated
  using (auth.uid() = user_id);

grant select on public.user_data_history to authenticated;

create or replace function public.archive_devis_elec_pro_user_data()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
begin
  if old.data is distinct from new.data then
    insert into public.user_data_history (user_id, data, updated_at)
    values (old.user_id, old.data, old.updated_at);

    delete from public.user_data_history
    where user_id = old.user_id
      and id not in (
        select id
        from public.user_data_history
        where user_id = old.user_id
        order by archived_at desc, id desc
        offset 30
      );
  end if;

  return new;
end;
$$;

drop trigger if exists archive_devis_elec_pro_user_data on public.user_data;

create trigger archive_devis_elec_pro_user_data
  after update of data on public.user_data
  for each row
  when (old.data is distinct from new.data)
  execute function public.archive_devis_elec_pro_user_data();
