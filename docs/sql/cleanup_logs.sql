-- ============================================================================
-- Günlük Temizliği — Supabase Cron (Idempotent)
-- 90 günden eski telemetri ve hata günlüklerini her gece kalıcı olarak siler.
-- Gizlilik politikası bu süreyi taahhüt eder; süre değişirse
-- app/data/auth-content.ts dosyasını da güncelleyin.
--
-- Saat UTC'dir: 00:30 UTC = 03:30 Türkiye.
-- Son çalışmalar: select * from cron.job_run_details order by start_time desc;
-- Kaldırmak için: select cron.unschedule('cleanup-logs');
-- ============================================================================

create extension if not exists pg_cron;

-- Aynı adla yeniden çalıştırmak mevcut görevi günceller, ikinci bir görev açmaz.
select cron.schedule('cleanup-logs', '30 0 * * *', $$
    delete from public.app_logs where created_at < now() - interval '90 days';
    delete from public.app_error_logs where created_at < now() - interval '90 days';
$$);
