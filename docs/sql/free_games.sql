-- ============================================================================
-- Ücretsiz Oyun Takipçisi — Supabase Şeması (Idempotent)
-- E-postayla bildirilen oyunları tutar; aynı oyun ikinci kez gönderilmez.
-- Tüm erişim sunucu tarafında createAdminClient() (SUPABASE_SECRET_KEY) ile
-- yapılır. RLS açık bırakılır ve public policy tanımlanmaz.
-- ============================================================================

create table if not exists public.free_games_notified (
    id text primary key,
    source text not null check (source in ('epic', 'steam', 'alert')),
    title text not null,
    url text not null,
    notified_at timestamptz not null default now()
);

alter table public.free_games_notified enable row level security;
