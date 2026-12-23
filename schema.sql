-- Run in Supabase SQL Editor.
create table if not exists public.wallets (
  user_id uuid primary key references auth.users(id) on delete cascade,
  balance bigint not null default 0 check (balance >= 0),
  updated_at timestamptz not null default now()
);

create table if not exists public.credit_transactions (
  id bigint generated always as identity primary key,
  user_id uuid not null references auth.users(id) on delete cascade,
  amount bigint not null,
  kind text not null check (kind in ('topup','usage','refund','admin_adjustment')),
  description text not null,
  idempotency_key text unique,
  created_at timestamptz not null default now()
);

alter table public.wallets enable row level security;
alter table public.credit_transactions enable row level security;

create policy "Users can read own wallet" on public.wallets
  for select to authenticated using (auth.uid() = user_id);
create policy "Users can read own transactions" on public.credit_transactions
  for select to authenticated using (auth.uid() = user_id);

-- Create a zero-balance wallet automatically for each new user.
create or replace function public.create_user_wallet()
returns trigger language plpgsql security definer set search_path = public as $$
begin
  insert into public.wallets(user_id,balance) values(new.id,0)
  on conflict(user_id) do nothing;
  return new;
end; $$;

drop trigger if exists on_auth_user_created_wallet on auth.users;
create trigger on_auth_user_created_wallet after insert on auth.users
for each row execute procedure public.create_user_wallet();

-- Atomic debit: locks wallet row, prevents negative balance, writes ledger entry.
create or replace function public.charge_credits(
  p_user_id uuid, p_amount bigint, p_description text
) returns jsonb language plpgsql security definer set search_path = public as $$
declare current_balance bigint;
begin
  if p_amount <= 0 then return jsonb_build_object('success',false,'reason','invalid_amount'); end if;
  select balance into current_balance from public.wallets
    where user_id=p_user_id for update;
  if current_balance is null or current_balance < p_amount then
    return jsonb_build_object('success',false,'reason','insufficient_balance');
  end if;
  update public.wallets set balance=balance-p_amount,updated_at=now()
    where user_id=p_user_id returning balance into current_balance;
  insert into public.credit_transactions(user_id,amount,kind,description)
    values(p_user_id,-p_amount,'usage',p_description);
  return jsonb_build_object('success',true,'balance',current_balance);
end; $$;

-- Admin/service-role only. Use this from a verified payment webhook after
-- validating Midtrans signature and checking the order has not been credited.
create or replace function public.add_credits(
  p_user_id uuid, p_amount bigint, p_description text, p_idempotency_key text
) returns jsonb language plpgsql security definer set search_path = public as $$
declare current_balance bigint;
begin
  if p_amount <= 0 then raise exception 'amount must be positive'; end if;
  if exists(select 1 from public.credit_transactions where idempotency_key=p_idempotency_key) then
    select balance into current_balance from public.wallets where user_id=p_user_id;
    return jsonb_build_object('success',true,'duplicate',true,'balance',current_balance);
  end if;
  insert into public.wallets(user_id,balance) values(p_user_id,0)
    on conflict(user_id) do nothing;
  update public.wallets set balance=balance+p_amount,updated_at=now()
    where user_id=p_user_id returning balance into current_balance;
  insert into public.credit_transactions(user_id,amount,kind,description,idempotency_key)
    values(p_user_id,p_amount,'topup',p_description,p_idempotency_key);
  return jsonb_build_object('success',true,'balance',current_balance);
end; $$;

revoke all on function public.charge_credits(uuid,bigint,text) from public, anon, authenticated;
revoke all on function public.add_credits(uuid,bigint,text,text) from public, anon, authenticated;
grant execute on function public.charge_credits(uuid,bigint,text) to service_role;
grant execute on function public.add_credits(uuid,bigint,text,text) to service_role;
