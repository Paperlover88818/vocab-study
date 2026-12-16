-- Run this in Supabase SQL Editor for the project used by 拾词.
create table if not exists public.user_sync_state (
  user_id uuid primary key references auth.users(id) on delete cascade,
  payload jsonb not null default '{"projects":[],"activity":{},"streak":1}'::jsonb,
  revision integer not null default 1,
  updated_at timestamptz not null default now()
);

alter table public.user_sync_state enable row level security;
drop policy if exists "Users can read their own vocab state" on public.user_sync_state;
create policy "Users can read their own vocab state"
  on public.user_sync_state for select to authenticated
  using (auth.uid() = user_id);

create or replace function public.save_my_vocab_state(new_payload jsonb, expected_revision integer)
returns table(saved_revision integer, saved_at timestamptz)
language plpgsql
security definer
set search_path = public
as $$
declare current_user_id uuid := auth.uid();
begin
  if current_user_id is null then
    raise exception 'AUTH_REQUIRED';
  end if;
  if expected_revision is null then
    insert into public.user_sync_state(user_id, payload, revision, updated_at)
    values(current_user_id, new_payload, 1, now())
    on conflict (user_id) do nothing;
    if not found then raise exception 'SYNC_CONFLICT'; end if;
  else
    update public.user_sync_state
    set payload = new_payload, revision = revision + 1, updated_at = now()
    where user_id = current_user_id and revision = expected_revision;
    if not found then raise exception 'SYNC_CONFLICT'; end if;
  end if;
  return query select s.revision, s.updated_at
    from public.user_sync_state s where s.user_id = current_user_id;
end;
$$;

revoke all on function public.save_my_vocab_state(jsonb, integer) from public, anon;
grant execute on function public.save_my_vocab_state(jsonb, integer) to authenticated;
grant select on public.user_sync_state to authenticated;

do $$
begin
  alter publication supabase_realtime add table public.user_sync_state;
exception when duplicate_object then null;
end;
$$;
