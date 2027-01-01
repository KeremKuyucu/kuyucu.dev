-- ============================================================================
-- Yönetim Paneli Özeti — RPC (Idempotent)
-- Menüdeki rozetleri ve Genel Bakış ekranını tek sorguda doldurur.
-- Yalnızca sunucu (service_role) çağırabilir: /api/admin/overview
-- ============================================================================

create or replace function public.admin_overview()
returns jsonb
language sql
stable
security invoker
set search_path = ''
as $$
    select jsonb_build_object(
        'error_log_count', (select count(*) from public.app_error_logs),
        'messages', jsonb_build_object(
            'count', (select count(*) from public.contact_messages),
            'recent', (
                select coalesce(jsonb_agg(to_jsonb(m) order by m."timestamp" desc), '[]'::jsonb)
                from (
                    select id, name, email, subject, left(message, 300) as message, "timestamp"
                    from public.contact_messages
                    order by "timestamp" desc
                    limit 3
                ) m
            )
        ),
        'monitors', (
            select jsonb_build_object(
                'total', count(*),
                'active', count(*) filter (where enabled)
            )
            from public.monitor_projects
        ),
        'links', jsonb_build_object(
            'count', (select count(*) from public.short_links),
            'clicks', (select coalesce(sum(clicks), 0) from public.short_links),
            'top', (
                select coalesce(jsonb_agg(to_jsonb(l) order by l.clicks desc), '[]'::jsonb)
                from (
                    select id, slug, title, target_url, coalesce(clicks, 0) as clicks
                    from public.short_links
                    order by coalesce(clicks, 0) desc, created_at desc
                    limit 5
                ) l
            )
        ),
        'notes', jsonb_build_object(
            'count', (select count(*) from public.notes),
            'recent', (
                select coalesce(jsonb_agg(jsonb_build_object('id', n.id, 'content', n.content) order by n.updated_at desc), '[]'::jsonb)
                from (
                    select id, left(content, 300) as content, updated_at
                    from public.notes
                    order by updated_at desc
                    limit 3
                ) n
            )
        )
    );
$$;

revoke execute on function public.admin_overview() from public, anon, authenticated;
grant execute on function public.admin_overview() to service_role;
