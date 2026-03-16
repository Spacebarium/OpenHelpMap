-- ==========================================
-- 1. CLEANUP
-- ==========================================
drop trigger if exists trg_task_notifications on public.tasks;

drop trigger if exists requests_audit on public.requests;

drop trigger if exists offers_audit on public.offers;

drop trigger if exists tasks_audit on public.tasks;

drop trigger if exists on_auth_user_created on auth.users;

drop function if exists public.handle_audit_log;

drop function if exists public.handle_new_user;

drop function if exists public.create_task_for_request;

drop function if exists public.create_task_for_offer;

drop table if exists public.notifications;

drop table if exists public.audit_logs;

drop table if exists public.tasks cascade;

drop table if exists public.requests cascade;

drop table if exists public.offers cascade;

drop table if exists public.profiles cascade;

drop type if exists aid_category;

-- Enable both Maps (PostGIS) and AI (Vector)
create extension if not exists postgis schema extensions;

create extension if not exists vector schema extensions;

-- ==========================================
-- 2. ENUM TYPES
-- ==========================================
create type aid_category as enum(
    'food_water',
    'medical',
    'hygiene',
    'clothing_bedding',
    'other'
);

-- ==========================================
-- 3. PROFILES (Users)
-- ==========================================
create table public.profiles (
    id uuid references auth.users not null primary key,
    updated_at timestamptz default now() not null,
    full_name text not null,
    email text not null,
    phone_number text,
    avatar_url text -- stores storage path e.g. 'avatars/user-uuid.jpg', not a full URL
);

alter table public.profiles enable row level security;

-- Policies
create policy "profiles_public_select" on public.profiles for
select
    using (true);

create policy "profiles_owner_insert" on public.profiles for insert to authenticated
with
    check (
        id = (
            select
                auth.uid ()
        )
    );

create policy "profiles_owner_update" on public.profiles
for update
    using (
        id = (
            select
                auth.uid ()
        )
    );

-- ==========================================
-- 4. STORAGE (Avatars)
-- ==========================================
insert into
    storage.buckets (id, name, public)
values
    ('avatars', 'avatars', true)
on conflict do nothing;

create policy "avatars_public_select" on storage.objects for
select
    using (bucket_id = 'avatars');

create policy "avatars_owner_insert" on storage.objects for insert to authenticated
with
    check (
        bucket_id = 'avatars'
        and name = (
            select
                auth.uid ()::text || '.jpg'
        )
    );

create policy "avatars_owner_update" on storage.objects
for update
    to authenticated using (
        bucket_id = 'avatars'
        and name = (
            select
                auth.uid ()::text || '.jpg'
        )
    );

-- ==========================================
-- 5. REQUESTS (Demand)
-- ==========================================
create table public.requests (
    id uuid default gen_random_uuid() primary key,
    created_at timestamptz default now() not null,
    deleted_at timestamptz,
    user_id uuid references public.profiles (id) not null,
    title text not null,
    description text not null,
    category aid_category not null,
    urgency_level text check (urgency_level in ('low', 'medium', 'high')) not null,
    location geometry (Point, 4326) not null,
    embedding vector (384),
    status text default 'open' check (
        status in ('open', 'in_progress', 'completed', 'cancelled')
    ) not null
);

create view public.visible_requests as
select
    *
from
    public.requests
where
    deleted_at is null;

create index requests_geo_index on public.requests using GIST (location);

create index on public.requests using hnsw (embedding vector_cosine_ops);

create index idx_requests_user_id on public.requests (user_id);

alter table public.requests enable row level security;

-- Policies
create policy "requests_public_select" on public.requests for
select
    using (true);

create policy "requests_authenticated_insert" on public.requests for insert to authenticated
with
    check (
        user_id = (
            select
                auth.uid ()
        )
    );

create policy "requests_owner_update" on public.requests
for update
    using (
        user_id = (
            select
                auth.uid ()
        )
    );

-- ==========================================
-- 6. OFFERS (Supply)
-- ==========================================
create table public.offers (
    id uuid default gen_random_uuid() primary key,
    created_at timestamptz default now() not null,
    deleted_at timestamptz,
    user_id uuid references public.profiles (id) not null,
    title text not null,
    description text not null,
    category aid_category not null,
    location geometry (Point, 4326) not null,
    -- true  = "Come and get it" (Relief Center / Public location)
    -- false = "I need a volunteer to deliver this" (Private Home / Sensitive)
    is_pickup_allowed boolean default false not null,
    embedding vector (384),
    status text default 'available' check (
        status in ('available', 'claimed', 'collected', 'archived')
    ) not null
);

create view public.visible_offers as
select
    *
from
    public.offers
where
    deleted_at is null;

create index offers_geo_index on public.offers using GIST (location);

create index on public.offers using hnsw (embedding vector_cosine_ops);

create index idx_offers_user_id on public.offers (user_id);

alter table public.offers enable row level security;

-- Policies
create policy "offers_public_select" on public.offers for
select
    using (true);

create policy "offers_authenticated_insert" on public.offers for insert to authenticated
with
    check (
        user_id = (
            select
                auth.uid ()
        )
    );

create policy "offers_owner_update" on public.offers
for update
    using (
        user_id = (
            select
                auth.uid ()
        )
    );

-- ==========================================
-- 7. TASKS (Transactions)
-- ==========================================
create table public.tasks (
    id uuid default gen_random_uuid() primary key,
    created_at timestamptz default now() not null,
    completed_at timestamptz,
    request_id uuid references public.requests (id) on delete set null,
    offer_id uuid references public.offers (id) on delete set null,
    responder_id uuid references public.profiles (id) not null,
    status text default 'active' check (status in ('active', 'completed', 'cancelled')) not null,
    constraint tasks_must_have_request_or_offer check (
        request_id is not null
        or offer_id is not null
    )
);

create index idx_tasks_request_id on public.tasks (request_id);

create index idx_tasks_offer_id on public.tasks (offer_id);

create index idx_tasks_responder_id on public.tasks (responder_id);

alter table public.tasks enable row level security;

-- Policies
create policy "tasks_involved_select" on public.tasks for
select
    using (
        responder_id = (
            select
                auth.uid ()
        )
        or exists (
            select
                1
            from
                public.requests
            where
                id = request_id
                and user_id = (
                    select
                        auth.uid ()
                )
        )
        or exists (
            select
                1
            from
                public.offers
            where
                id = offer_id
                and user_id = (
                    select
                        auth.uid ()
                )
        )
    );

create policy "tasks_service_role_insert" on public.tasks for insert to service_role
with
    check (true);

create policy "tasks_involved_update" on public.tasks
for update
    using (
        responder_id = (
            select
                auth.uid ()
        )
        or exists (
            select
                1
            from
                public.requests
            where
                id = request_id
                and user_id = (
                    select
                        auth.uid ()
                )
        )
        or exists (
            select
                1
            from
                public.offers
            where
                id = offer_id
                and user_id = (
                    select
                        auth.uid ()
                )
        )
    );

-- ==========================================
-- 8. AUDIT LOGS
-- ==========================================
create table public.audit_logs (
    id uuid default gen_random_uuid() primary key,
    occurred_at timestamptz default now() not null,
    user_id uuid references auth.users on delete set null,
    table_name text not null,
    record_id uuid not null,
    action text check (action in ('INSERT', 'UPDATE', 'DELETE')) not null,
    old_record jsonb,
    new_record jsonb
);

create index idx_audit_user_id on public.audit_logs (user_id);

create index idx_audit_record on public.audit_logs (table_name, record_id);

create index idx_audit_date on public.audit_logs (occurred_at desc);

-- Security: admin only via Supabase Dashboard
alter table public.audit_logs enable row level security;

create policy "audit_logs_service_role_select" on public.audit_logs for
select
    to service_role using (true);

create or replace function public.handle_audit_log () returns trigger language plpgsql security definer
set
    search_path = public as $$
begin
    insert into public.audit_logs (
        user_id, table_name, record_id, action, old_record, new_record
    )
    values (
        auth.uid(),
        TG_TABLE_NAME,
        coalesce(new.id, old.id),
        TG_OP,
        to_jsonb(old),
        to_jsonb(new)
    );
    return coalesce(new, old);
end;
$$;

create trigger requests_audit
after insert
or
update
or delete on public.requests for each row
execute procedure public.handle_audit_log ();

create trigger offers_audit
after insert
or
update
or delete on public.offers for each row
execute procedure public.handle_audit_log ();

create trigger tasks_audit
after insert
or
update
or delete on public.tasks for each row
execute procedure public.handle_audit_log ();

-- ==========================================
-- 9. AUTOMATION (Auto-Profile)
-- ==========================================
create or replace function public.handle_new_user () returns trigger language plpgsql security definer
set
    search_path = public as $$
begin
    insert into public.profiles (id, email, full_name, phone_number)
    values (
        new.id,
        new.email,
        new.raw_user_meta_data->>'full_name',
        new.raw_user_meta_data->>'phone_number'
    );
    return new;
end;
$$;

create trigger on_auth_user_created
after insert on auth.users for each row
execute procedure public.handle_new_user ();

-- ==========================================
-- 10. TASK CREATION (Atomic)
-- ==========================================
create or replace function public.create_task_for_request (p_request_id uuid, p_responder_id uuid) returns uuid language plpgsql security definer
set
    search_path = public as $$
declare
    v_task_id uuid;
begin
    insert into public.tasks (request_id, responder_id)
    values (p_request_id, p_responder_id)
    returning id into v_task_id;

    update public.requests
    set status = 'in_progress'
    where id = p_request_id;

    return v_task_id;
end;
$$;

create or replace function public.create_task_for_offer (p_offer_id uuid, p_responder_id uuid) returns uuid language plpgsql security definer
set
    search_path = public as $$
declare
    v_task_id uuid;
begin
    insert into public.tasks (offer_id, responder_id)
    values (p_offer_id, p_responder_id)
    returning id into v_task_id;

    update public.offers
    set status = 'claimed'
    where id = p_offer_id;

    return v_task_id;
end;
$$;

-- ==========================================
-- 11. NOTIFICATIONS
-- ==========================================
create table if not exists public.notifications (
    id uuid primary key default gen_random_uuid(),
    created_at timestamptz not null default now(),
    user_id uuid not null references public.profiles (id) on delete cascade,
    task_id uuid references public.tasks (id) on delete cascade,
    type text not null,
    title text not null,
    message text not null,
    is_read boolean not null default false
);

create index if not exists idx_notifications_user_id_created_at on public.notifications (user_id, created_at desc);

alter table public.notifications enable row level security;

create policy "notifications_owner_select" on public.notifications for
select
    to authenticated using (auth.uid () = user_id);

create policy "notifications_owner_update" on public.notifications
for update
    to authenticated using (auth.uid () = user_id)
with
    check (auth.uid () = user_id);

create or replace function public.handle_task_notifications () returns trigger language plpgsql security definer
set
    search_path = public as $$
declare
    post_owner_id uuid;
    responder_name text;
    notify_title text;
    notify_message text;
begin
    select full_name into responder_name
    from public.profiles where id = new.responder_id;

    -- INSERT: notify post owner that someone responded
    if tg_op = 'INSERT' then
        if new.request_id is not null then
            select user_id into post_owner_id
            from public.requests where id = new.request_id;

            notify_title := 'Request accepted';
            notify_message := coalesce(responder_name, 'Someone') || ' has accepted your request.';

        elsif new.offer_id is not null then
            select user_id into post_owner_id
            from public.offers where id = new.offer_id;

            notify_title := 'Offer claimed';
            notify_message := coalesce(responder_name, 'Someone') || ' has claimed your offer.';
        end if;

        if post_owner_id is not null and post_owner_id <> new.responder_id then
            insert into public.notifications (user_id, task_id, type, title, message)
            values (post_owner_id, new.id, 'task_created', notify_title, notify_message);
        end if;

        return new;
    end if;

    -- UPDATE: notify only the post owner since the responder triggered the change
    if tg_op = 'UPDATE' and new.status is distinct from old.status then
        if new.request_id is not null then
            select user_id into post_owner_id
            from public.requests where id = new.request_id;

            notify_title := case new.status
                when 'completed' then 'Request completed'
                when 'cancelled' then 'Request cancelled'
                else 'Request updated'
            end;

            notify_message := case new.status
                when 'completed' then coalesce(responder_name, 'Someone') || ' has marked your request as complete.'
                when 'cancelled' then coalesce(responder_name, 'Someone') || ' has cancelled your request.'
                else 'Your request status has been updated.'
            end;

        elsif new.offer_id is not null then
            select user_id into post_owner_id
            from public.offers where id = new.offer_id;

            notify_title := case new.status
                when 'completed' then 'Offer collected'
                when 'cancelled' then 'Offer cancelled'
                else 'Offer updated'
            end;

            notify_message := case new.status
                when 'completed' then coalesce(responder_name, 'Someone') || ' has collected your offer.'
                when 'cancelled' then coalesce(responder_name, 'Someone') || ' has cancelled your offer.'
                else 'Your offer status has been updated.'
            end;
        end if;

        if post_owner_id is not null then
            insert into public.notifications (user_id, task_id, type, title, message)
            values (post_owner_id, new.id, 'task_status_changed', notify_title, notify_message);
        end if;

        return new;
    end if;

    return new;
end;
$$;

create trigger trg_task_notifications
after insert
or
update of status on public.tasks for each row
execute function public.handle_task_notifications ();

-- =========================================================================

create or replace function public.match_posts(
    p_table text,
    p_embedding vector(384),
    p_match_count int,
    p_status text
)
returns table (id uuid, similarity float)
language plpgsql
security definer
set search_path = public, extensions
as $$
begin
    if p_table = 'visible_requests' then
        return query
        select r.id, 1 - (r.embedding <=> p_embedding) as similarity
        from public.requests r
        where r.deleted_at is null
          and r.status = p_status
          and r.embedding is not null
        order by r.embedding <=> p_embedding
        limit p_match_count;
    elsif p_table = 'visible_offers' then
        return query
        select o.id, 1 - (o.embedding <=> p_embedding) as similarity
        from public.offers o
        where o.deleted_at is null
          and o.status = p_status
          and o.embedding is not null
        order by o.embedding <=> p_embedding
        limit p_match_count;
    end if;
end;
$$;