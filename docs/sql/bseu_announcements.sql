-- ============================================================================
-- BŞEÜ Duyuru Takipçisi — Supabase Şeması (Idempotent)
-- Tüm erişim sunucu tarafında createAdminClient() (SUPABASE_SECRET_KEY) ile
-- yapılır. RLS açık bırakılır ve public policy tanımlanmaz.
-- ============================================================================

create table if not exists public.bseu_announcement_settings (
    id text primary key default 'default',
    discord_enabled boolean not null default true,
    discord_role_id text not null default '1582670221867614300',
    email_enabled boolean not null default true,
    email_recipients jsonb not null default '[]'::jsonb,
    last_checked_at timestamptz,
    last_status text check (last_status in ('ok', 'partial', 'error')),
    last_error text,
    updated_at timestamptz not null default now()
);

insert into public.bseu_announcement_settings (id)
values ('default')
on conflict (id) do nothing;

create table if not exists public.bseu_announcement_sources (
    id text primary key,
    name text not null,
    url text not null,
    color text not null default '#2563EB',
    enabled boolean not null default true,
    discord_enabled boolean not null default true,
    email_enabled boolean not null default true,
    known_ids text[] not null default '{}',
    latest_items jsonb not null default '[]'::jsonb,
    last_checked_at timestamptz,
    last_status text check (last_status in ('ok', 'error')),
    last_error text,
    sort_order integer not null default 0,
    created_at timestamptz not null default now(),
    updated_at timestamptz not null default now()
);

insert into public.bseu_announcement_sources (id, name, url, color, sort_order)
values
    ('ana_sayfa', 'BŞEÜ Rektörlük / Ana Sayfa', 'https://www.bilecik.edu.tr/', '#1E3A8A', 1),
    ('muhendislik', 'Mühendislik Fakültesi', 'https://bilecik.edu.tr/muhendislik/', '#D97706', 2),
    ('elektrikelektronik', 'Elektrik-Elektronik Mühendisliği', 'https://www.bilecik.edu.tr/elektrikelektronik/', '#10B981', 3)
on conflict (id) do nothing;

create table if not exists public.bseu_announcements_log (
    id uuid primary key default gen_random_uuid(),
    source_id text not null references public.bseu_announcement_sources(id) on delete cascade,
    announcement_id text not null,
    title text not null,
    date_label text not null default '',
    url text not null,
    notified_discord boolean not null default false,
    notified_emails text[] not null default '{}',
    detected_at timestamptz not null default now(),
    unique (source_id, announcement_id)
);

create index if not exists idx_bseu_announcements_log_detected_at
    on public.bseu_announcements_log (detected_at desc);

alter table public.bseu_announcement_settings enable row level security;
alter table public.bseu_announcement_sources enable row level security;
alter table public.bseu_announcements_log enable row level security;
