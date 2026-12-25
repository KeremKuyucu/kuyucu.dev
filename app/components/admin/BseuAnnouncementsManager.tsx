"use client";

import React, { useState, useEffect, useCallback, useMemo } from "react";
import { toast } from "sonner";
import {
    AlertTriangle,
    Bell,
    Check,
    CheckCircle2,
    Clock,
    Copy,
    ExternalLink,
    Globe,
    Mail,
    Megaphone,
    Pencil,
    Play,
    Plus,
    RefreshCw,
    Search,
    Send,
    Terminal,
    Trash2,
    UserPlus,
    X,
    XCircle,
} from "lucide-react";
import { getAuthHeaders } from "@/lib/auth-headers";
import { useConfirm } from "./ConfirmDialog";
import type {
    BseuAnnouncementLogRow,
    BseuEmailRecipient,
    BseuEnvStatus,
    BseuSettingsRow,
    BseuSourceRow,
} from "@/lib/bseu-announcements/types";

interface BseuAnnouncementsManagerProps {
    authToken: string;
    onNavigate?: (moduleId: string) => void;
}

const DEFAULT_ENV_STATUS: BseuEnvStatus = {
    discordWebhookConfigured: false,
    resendConfigured: false,
    cronSecretConfigured: false,
};

const DEFAULT_SETTINGS: BseuSettingsRow = {
    id: "default",
    discord_enabled: true,
    discord_role_id: "",
    email_enabled: true,
    email_recipients: [],
    last_checked_at: null,
    last_status: null,
    last_error: null,
    updated_at: "",
};

const COLOR_PRESETS = ["#1E3A8A", "#D97706", "#10B981", "#2563EB", "#7C3AED", "#DC2626"];
const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

function formatIstanbulDate(iso: string | null | undefined): string {
    if (!iso) return "Henüz yok";
    const d = new Date(iso);
    if (Number.isNaN(d.getTime())) return "Geçersiz tarih";
    return d.toLocaleString("tr-TR", {
        timeZone: "Europe/Istanbul",
        day: "2-digit",
        month: "2-digit",
        year: "numeric",
        hour: "2-digit",
        minute: "2-digit",
    });
}

function resolveSourceLastCheckedAt(
    source: BseuSourceRow,
    settings: BseuSettingsRow,
): string | null {
    if (
        source.enabled &&
        source.last_status === "ok" &&
        source.last_checked_at &&
        settings.last_checked_at
    ) {
        const settingsTime = Date.parse(settings.last_checked_at);
        const sourceCheckedTime = Date.parse(source.last_checked_at);
        const sourceUpdatedTime = Date.parse(source.updated_at);
        if (
            !Number.isNaN(settingsTime) &&
            !Number.isNaN(sourceCheckedTime) &&
            settingsTime > sourceCheckedTime &&
            (Number.isNaN(sourceUpdatedTime) || settingsTime >= sourceUpdatedTime)
        ) {
            return settings.last_checked_at;
        }
    }
    return source.last_checked_at;
}

function generateLocalId(): string {
    if (typeof crypto !== "undefined" && typeof crypto.randomUUID === "function") {
        return crypto.randomUUID();
    }
    return `rec-${Date.now()}-${Math.random().toString(36).slice(2, 8)}`;
}

export default function BseuAnnouncementsManager({
    authToken,
}: BseuAnnouncementsManagerProps) {
    const confirm = useConfirm();

    const [isLoading, setIsLoading] = useState(true);
    const [isRefreshing, setIsRefreshing] = useState(false);
    const [schemaReady, setSchemaReady] = useState(true);
    const [schemaError, setSchemaError] = useState<string | null>(null);
    const [envStatus, setEnvStatus] = useState<BseuEnvStatus>(DEFAULT_ENV_STATUS);

    const [settings, setSettings] = useState<BseuSettingsRow>(DEFAULT_SETTINGS);
    const [roleIdInput, setRoleIdInput] = useState("");
    const [sources, setSources] = useState<BseuSourceRow[]>([]);
    const [logs, setLogs] = useState<BseuAnnouncementLogRow[]>([]);

    // Action states
    const [isRunningCheck, setIsRunningCheck] = useState(false);
    const [isTestingDiscord, setIsTestingDiscord] = useState(false);
    const [isSavingSettings, setIsSavingSettings] = useState(false);
    const [testingEmailId, setTestingEmailId] = useState<string | null>(null);
    const [showCronInfo, setShowCronInfo] = useState(false);
    const [copiedKey, setCopiedKey] = useState<string | null>(null);

    // Add recipient form
    const [newRecName, setNewRecName] = useState("");
    const [newRecEmail, setNewRecEmail] = useState("");
    const [newRecSourceIds, setNewRecSourceIds] = useState<string[]>([]);

    // Source modal
    const [isSourceModalOpen, setIsSourceModalOpen] = useState(false);
    const [editingSource, setEditingSource] = useState<BseuSourceRow | null>(null);
    const [sourceForm, setSourceForm] = useState({
        id: "",
        name: "",
        url: "",
        color: "#2563EB",
        enabled: true,
        discord_enabled: true,
        email_enabled: true,
    });
    const [isSavingSource, setIsSavingSource] = useState(false);

    // Logs filtering & resend modal
    const [logSearch, setLogSearch] = useState("");
    const [logSourceFilter, setLogSourceFilter] = useState("all");
    const [resendLog, setResendLog] = useState<BseuAnnouncementLogRow | null>(null);
    const [resendDiscord, setResendDiscord] = useState(true);
    const [resendEmails, setResendEmails] = useState<string[]>([]);
    const [isResending, setIsResending] = useState(false);

    const fetchData = useCallback(
        async (silent = false) => {
            if (!silent) setIsLoading(true);
            setIsRefreshing(true);
            try {
                const res = await fetch("/api/admin/bseu-announcements", {
                    headers: getAuthHeaders(authToken),
                });
                const data = await res.json();
                if (!res.ok) {
                    toast.error(data.error || "BŞEÜ duyuru verileri yüklenemedi.");
                    return;
                }
                setSchemaReady(Boolean(data.schemaReady));
                setSchemaError(data.schemaError || null);
                setEnvStatus(data.envStatus || DEFAULT_ENV_STATUS);
                const nextSettings: BseuSettingsRow = data.settings || DEFAULT_SETTINGS;
                setSettings(nextSettings);
                setRoleIdInput(nextSettings.discord_role_id || "");
                setSources(Array.isArray(data.sources) ? data.sources : []);
                setLogs(Array.isArray(data.logs) ? data.logs : []);
            } catch {
                toast.error("Bağlantı hatası: veriler getirilemedi.");
            } finally {
                setIsLoading(false);
                setIsRefreshing(false);
            }
        },
        [authToken],
    );

    useEffect(() => {
        fetchData();
    }, [fetchData]);

    const handleCopy = (text: string, key: string) => {
        navigator.clipboard.writeText(text);
        setCopiedKey(key);
        toast.success("Panoya kopyalandı.");
        setTimeout(() => setCopiedKey(null), 2000);
    };

    const persistSettings = useCallback(
        async (patch: Partial<BseuSettingsRow>, successMessage?: string) => {
            setIsSavingSettings(true);
            try {
                const res = await fetch("/api/admin/bseu-announcements", {
                    method: "PUT",
                    headers: getAuthHeaders(authToken, { "Content-Type": "application/json" }),
                    body: JSON.stringify({
                        target: "settings",
                        ...patch,
                    }),
                });
                const data = await res.json();
                if (!res.ok || !data.success) {
                    toast.error(data.error || "Ayarlar kaydedilemedi.");
                    return false;
                }
                const updated: BseuSettingsRow = data.settings;
                setSettings(updated);
                setRoleIdInput(updated.discord_role_id || "");
                if (successMessage) toast.success(successMessage);
                return true;
            } catch {
                toast.error("Ayarlar kaydedilirken bağlantı hatası oluştu.");
                return false;
            } finally {
                setIsSavingSettings(false);
            }
        },
        [authToken],
    );

    const handleRunCheck = async () => {
        setIsRunningCheck(true);
        try {
            const res = await fetch("/api/admin/bseu-announcements", {
                method: "POST",
                headers: getAuthHeaders(authToken, { "Content-Type": "application/json" }),
                body: JSON.stringify({ action: "run", notify: true, dryRun: false }),
            });
            const data = await res.json();
            if (!res.ok && res.status !== 207) {
                toast.error(data.error || "Kontrol çalıştırılamadı.");
                return;
            }

            if (Array.isArray(data.errors) && data.errors.length > 0) {
                toast.warning(
                    `Kontrol kısmi hatalarla tamamlandı (${data.new_announcements_count ?? 0} yeni, ${data.errors.length} hata).`,
                );
            } else if ((data.new_announcements_count ?? 0) > 0) {
                toast.success(
                    `${data.new_announcements_count} yeni duyuru bulundu (${data.discord_sent_count ?? 0} Discord, ${data.email_sent_count ?? 0} e-posta).`,
                );
            } else {
                toast.success("Kontrol tamamlandı: yeni duyuru yok.");
            }
            fetchData(true);
        } catch {
            toast.error("Bağlantı hatası: kontrol tamamlanamadı.");
        } finally {
            setIsRunningCheck(false);
        }
    };

    const handleTestDiscord = async () => {
        setIsTestingDiscord(true);
        try {
            const res = await fetch("/api/admin/bseu-announcements", {
                method: "POST",
                headers: getAuthHeaders(authToken, { "Content-Type": "application/json" }),
                body: JSON.stringify({ action: "test_discord" }),
            });
            const data = await res.json();
            if (!res.ok || !data.success) {
                toast.error(data.error || "Discord test mesajı gönderilemedi.");
                return;
            }
            toast.success("Discord test bildirimi gönderildi.");
        } catch {
            toast.error("Discord test isteği başarısız oldu.");
        } finally {
            setIsTestingDiscord(false);
        }
    };

    const handleAddRecipient = async (e: React.FormEvent) => {
        e.preventDefault();
        const email = newRecEmail.trim().toLowerCase();
        const name = newRecName.trim();
        if (!EMAIL_REGEX.test(email)) {
            toast.error("Geçerli bir e-posta adresi girin.");
            return;
        }
        if (settings.email_recipients.some((r) => r.email.toLowerCase() === email)) {
            toast.error("Bu e-posta adresi zaten listede.");
            return;
        }

        const nextRecipient: BseuEmailRecipient = {
            id: generateLocalId(),
            email,
            name,
            enabled: true,
            source_ids: newRecSourceIds,
        };
        const nextList = [...settings.email_recipients, nextRecipient];
        const ok = await persistSettings(
            { email_recipients: nextList },
            `${email} alıcı listesine eklendi.`,
        );
        if (ok) {
            setNewRecName("");
            setNewRecEmail("");
            setNewRecSourceIds([]);
        }
    };

    const handleToggleRecipient = async (recipient: BseuEmailRecipient) => {
        const nextList = settings.email_recipients.map((r) =>
            r.id === recipient.id ? { ...r, enabled: !r.enabled } : r,
        );
        await persistSettings(
            { email_recipients: nextList },
            `${recipient.email} ${!recipient.enabled ? "aktif" : "pasif"} yapıldı.`,
        );
    };

    const handleToggleRecipientSource = async (
        recipient: BseuEmailRecipient,
        sourceId: string | "all",
    ) => {
        let nextSourceIds: string[];
        if (sourceId === "all") {
            nextSourceIds = [];
        } else if (recipient.source_ids.length === 0) {
            nextSourceIds = [sourceId];
        } else if (recipient.source_ids.includes(sourceId)) {
            nextSourceIds = recipient.source_ids.filter((s) => s !== sourceId);
        } else {
            nextSourceIds = [...recipient.source_ids, sourceId];
        }

        const nextList = settings.email_recipients.map((r) =>
            r.id === recipient.id ? { ...r, source_ids: nextSourceIds } : r,
        );
        await persistSettings({ email_recipients: nextList });
    };

    const handleRemoveRecipient = async (recipient: BseuEmailRecipient) => {
        const ok = await confirm({
            title: "Alıcıyı Sil",
            message: `${recipient.email} adresini dinamik mail listesinden kaldırmak istediğinize emin misiniz?`,
            confirmLabel: "Sil",
            destructive: true,
        });
        if (!ok) return;

        const nextList = settings.email_recipients.filter((r) => r.id !== recipient.id);
        await persistSettings({ email_recipients: nextList }, `${recipient.email} kaldırıldı.`);
    };

    const handleTestRecipientEmail = async (recipient: BseuEmailRecipient) => {
        setTestingEmailId(recipient.id);
        try {
            const res = await fetch("/api/admin/bseu-announcements", {
                method: "POST",
                headers: getAuthHeaders(authToken, { "Content-Type": "application/json" }),
                body: JSON.stringify({
                    action: "test_email",
                    email: recipient.email,
                    name: recipient.name,
                }),
            });
            const data = await res.json();
            if (!res.ok || !data.success) {
                toast.error(data.error || "Test e-postası gönderilemedi.");
                return;
            }
            toast.success(`${recipient.email} adresine test e-postası gönderildi.`);
        } catch {
            toast.error("Test e-postası isteği başarısız oldu.");
        } finally {
            setTestingEmailId(null);
        }
    };

    const openSourceModal = (source?: BseuSourceRow) => {
        if (source) {
            setEditingSource(source);
            setSourceForm({
                id: source.id,
                name: source.name,
                url: source.url,
                color: source.color,
                enabled: source.enabled,
                discord_enabled: source.discord_enabled,
                email_enabled: source.email_enabled,
            });
        } else {
            setEditingSource(null);
            setSourceForm({
                id: "",
                name: "",
                url: "https://www.bilecik.edu.tr/",
                color: "#2563EB",
                enabled: true,
                discord_enabled: true,
                email_enabled: true,
            });
        }
        setIsSourceModalOpen(true);
    };

    const handleSaveSource = async (e: React.FormEvent) => {
        e.preventDefault();
        setIsSavingSource(true);
        try {
            const res = await fetch("/api/admin/bseu-announcements", {
                method: editingSource ? "PUT" : "POST",
                headers: getAuthHeaders(authToken, { "Content-Type": "application/json" }),
                body: JSON.stringify(
                    editingSource
                        ? { target: "source", ...sourceForm }
                        : { action: "add_source", ...sourceForm },
                ),
            });
            const data = await res.json();
            if (!res.ok || !data.success) {
                toast.error(data.error || "Kaynak kaydedilemedi.");
                return;
            }
            toast.success(
                editingSource ? "Kaynak güncellendi." : "Yeni BŞEÜ kaynağı eklendi.",
            );
            setIsSourceModalOpen(false);
            fetchData(true);
        } catch {
            toast.error("Bağlantı hatası: kaynak kaydedilemedi.");
        } finally {
            setIsSavingSource(false);
        }
    };

    const handleToggleSourceFlag = async (
        source: BseuSourceRow,
        field: "enabled" | "discord_enabled" | "email_enabled",
    ) => {
        const nextValue = !source[field];
        setSources((prev) =>
            prev.map((s) => (s.id === source.id ? { ...s, [field]: nextValue } : s)),
        );
        try {
            const res = await fetch("/api/admin/bseu-announcements", {
                method: "PUT",
                headers: getAuthHeaders(authToken, { "Content-Type": "application/json" }),
                body: JSON.stringify({
                    target: "source",
                    id: source.id,
                    [field]: nextValue,
                }),
            });
            const data = await res.json();
            if (!res.ok || !data.success) {
                throw new Error(data.error || "Güncelleme başarısız");
            }
        } catch (err) {
            setSources((prev) =>
                prev.map((s) => (s.id === source.id ? { ...s, [field]: source[field] } : s)),
            );
            toast.error(err instanceof Error ? err.message : "Kaynak güncellenemedi.");
        }
    };

    const handleDeleteSource = async (source: BseuSourceRow) => {
        const ok = await confirm({
            title: "Kaynağı Sil",
            message: `"${source.name}" kaynağını ve ilişkili duyuru geçmişini silmek istediğinize emin misiniz?`,
            confirmLabel: "Sil",
            destructive: true,
        });
        if (!ok) return;

        try {
            const res = await fetch("/api/admin/bseu-announcements", {
                method: "DELETE",
                headers: getAuthHeaders(authToken, { "Content-Type": "application/json" }),
                body: JSON.stringify({ target: "source", id: source.id }),
            });
            const data = await res.json();
            if (!res.ok || !data.success) {
                toast.error(data.error || "Kaynak silinemedi.");
                return;
            }
            toast.success(`"${source.name}" silindi.`);
            fetchData(true);
        } catch {
            toast.error("Silme sırasında bağlantı hatası oluştu.");
        }
    };

    const openResendModal = (log: BseuAnnouncementLogRow) => {
        setResendLog(log);
        setResendDiscord(settings.discord_enabled);
        setResendEmails(settings.email_recipients.filter((r) => r.enabled).map((r) => r.email));
    };

    const handleConfirmResend = async () => {
        if (!resendLog) return;
        if (!resendDiscord && resendEmails.length === 0) {
            toast.error("En az Discord veya bir e-posta alıcısı seçin.");
            return;
        }
        setIsResending(true);
        try {
            const res = await fetch("/api/admin/bseu-announcements", {
                method: "POST",
                headers: getAuthHeaders(authToken, { "Content-Type": "application/json" }),
                body: JSON.stringify({
                    action: "resend_log",
                    id: resendLog.id,
                    discord: resendDiscord,
                    emails: resendEmails,
                }),
            });
            const data = await res.json();
            if (!res.ok && res.status !== 207) {
                toast.error(data.error || "Tekrar gönderim başarısız.");
                return;
            }
            if (Array.isArray(data.errors) && data.errors.length > 0) {
                toast.warning(`Kısmi hata: ${data.errors.join(" | ")}`);
            } else {
                toast.success("Bildirim tekrar gönderildi.");
            }
            setResendLog(null);
            fetchData(true);
        } catch {
            toast.error("Gönderim sırasında bağlantı hatası oluştu.");
        } finally {
            setIsResending(false);
        }
    };

    const handleDeleteLog = async (log: BseuAnnouncementLogRow) => {
        try {
            const res = await fetch("/api/admin/bseu-announcements", {
                method: "DELETE",
                headers: getAuthHeaders(authToken, { "Content-Type": "application/json" }),
                body: JSON.stringify({ target: "log", id: log.id }),
            });
            const data = await res.json();
            if (!res.ok || !data.success) {
                toast.error(data.error || "Kayıt silinemedi.");
                return;
            }
            setLogs((prev) => prev.filter((item) => item.id !== log.id));
            toast.success("Kayıt silindi.");
        } catch {
            toast.error("Kayıt silinemedi.");
        }
    };

    const handleClearLogs = async () => {
        const ok = await confirm({
            title: "Tüm Geçmişi Temizle",
            message:
                "Tüm duyuru log kayıtları silinecek (kaynakların known_ids listesi korunur, tekrar bildirim gitmez). Devam edilsin mi?",
            confirmLabel: "Temizle",
            destructive: true,
        });
        if (!ok) return;

        try {
            const res = await fetch("/api/admin/bseu-announcements", {
                method: "DELETE",
                headers: getAuthHeaders(authToken, { "Content-Type": "application/json" }),
                body: JSON.stringify({ target: "log", clear_all: true }),
            });
            const data = await res.json();
            if (!res.ok || !data.success) {
                toast.error(data.error || "Geçmiş temizlenemedi.");
                return;
            }
            setLogs([]);
            toast.success("Duyuru geçmişi temizlendi.");
        } catch {
            toast.error("Geçmiş temizlenemedi.");
        }
    };

    const sourceMap = useMemo(() => {
        const map = new Map<string, BseuSourceRow>();
        for (const s of sources) map.set(s.id, s);
        return map;
    }, [sources]);

    const filteredLogs = useMemo(() => {
        const q = logSearch.trim().toLowerCase();
        return logs.filter((log) => {
            if (logSourceFilter !== "all" && log.source_id !== logSourceFilter) return false;
            if (!q) return true;
            return (
                log.title.toLowerCase().includes(q) ||
                log.announcement_id.toLowerCase().includes(q) ||
                log.date_label.toLowerCase().includes(q)
            );
        });
    }, [logs, logSearch, logSourceFilter]);

    const activeSourcesCount = sources.filter((s) => s.enabled).length;
    const activeRecipientsCount = settings.email_recipients.filter((r) => r.enabled).length;
    const cronEndpointUrl = "https://kuyucu.dev/api/cron/bseu-announcements";

    if (isLoading) {
        return (
            <div className="space-y-6 animate-pulse">
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
                    {[1, 2, 3, 4].map((i) => (
                        <div key={i} className="h-28 rounded-[24px] bg-md-surface-container" />
                    ))}
                </div>
                <div className="h-64 rounded-[28px] bg-md-surface-container" />
                <div className="h-64 rounded-[28px] bg-md-surface-container" />
            </div>
        );
    }

    return (
        <div className="space-y-6">
            {/* Header */}
            <div className="flex flex-col lg:flex-row lg:items-center lg:justify-between gap-4">
                <div>
                    <h1 className="text-2xl sm:text-3xl font-bold tracking-tight text-md-on-surface flex items-center gap-2.5">
                        <span className="w-10 h-10 rounded-[14px] bg-md-primary-container text-md-on-primary-container inline-flex items-center justify-center">
                            <Megaphone className="w-5 h-5" />
                        </span>
                        <span>BŞEÜ Duyuru Takipçisi</span>
                    </h1>
                    <p className="mt-1 text-sm text-md-on-surface-variant">
                        Üniversite duyurularını takip et, Discord&apos;a standart bildirim gönder ve dinamik e-posta listesini yönet.
                    </p>
                </div>

                <div className="flex flex-wrap items-center gap-2">
                    <button
                        type="button"
                        onClick={() => fetchData(true)}
                        disabled={isRefreshing}
                        className="h-10 px-4 rounded-full bg-md-surface-container-high hover:bg-md-secondary-container text-md-on-surface hover:text-md-on-secondary-container text-sm font-medium inline-flex items-center gap-2 cursor-pointer transition-colors disabled:opacity-50"
                    >
                        <RefreshCw className={`w-4 h-4 ${isRefreshing ? "animate-spin" : ""}`} />
                        <span>Yenile</span>
                    </button>

                    <button
                        type="button"
                        onClick={() => setShowCronInfo((prev) => !prev)}
                        className="h-10 px-4 rounded-full bg-md-surface-container-high hover:bg-md-secondary-container text-md-on-surface hover:text-md-on-secondary-container text-sm font-medium inline-flex items-center gap-2 cursor-pointer transition-colors"
                    >
                        <Terminal className="w-4 h-4" />
                        <span>Cron Bilgisi</span>
                    </button>

                    <button
                        type="button"
                        onClick={handleTestDiscord}
                        disabled={isTestingDiscord || !schemaReady}
                        className="h-10 px-4 rounded-full bg-md-tertiary-container text-md-on-tertiary-container hover:opacity-90 text-sm font-semibold inline-flex items-center gap-2 cursor-pointer transition-opacity disabled:opacity-50"
                    >
                        <Bell className={`w-4 h-4 ${isTestingDiscord ? "animate-pulse" : ""}`} />
                        <span>{isTestingDiscord ? "Gönderiliyor..." : "Discord Testi"}</span>
                    </button>

                    <button
                        type="button"
                        onClick={handleRunCheck}
                        disabled={isRunningCheck || !schemaReady}
                        className="h-10 px-5 rounded-full bg-md-primary text-md-on-primary hover:opacity-90 text-sm font-bold inline-flex items-center gap-2 cursor-pointer transition-opacity disabled:opacity-50"
                    >
                        <Play className={`w-4 h-4 ${isRunningCheck ? "animate-pulse" : ""}`} />
                        <span>{isRunningCheck ? "Kontrol Ediliyor..." : "Şimdi Kontrol Et"}</span>
                    </button>
                </div>
            </div>

            {/* Setup / Env Warnings */}
            {!schemaReady && (
                <div className="p-5 rounded-[24px] bg-md-error-container text-md-on-error-container flex items-start gap-3">
                    <AlertTriangle className="w-5 h-5 shrink-0 mt-0.5" />
                    <div className="space-y-1 text-sm">
                        <p className="font-bold">Supabase Tabloları Eksik</p>
                        <p>{schemaError}</p>
                        <p className="font-mono text-xs opacity-90">
                            Dosya: docs/sql/bseu_announcements.sql
                        </p>
                    </div>
                </div>
            )}

            {(!envStatus.discordWebhookConfigured ||
                !envStatus.resendConfigured ||
                !envStatus.cronSecretConfigured) && (
                <div className="p-4 rounded-[20px] bg-amber-500/10 border border-amber-500/30 text-amber-900 dark:text-amber-200 flex flex-wrap items-center gap-x-6 gap-y-2 text-xs font-medium">
                    <span className="inline-flex items-center gap-1.5 font-bold">
                        <AlertTriangle className="w-4 h-4" />
                        Ortam Değişkeni Durumu:
                    </span>
                    {!envStatus.discordWebhookConfigured && (
                        <span>
                            • <code>BSEU_DISCORD_WEBHOOK_URL</code> tanımlı değil
                        </span>
                    )}
                    {!envStatus.resendConfigured && (
                        <span>
                            • <code>RESEND_API_KEY</code> tanımlı değil
                        </span>
                    )}
                    {!envStatus.cronSecretConfigured && (
                        <span>
                            • <code>CRON_SECRET</code> tanımlı değil
                        </span>
                    )}
                </div>
            )}

            {/* Toggleable Cron Helper Panel */}
            {showCronInfo && (
                <div className="p-5 rounded-[24px] bg-md-surface-container space-y-3 border border-md-outline-variant/40">
                    <div className="flex items-center justify-between gap-2">
                        <h2 className="text-sm font-bold text-md-on-surface flex items-center gap-2">
                            <Terminal className="w-4 h-4 text-md-primary" />
                            cron-job.org / Harici Cron Kurulumu
                        </h2>
                        <button
                            type="button"
                            onClick={() => setShowCronInfo(false)}
                            className="w-7 h-7 rounded-full hover:bg-md-surface-container-high flex items-center justify-center cursor-pointer"
                            aria-label="Kapat"
                        >
                            <X className="w-4 h-4" />
                        </button>
                    </div>

                    <div className="grid grid-cols-1 md:grid-cols-2 gap-3 text-xs">
                        <div className="p-3.5 rounded-[16px] bg-md-surface-container-high space-y-1.5">
                            <div className="text-md-on-surface-variant font-semibold uppercase tracking-wide">
                                Endpoint URL (GET veya POST)
                            </div>
                            <div className="flex items-center justify-between gap-2">
                                <code className="font-mono text-md-on-surface break-all">
                                    {cronEndpointUrl}
                                </code>
                                <button
                                    type="button"
                                    onClick={() => handleCopy(cronEndpointUrl, "cron-url")}
                                    className="p-1.5 rounded-lg hover:bg-md-surface-container-highest cursor-pointer shrink-0"
                                    title="Kopyala"
                                >
                                    {copiedKey === "cron-url" ? (
                                        <Check className="w-3.5 h-3.5 text-emerald-500" />
                                    ) : (
                                        <Copy className="w-3.5 h-3.5" />
                                    )}
                                </button>
                            </div>
                        </div>

                        <div className="p-3.5 rounded-[16px] bg-md-surface-container-high space-y-1.5">
                            <div className="text-md-on-surface-variant font-semibold uppercase tracking-wide">
                                HTTP Header
                            </div>
                            <div className="flex items-center justify-between gap-2">
                                <code className="font-mono text-md-on-surface break-all">
                                    Authorization: Bearer &lt;CRON_SECRET&gt;
                                </code>
                                <button
                                    type="button"
                                    onClick={() =>
                                        handleCopy("Authorization: Bearer <CRON_SECRET>", "cron-hdr")
                                    }
                                    className="p-1.5 rounded-lg hover:bg-md-surface-container-highest cursor-pointer shrink-0"
                                    title="Kopyala"
                                >
                                    {copiedKey === "cron-hdr" ? (
                                        <Check className="w-3.5 h-3.5 text-emerald-500" />
                                    ) : (
                                        <Copy className="w-3.5 h-3.5" />
                                    )}
                                </button>
                            </div>
                        </div>
                    </div>

                    <p className="text-xs text-md-on-surface-variant">
                        Öneri: <strong>cron-job.org</strong> üzerinde saatte bir veya 30 dakikada bir çalışacak şekilde ayarlayın. Yanıt kodu <code>200</code> (sorunsuz) veya <code>207</code> (kısmi hata) döner.
                    </p>
                </div>
            )}

            {/* KPI Cards */}
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
                <div className="p-5 rounded-[24px] bg-md-surface-container flex items-center justify-between">
                    <div>
                        <p className="text-xs font-semibold text-md-on-surface-variant uppercase tracking-wider">
                            Aktif Kaynaklar
                        </p>
                        <p className="mt-1 text-2xl font-extrabold text-md-on-surface">
                            {activeSourcesCount}{" "}
                            <span className="text-sm font-medium text-md-on-surface-variant">
                                / {sources.length}
                            </span>
                        </p>
                    </div>
                    <div className="w-11 h-11 rounded-[16px] bg-md-primary-container text-md-on-primary-container flex items-center justify-center">
                        <Globe className="w-5 h-5" />
                    </div>
                </div>

                <div className="p-5 rounded-[24px] bg-md-surface-container flex items-center justify-between">
                    <div>
                        <p className="text-xs font-semibold text-md-on-surface-variant uppercase tracking-wider">
                            Discord Durumu
                        </p>
                        <p className="mt-1 text-sm font-bold flex items-center gap-1.5">
                            {settings.discord_enabled && envStatus.discordWebhookConfigured ? (
                                <span className="text-emerald-600 dark:text-emerald-400 inline-flex items-center gap-1.5">
                                    <CheckCircle2 className="w-4 h-4" /> Aktif & Hazır
                                </span>
                            ) : !envStatus.discordWebhookConfigured ? (
                                <span className="text-amber-600 dark:text-amber-400 inline-flex items-center gap-1.5">
                                    <AlertTriangle className="w-4 h-4" /> Webhook Eksik
                                </span>
                            ) : (
                                <span className="text-md-on-surface-variant inline-flex items-center gap-1.5">
                                    <XCircle className="w-4 h-4" /> Devre Dışı
                                </span>
                            )}
                        </p>
                    </div>
                    <div className="w-11 h-11 rounded-[16px] bg-md-tertiary-container text-md-on-tertiary-container flex items-center justify-center">
                        <Bell className="w-5 h-5" />
                    </div>
                </div>

                <div className="p-5 rounded-[24px] bg-md-surface-container flex items-center justify-between">
                    <div>
                        <p className="text-xs font-semibold text-md-on-surface-variant uppercase tracking-wider">
                            Dinamik Mail Alıcıları
                        </p>
                        <p className="mt-1 text-2xl font-extrabold text-md-on-surface">
                            {activeRecipientsCount}{" "}
                            <span className="text-sm font-medium text-md-on-surface-variant">
                                / {settings.email_recipients.length}
                            </span>
                        </p>
                    </div>
                    <div className="w-11 h-11 rounded-[16px] bg-md-secondary-container text-md-on-secondary-container flex items-center justify-center">
                        <Mail className="w-5 h-5" />
                    </div>
                </div>

                <div className="p-5 rounded-[24px] bg-md-surface-container flex items-center justify-between">
                    <div className="min-w-0">
                        <p className="text-xs font-semibold text-md-on-surface-variant uppercase tracking-wider">
                            Son Kontrol
                        </p>
                        <p className="mt-1 text-sm font-bold text-md-on-surface truncate">
                            {formatIstanbulDate(settings.last_checked_at)}
                        </p>
                        {settings.last_status && (
                            <span
                                className={`mt-1 inline-flex items-center gap-1 text-[11px] font-bold ${
                                    settings.last_status === "ok"
                                        ? "text-emerald-600 dark:text-emerald-400"
                                        : settings.last_status === "partial"
                                          ? "text-amber-600 dark:text-amber-400"
                                          : "text-md-error"
                                }`}
                            >
                                {settings.last_status === "ok"
                                    ? "Sorunsuz"
                                    : settings.last_status === "partial"
                                      ? "Kısmi hata"
                                      : "Hata"}
                            </span>
                        )}
                    </div>
                    <div className="w-11 h-11 rounded-[16px] bg-md-surface-container-high text-md-on-surface flex items-center justify-center shrink-0">
                        <Clock className="w-5 h-5" />
                    </div>
                </div>
            </div>

            {settings.last_error && (
                <div className="p-3.5 rounded-[16px] bg-md-error-container/70 text-md-on-error-container text-xs font-mono break-all">
                    <strong>Son hata:</strong> {settings.last_error}
                </div>
            )}

            {/* Global Settings + Dynamic Email List */}
            <div className="grid grid-cols-1 xl:grid-cols-12 gap-6">
                {/* Discord & Global Notification Settings */}
                <section className="xl:col-span-4 p-6 rounded-[28px] bg-md-surface-container space-y-5">
                    <div>
                        <h2 className="text-lg font-bold text-md-on-surface flex items-center gap-2">
                            <Bell className="w-5 h-5 text-md-primary" />
                            Genel Bildirim Ayarları
                        </h2>
                        <p className="text-xs text-md-on-surface-variant mt-0.5">
                            Discord standart kanal olarak çalışır; e-posta gönderimi dinamik listeyi kullanır.
                        </p>
                    </div>

                    <div className="space-y-4">
                        <label className="flex items-center justify-between gap-3 p-3.5 rounded-[18px] bg-md-surface-container-high cursor-pointer">
                            <div>
                                <div className="text-sm font-semibold text-md-on-surface">
                                    Discord Bildirimleri
                                </div>
                                <div className="text-xs text-md-on-surface-variant">
                                    Yeni duyuruları kanala Embed olarak gönder
                                </div>
                            </div>
                            <input
                                type="checkbox"
                                checked={settings.discord_enabled}
                                disabled={!schemaReady || isSavingSettings}
                                onChange={(e) =>
                                    persistSettings({ discord_enabled: e.target.checked })
                                }
                                className="w-5 h-5 accent-md-primary cursor-pointer"
                            />
                        </label>

                        <div className="space-y-1.5">
                            <label className="text-xs font-semibold text-md-on-surface-variant">
                                Discord Rol ID (isteğe bağlı etiket)
                            </label>
                            <div className="flex gap-2">
                                <input
                                    type="text"
                                    value={roleIdInput}
                                    onChange={(e) => setRoleIdInput(e.target.value)}
                                    placeholder="Örn: 1582670221867614300"
                                    disabled={!schemaReady}
                                    className="flex-1 h-10 px-3.5 rounded-[14px] bg-md-surface-container-high text-sm text-md-on-surface font-mono focus:outline-none focus:ring-2 focus:ring-md-primary"
                                />
                                <button
                                    type="button"
                                    disabled={!schemaReady || isSavingSettings}
                                    onClick={() =>
                                        persistSettings(
                                            { discord_role_id: roleIdInput.trim() },
                                            "Discord ayarları kaydedildi.",
                                        )
                                    }
                                    className="h-10 px-4 rounded-full bg-md-primary text-md-on-primary text-xs font-bold cursor-pointer hover:opacity-90 disabled:opacity-50"
                                >
                                    Kaydet
                                </button>
                            </div>
                            <p className="text-[11px] text-md-on-surface-variant">
                                Boş bırakılırsa rol etiketi atılmaz.
                            </p>
                        </div>

                        <label className="flex items-center justify-between gap-3 p-3.5 rounded-[18px] bg-md-surface-container-high cursor-pointer">
                            <div>
                                <div className="text-sm font-semibold text-md-on-surface">
                                    E-Posta Bildirimleri (Genel)
                                </div>
                                <div className="text-xs text-md-on-surface-variant">
                                    Kapalıysa listedeki kimseye mail gönderilmez
                                </div>
                            </div>
                            <input
                                type="checkbox"
                                checked={settings.email_enabled}
                                disabled={!schemaReady || isSavingSettings}
                                onChange={(e) =>
                                    persistSettings({ email_enabled: e.target.checked })
                                }
                                className="w-5 h-5 accent-md-primary cursor-pointer"
                            />
                        </label>
                    </div>
                </section>

                {/* Dynamic Email Recipients List */}
                <section className="xl:col-span-8 p-6 rounded-[28px] bg-md-surface-container space-y-5">
                    <div>
                        <h2 className="text-lg font-bold text-md-on-surface flex items-center gap-2">
                            <Mail className="w-5 h-5 text-md-primary" />
                            Dinamik E-Posta Listesi
                        </h2>
                        <p className="text-xs text-md-on-surface-variant mt-0.5">
                            Her alıcı için hangi kaynaklardan mail alacağını seçebilir veya anında açıp kapatabilirsin.
                        </p>
                    </div>

                    {/* Add Recipient Form */}
                    <form
                        onSubmit={handleAddRecipient}
                        className="p-4 rounded-[20px] bg-md-surface-container-high space-y-3"
                    >
                        <div className="grid grid-cols-1 sm:grid-cols-12 gap-2.5">
                            <input
                                type="text"
                                value={newRecName}
                                onChange={(e) => setNewRecName(e.target.value)}
                                placeholder="İsim / Etiket (örn: Kerem)"
                                disabled={!schemaReady}
                                className="sm:col-span-4 h-10 px-3.5 rounded-[14px] bg-md-surface-container text-sm text-md-on-surface focus:outline-none focus:ring-2 focus:ring-md-primary"
                            />
                            <input
                                type="email"
                                value={newRecEmail}
                                onChange={(e) => setNewRecEmail(e.target.value)}
                                placeholder="ornek@kuyucu.dev"
                                required
                                disabled={!schemaReady}
                                className="sm:col-span-5 h-10 px-3.5 rounded-[14px] bg-md-surface-container text-sm text-md-on-surface focus:outline-none focus:ring-2 focus:ring-md-primary"
                            />
                            <button
                                type="submit"
                                disabled={!schemaReady || isSavingSettings}
                                className="sm:col-span-3 h-10 px-4 rounded-full bg-md-primary text-md-on-primary text-sm font-bold inline-flex items-center justify-center gap-1.5 cursor-pointer hover:opacity-90 disabled:opacity-50"
                            >
                                <UserPlus className="w-4 h-4" />
                                <span>Ekle</span>
                            </button>
                        </div>

                        {sources.length > 0 && (
                            <div className="flex flex-wrap items-center gap-1.5 text-xs">
                                <span className="text-md-on-surface-variant font-medium mr-1">
                                    Kapsam:
                                </span>
                                <button
                                    type="button"
                                    onClick={() => setNewRecSourceIds([])}
                                    className={`px-2.5 py-1 rounded-full font-semibold cursor-pointer transition-colors ${
                                        newRecSourceIds.length === 0
                                            ? "bg-md-secondary-container text-md-on-secondary-container"
                                            : "bg-md-surface-container text-md-on-surface-variant hover:text-md-on-surface"
                                    }`}
                                >
                                    Tüm Kaynaklar
                                </button>
                                {sources.map((src) => {
                                    const active = newRecSourceIds.includes(src.id);
                                    return (
                                        <button
                                            key={src.id}
                                            type="button"
                                            onClick={() =>
                                                setNewRecSourceIds((prev) =>
                                                    prev.includes(src.id)
                                                        ? prev.filter((id) => id !== src.id)
                                                        : [...prev, src.id],
                                                )
                                            }
                                            className={`px-2.5 py-1 rounded-full font-semibold inline-flex items-center gap-1.5 cursor-pointer transition-colors ${
                                                active
                                                    ? "bg-md-secondary-container text-md-on-secondary-container"
                                                    : "bg-md-surface-container text-md-on-surface-variant hover:text-md-on-surface"
                                            }`}
                                        >
                                            <span
                                                className="w-2 h-2 rounded-full shrink-0"
                                                style={{ backgroundColor: src.color }}
                                            />
                                            <span>{src.name}</span>
                                        </button>
                                    );
                                })}
                            </div>
                        )}
                    </form>

                    {/* Recipients List */}
                    {settings.email_recipients.length === 0 ? (
                        <div className="p-8 rounded-[20px] bg-md-surface-container-low text-center text-sm text-md-on-surface-variant">
                            Henüz dinamik e-posta alıcısı eklenmedi. Yukarıdaki formdan istediğin adresleri ekleyebilirsin.
                        </div>
                    ) : (
                        <div className="space-y-2.5">
                            {settings.email_recipients.map((rec) => {
                                const allSelected = rec.source_ids.length === 0;
                                return (
                                    <div
                                        key={rec.id}
                                        className="p-4 rounded-[20px] bg-md-surface-container-high flex flex-col gap-3"
                                    >
                                        <div className="flex flex-wrap items-center justify-between gap-2">
                                            <div className="flex items-center gap-3 min-w-0">
                                                <input
                                                    type="checkbox"
                                                    checked={rec.enabled}
                                                    disabled={isSavingSettings}
                                                    onChange={() => handleToggleRecipient(rec)}
                                                    className="w-4 h-4 accent-md-primary cursor-pointer shrink-0"
                                                />
                                                <div className="min-w-0">
                                                    <div className="flex items-center gap-2">
                                                        <span
                                                            className={`text-sm font-bold truncate ${
                                                                rec.enabled
                                                                    ? "text-md-on-surface"
                                                                    : "text-md-on-surface-variant line-through"
                                                            }`}
                                                        >
                                                            {rec.name || rec.email}
                                                        </span>
                                                        {!rec.enabled && (
                                                            <span className="px-2 py-0.5 rounded-full text-[10px] font-bold bg-md-surface-container text-md-on-surface-variant">
                                                                Pasif
                                                            </span>
                                                        )}
                                                    </div>
                                                    {rec.name && (
                                                        <div className="text-xs text-md-on-surface-variant font-mono truncate">
                                                            {rec.email}
                                                        </div>
                                                    )}
                                                </div>
                                            </div>

                                            <div className="flex items-center gap-1.5">
                                                <button
                                                    type="button"
                                                    onClick={() => handleTestRecipientEmail(rec)}
                                                    disabled={
                                                        testingEmailId === rec.id ||
                                                        !envStatus.resendConfigured
                                                    }
                                                    className="h-8 px-3 rounded-full bg-md-surface-container hover:bg-md-secondary-container text-md-on-surface text-xs font-semibold inline-flex items-center gap-1.5 cursor-pointer disabled:opacity-50"
                                                >
                                                    <Send className="w-3.5 h-3.5" />
                                                    <span>
                                                        {testingEmailId === rec.id
                                                            ? "Gönderiliyor..."
                                                            : "Test Maili"}
                                                    </span>
                                                </button>
                                                <button
                                                    type="button"
                                                    onClick={() => handleRemoveRecipient(rec)}
                                                    className="w-8 h-8 rounded-full text-md-error hover:bg-md-error-container/60 inline-flex items-center justify-center cursor-pointer"
                                                    title="Sil"
                                                >
                                                    <Trash2 className="w-4 h-4" />
                                                </button>
                                            </div>
                                        </div>

                                        {sources.length > 0 && (
                                            <div className="flex flex-wrap items-center gap-1.5 pl-7 text-[11px]">
                                                <button
                                                    type="button"
                                                    onClick={() =>
                                                        handleToggleRecipientSource(rec, "all")
                                                    }
                                                    className={`px-2.5 py-0.5 rounded-full font-semibold cursor-pointer ${
                                                        allSelected
                                                            ? "bg-md-primary text-md-on-primary"
                                                            : "bg-md-surface-container text-md-on-surface-variant hover:text-md-on-surface"
                                                    }`}
                                                >
                                                    Tümü
                                                </button>
                                                {sources.map((src) => {
                                                    const active =
                                                        !allSelected &&
                                                        rec.source_ids.includes(src.id);
                                                    return (
                                                        <button
                                                            key={src.id}
                                                            type="button"
                                                            onClick={() =>
                                                                handleToggleRecipientSource(
                                                                    rec,
                                                                    src.id,
                                                                )
                                                            }
                                                            className={`px-2.5 py-0.5 rounded-full font-semibold inline-flex items-center gap-1 cursor-pointer ${
                                                                active
                                                                    ? "bg-md-secondary-container text-md-on-secondary-container"
                                                                    : "bg-md-surface-container text-md-on-surface-variant hover:text-md-on-surface"
                                                            }`}
                                                        >
                                                            <span
                                                                className="w-1.5 h-1.5 rounded-full"
                                                                style={{
                                                                    backgroundColor: src.color,
                                                                }}
                                                            />
                                                            <span>{src.name}</span>
                                                        </button>
                                                    );
                                                })}
                                            </div>
                                        )}
                                    </div>
                                );
                            })}
                        </div>
                    )}
                </section>
            </div>

            {/* Sources Section */}
            <section className="p-6 rounded-[28px] bg-md-surface-container space-y-5">
                <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
                    <div>
                        <h2 className="text-lg font-bold text-md-on-surface flex items-center gap-2">
                            <Globe className="w-5 h-5 text-md-primary" />
                            İzlenen BŞEÜ Kaynakları
                        </h2>
                        <p className="text-xs text-md-on-surface-variant mt-0.5">
                            Her kaynak için aktiflik, Discord ve e-posta gönderimini ayrı ayrı açıp kapatabilirsin.
                        </p>
                    </div>
                    <button
                        type="button"
                        onClick={() => openSourceModal()}
                        disabled={!schemaReady}
                        className="h-9 px-4 rounded-full bg-md-primary text-md-on-primary text-xs font-bold inline-flex items-center gap-1.5 cursor-pointer hover:opacity-90 disabled:opacity-50"
                    >
                        <Plus className="w-4 h-4" />
                        <span>Yeni Kaynak</span>
                    </button>
                </div>

                {sources.length === 0 ? (
                    <div className="p-8 rounded-[20px] bg-md-surface-container-low text-center text-sm text-md-on-surface-variant">
                        Kayıtlı kaynak bulunamadı.
                    </div>
                ) : (
                    <div className="grid grid-cols-1 lg:grid-cols-3 gap-4">
                        {sources.map((src) => {
                            const topItem = src.latest_items?.[0];
                            return (
                                <div
                                    key={src.id}
                                    className={`p-5 rounded-[22px] bg-md-surface-container-high flex flex-col justify-between gap-4 border ${
                                        src.enabled
                                            ? "border-transparent"
                                            : "border-md-outline-variant/40 opacity-70"
                                    }`}
                                >
                                    <div className="space-y-2.5">
                                        <div className="flex items-start justify-between gap-2">
                                            <div className="flex items-center gap-2 min-w-0">
                                                <span
                                                    className="w-3 h-3 rounded-full shrink-0"
                                                    style={{ backgroundColor: src.color }}
                                                />
                                                <h3 className="text-sm font-bold text-md-on-surface truncate">
                                                    {src.name}
                                                </h3>
                                            </div>
                                            <div className="flex items-center gap-1 shrink-0">
                                                <button
                                                    type="button"
                                                    onClick={() => openSourceModal(src)}
                                                    className="w-7 h-7 rounded-full hover:bg-md-surface-container-highest inline-flex items-center justify-center cursor-pointer"
                                                    title="Düzenle"
                                                >
                                                    <Pencil className="w-3.5 h-3.5" />
                                                </button>
                                                <button
                                                    type="button"
                                                    onClick={() => handleDeleteSource(src)}
                                                    className="w-7 h-7 rounded-full text-md-error hover:bg-md-error-container/60 inline-flex items-center justify-center cursor-pointer"
                                                    title="Sil"
                                                >
                                                    <Trash2 className="w-3.5 h-3.5" />
                                                </button>
                                            </div>
                                        </div>

                                        <a
                                            href={src.url}
                                            target="_blank"
                                            rel="noreferrer"
                                            className="text-xs text-md-primary hover:underline inline-flex items-center gap-1 break-all"
                                        >
                                            <span>{src.url}</span>
                                            <ExternalLink className="w-3 h-3 shrink-0" />
                                        </a>

                                        <div className="p-3 rounded-[14px] bg-md-surface-container text-xs space-y-1">
                                            <div className="text-[10px] font-bold uppercase tracking-wide text-md-on-surface-variant">
                                                Son Duyuru
                                            </div>
                                            {topItem ? (
                                                <a
                                                    href={topItem.url}
                                                    target="_blank"
                                                    rel="noreferrer"
                                                    className="font-semibold text-md-on-surface hover:text-md-primary line-clamp-2 block"
                                                >
                                                    [{topItem.date || "-"}] {topItem.title}
                                                </a>
                                            ) : (
                                                <span className="text-md-on-surface-variant italic">
                                                    Henüz kontrol edilmedi
                                                </span>
                                            )}
                                        </div>

                                        <div className="flex items-center justify-between text-[11px] text-md-on-surface-variant">
                                            <span>
                                                {src.known_ids.length} kayıtlı ID
                                            </span>
                                            <span
                                                className={
                                                    src.last_status === "error"
                                                        ? "text-md-error font-semibold"
                                                        : src.last_status === "ok"
                                                          ? "text-emerald-600 dark:text-emerald-400 font-semibold"
                                                          : ""
                                                }
                                            >
                                                {formatIstanbulDate(
                                                    resolveSourceLastCheckedAt(src, settings),
                                                )}
                                            </span>
                                        </div>
                                        {src.last_error && (
                                            <p className="text-[11px] text-md-error font-mono break-all">
                                                {src.last_error}
                                            </p>
                                        )}
                                    </div>

                                    <div className="flex flex-wrap items-center gap-1.5 pt-2 border-t border-md-outline-variant/30 text-[11px]">
                                        <button
                                            type="button"
                                            onClick={() => handleToggleSourceFlag(src, "enabled")}
                                            className={`px-2.5 py-1 rounded-full font-bold cursor-pointer ${
                                                src.enabled
                                                    ? "bg-emerald-500/15 text-emerald-700 dark:text-emerald-300"
                                                    : "bg-md-surface-container text-md-on-surface-variant"
                                            }`}
                                        >
                                            {src.enabled ? "Aktif" : "Pasif"}
                                        </button>
                                        <button
                                            type="button"
                                            onClick={() =>
                                                handleToggleSourceFlag(src, "discord_enabled")
                                            }
                                            className={`px-2.5 py-1 rounded-full font-bold cursor-pointer ${
                                                src.discord_enabled
                                                    ? "bg-md-tertiary-container text-md-on-tertiary-container"
                                                    : "bg-md-surface-container text-md-on-surface-variant"
                                            }`}
                                        >
                                            Discord: {src.discord_enabled ? "Açık" : "Kapalı"}
                                        </button>
                                        <button
                                            type="button"
                                            onClick={() =>
                                                handleToggleSourceFlag(src, "email_enabled")
                                            }
                                            className={`px-2.5 py-1 rounded-full font-bold cursor-pointer ${
                                                src.email_enabled
                                                    ? "bg-md-secondary-container text-md-on-secondary-container"
                                                    : "bg-md-surface-container text-md-on-surface-variant"
                                            }`}
                                        >
                                            Mail: {src.email_enabled ? "Açık" : "Kapalı"}
                                        </button>
                                    </div>
                                </div>
                            );
                        })}
                    </div>
                )}
            </section>

            {/* Announcement Logs History */}
            <section className="p-6 rounded-[28px] bg-md-surface-container space-y-4">
                <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-3">
                    <div>
                        <h2 className="text-lg font-bold text-md-on-surface">
                            Tespit Edilen Duyurular ({filteredLogs.length})
                        </h2>
                        <p className="text-xs text-md-on-surface-variant mt-0.5">
                            Son 100 duyuru kaydı ve bildirim durumu.
                        </p>
                    </div>

                    <div className="flex flex-wrap items-center gap-2">
                        <div className="relative">
                            <Search className="w-4 h-4 absolute left-3 top-1/2 -translate-y-1/2 text-md-on-surface-variant" />
                            <input
                                type="text"
                                value={logSearch}
                                onChange={(e) => setLogSearch(e.target.value)}
                                placeholder="Başlık veya ID ara..."
                                className="h-9 pl-9 pr-3 rounded-full bg-md-surface-container-high text-xs text-md-on-surface focus:outline-none focus:ring-2 focus:ring-md-primary"
                            />
                        </div>

                        <select
                            value={logSourceFilter}
                            onChange={(e) => setLogSourceFilter(e.target.value)}
                            className="h-9 px-3 rounded-full bg-md-surface-container-high text-xs font-medium text-md-on-surface focus:outline-none"
                        >
                            <option value="all">Tüm Kaynaklar</option>
                            {sources.map((src) => (
                                <option key={src.id} value={src.id}>
                                    {src.name}
                                </option>
                            ))}
                        </select>

                        {logs.length > 0 && (
                            <button
                                type="button"
                                onClick={handleClearLogs}
                                className="h-9 px-3.5 rounded-full text-xs font-semibold text-md-error hover:bg-md-error-container/50 cursor-pointer"
                            >
                                Geçmişi Temizle
                            </button>
                        )}
                    </div>
                </div>

                {filteredLogs.length === 0 ? (
                    <div className="p-8 rounded-[20px] bg-md-surface-container-low text-center text-sm text-md-on-surface-variant">
                        Henüz tespit edilmiş duyuru kaydı yok.
                    </div>
                ) : (
                    <div className="space-y-2">
                        {filteredLogs.map((log) => {
                            const src = sourceMap.get(log.source_id);
                            return (
                                <div
                                    key={log.id}
                                    className="p-4 rounded-[18px] bg-md-surface-container-high flex flex-col sm:flex-row sm:items-center justify-between gap-3"
                                >
                                    <div className="min-w-0 space-y-1">
                                        <div className="flex flex-wrap items-center gap-1.5 text-[11px]">
                                            <span
                                                className="px-2 py-0.5 rounded-full font-bold text-white"
                                                style={{
                                                    backgroundColor: src?.color || "#2563EB",
                                                }}
                                            >
                                                {src?.name || log.source_id}
                                            </span>
                                            {log.date_label && (
                                                <span className="px-2 py-0.5 rounded-full bg-md-surface-container text-md-on-surface-variant font-semibold">
                                                    {log.date_label}
                                                </span>
                                            )}
                                            <span className="text-md-on-surface-variant">
                                                {formatIstanbulDate(log.detected_at)}
                                            </span>
                                        </div>

                                        <a
                                            href={log.url}
                                            target="_blank"
                                            rel="noreferrer"
                                            className="text-sm font-bold text-md-on-surface hover:text-md-primary inline-flex items-center gap-1.5 break-words"
                                        >
                                            <span>{log.title}</span>
                                            <ExternalLink className="w-3.5 h-3.5 shrink-0" />
                                        </a>

                                        <div className="flex flex-wrap items-center gap-2 text-[11px]">
                                            <span
                                                className={`inline-flex items-center gap-1 font-semibold ${
                                                    log.notified_discord
                                                        ? "text-emerald-600 dark:text-emerald-400"
                                                        : "text-md-on-surface-variant"
                                                }`}
                                            >
                                                <Bell className="w-3 h-3" />
                                                Discord: {log.notified_discord ? "Gönderildi" : "Yok"}
                                            </span>
                                            <span
                                                className={`inline-flex items-center gap-1 font-semibold ${
                                                    log.notified_emails.length > 0
                                                        ? "text-emerald-600 dark:text-emerald-400"
                                                        : "text-md-on-surface-variant"
                                                }`}
                                            >
                                                <Mail className="w-3 h-3" />
                                                Mail:{" "}
                                                {log.notified_emails.length > 0
                                                    ? log.notified_emails.join(", ")
                                                    : "Yok"}
                                            </span>
                                        </div>
                                    </div>

                                    <div className="flex items-center gap-1.5 shrink-0">
                                        <button
                                            type="button"
                                            onClick={() => openResendModal(log)}
                                            className="h-8 px-3 rounded-full bg-md-surface-container hover:bg-md-secondary-container text-xs font-semibold inline-flex items-center gap-1.5 cursor-pointer"
                                        >
                                            <Send className="w-3.5 h-3.5" />
                                            <span>Tekrar Gönder</span>
                                        </button>
                                        <button
                                            type="button"
                                            onClick={() => handleDeleteLog(log)}
                                            className="w-8 h-8 rounded-full text-md-error hover:bg-md-error-container/60 inline-flex items-center justify-center cursor-pointer"
                                            title="Sil"
                                        >
                                            <Trash2 className="w-4 h-4" />
                                        </button>
                                    </div>
                                </div>
                            );
                        })}
                    </div>
                )}
            </section>

            {/* Add / Edit Source Modal */}
            {isSourceModalOpen && (
                <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
                    <div
                        className="fixed inset-0 bg-black/50 backdrop-blur-sm"
                        onClick={() => setIsSourceModalOpen(false)}
                    />
                    <form
                        onSubmit={handleSaveSource}
                        className="relative z-10 w-full max-w-md rounded-[28px] bg-md-surface-container-high p-6 space-y-4 shadow-2xl"
                    >
                        <div className="flex items-center justify-between">
                            <h3 className="text-lg font-bold text-md-on-surface">
                                {editingSource ? "Kaynağı Düzenle" : "Yeni BŞEÜ Kaynağı"}
                            </h3>
                            <button
                                type="button"
                                onClick={() => setIsSourceModalOpen(false)}
                                className="w-8 h-8 rounded-full hover:bg-md-surface-container-highest flex items-center justify-center cursor-pointer"
                            >
                                <X className="w-4 h-4" />
                            </button>
                        </div>

                        <div className="space-y-3 text-sm">
                            <div>
                                <label className="text-xs font-semibold text-md-on-surface-variant">
                                    Kaynak ID (slug)
                                </label>
                                <input
                                    type="text"
                                    value={sourceForm.id}
                                    disabled={Boolean(editingSource)}
                                    onChange={(e) =>
                                        setSourceForm((prev) => ({
                                            ...prev,
                                            id: e.target.value.toLowerCase(),
                                        }))
                                    }
                                    placeholder="orn: bilgisayar_muh"
                                    required
                                    className="mt-1 w-full h-10 px-3.5 rounded-[14px] bg-md-surface-container font-mono text-sm disabled:opacity-60 focus:outline-none focus:ring-2 focus:ring-md-primary"
                                />
                            </div>

                            <div>
                                <label className="text-xs font-semibold text-md-on-surface-variant">
                                    Birim Adı
                                </label>
                                <input
                                    type="text"
                                    value={sourceForm.name}
                                    onChange={(e) =>
                                        setSourceForm((prev) => ({ ...prev, name: e.target.value }))
                                    }
                                    placeholder="Bilgisayar Mühendisliği"
                                    required
                                    className="mt-1 w-full h-10 px-3.5 rounded-[14px] bg-md-surface-container text-sm focus:outline-none focus:ring-2 focus:ring-md-primary"
                                />
                            </div>

                            <div>
                                <label className="text-xs font-semibold text-md-on-surface-variant">
                                    Sayfa URL
                                </label>
                                <input
                                    type="url"
                                    value={sourceForm.url}
                                    onChange={(e) =>
                                        setSourceForm((prev) => ({ ...prev, url: e.target.value }))
                                    }
                                    placeholder="https://www.bilecik.edu.tr/..."
                                    required
                                    className="mt-1 w-full h-10 px-3.5 rounded-[14px] bg-md-surface-container text-sm focus:outline-none focus:ring-2 focus:ring-md-primary"
                                />
                            </div>

                            <div>
                                <label className="text-xs font-semibold text-md-on-surface-variant">
                                    Renk (#RRGGBB)
                                </label>
                                <div className="mt-1 flex items-center gap-2">
                                    <input
                                        type="text"
                                        value={sourceForm.color}
                                        onChange={(e) =>
                                            setSourceForm((prev) => ({
                                                ...prev,
                                                color: e.target.value,
                                            }))
                                        }
                                        className="flex-1 h-10 px-3.5 rounded-[14px] bg-md-surface-container font-mono text-sm focus:outline-none focus:ring-2 focus:ring-md-primary"
                                    />
                                    <div className="flex items-center gap-1">
                                        {COLOR_PRESETS.map((hex) => (
                                            <button
                                                key={hex}
                                                type="button"
                                                onClick={() =>
                                                    setSourceForm((prev) => ({
                                                        ...prev,
                                                        color: hex,
                                                    }))
                                                }
                                                className={`w-6 h-6 rounded-full cursor-pointer ${
                                                    sourceForm.color.toUpperCase() === hex
                                                        ? "ring-2 ring-md-on-surface ring-offset-2 ring-offset-md-surface-container-high"
                                                        : ""
                                                }`}
                                                style={{ backgroundColor: hex }}
                                                title={hex}
                                            />
                                        ))}
                                    </div>
                                </div>
                            </div>

                            <div className="flex flex-wrap gap-3 pt-1 text-xs">
                                <label className="inline-flex items-center gap-2 cursor-pointer">
                                    <input
                                        type="checkbox"
                                        checked={sourceForm.enabled}
                                        onChange={(e) =>
                                            setSourceForm((prev) => ({
                                                ...prev,
                                                enabled: e.target.checked,
                                            }))
                                        }
                                        className="accent-md-primary"
                                    />
                                    <span>Aktif</span>
                                </label>
                                <label className="inline-flex items-center gap-2 cursor-pointer">
                                    <input
                                        type="checkbox"
                                        checked={sourceForm.discord_enabled}
                                        onChange={(e) =>
                                            setSourceForm((prev) => ({
                                                ...prev,
                                                discord_enabled: e.target.checked,
                                            }))
                                        }
                                        className="accent-md-primary"
                                    />
                                    <span>Discord</span>
                                </label>
                                <label className="inline-flex items-center gap-2 cursor-pointer">
                                    <input
                                        type="checkbox"
                                        checked={sourceForm.email_enabled}
                                        onChange={(e) =>
                                            setSourceForm((prev) => ({
                                                ...prev,
                                                email_enabled: e.target.checked,
                                            }))
                                        }
                                        className="accent-md-primary"
                                    />
                                    <span>E-Posta</span>
                                </label>
                            </div>
                        </div>

                        <div className="flex justify-end gap-2 pt-2">
                            <button
                                type="button"
                                onClick={() => setIsSourceModalOpen(false)}
                                className="h-10 px-4 rounded-full bg-md-surface-container-highest text-sm font-medium cursor-pointer"
                            >
                                Vazgeç
                            </button>
                            <button
                                type="submit"
                                disabled={isSavingSource}
                                className="h-10 px-5 rounded-full bg-md-primary text-md-on-primary text-sm font-bold cursor-pointer hover:opacity-90 disabled:opacity-50"
                            >
                                {isSavingSource ? "Kaydediliyor..." : "Kaydet"}
                            </button>
                        </div>
                    </form>
                </div>
            )}

            {/* Resend Log Notification Modal */}
            {resendLog && (
                <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
                    <div
                        className="fixed inset-0 bg-black/50 backdrop-blur-sm"
                        onClick={() => setResendLog(null)}
                    />
                    <div className="relative z-10 w-full max-w-md rounded-[28px] bg-md-surface-container-high p-6 space-y-4 shadow-2xl">
                        <div className="flex items-center justify-between">
                            <h3 className="text-lg font-bold text-md-on-surface">
                                Bildirimi Tekrar Gönder
                            </h3>
                            <button
                                type="button"
                                onClick={() => setResendLog(null)}
                                className="w-8 h-8 rounded-full hover:bg-md-surface-container-highest flex items-center justify-center cursor-pointer"
                            >
                                <X className="w-4 h-4" />
                            </button>
                        </div>

                        <p className="text-xs text-md-on-surface-variant line-clamp-2">
                            <strong>{resendLog.title}</strong>
                        </p>

                        <label className="flex items-center gap-2.5 p-3 rounded-[14px] bg-md-surface-container cursor-pointer text-sm">
                            <input
                                type="checkbox"
                                checked={resendDiscord}
                                onChange={(e) => setResendDiscord(e.target.checked)}
                                className="w-4 h-4 accent-md-primary"
                            />
                            <span>Discord kanalına gönder</span>
                        </label>

                        <div className="space-y-2">
                            <div className="text-xs font-semibold text-md-on-surface-variant">
                                E-Posta Alıcıları
                            </div>
                            {settings.email_recipients.length === 0 ? (
                                <p className="text-xs text-md-on-surface-variant italic">
                                    Kayıtlı alıcı yok.
                                </p>
                            ) : (
                                <div className="space-y-1.5 max-h-40 overflow-y-auto">
                                    {settings.email_recipients.map((rec) => {
                                        const checked = resendEmails.includes(rec.email);
                                        return (
                                            <label
                                                key={rec.id}
                                                className="flex items-center gap-2.5 p-2.5 rounded-[12px] bg-md-surface-container cursor-pointer text-xs"
                                            >
                                                <input
                                                    type="checkbox"
                                                    checked={checked}
                                                    onChange={(e) =>
                                                        setResendEmails((prev) =>
                                                            e.target.checked
                                                                ? [...prev, rec.email]
                                                                : prev.filter(
                                                                      (em) => em !== rec.email,
                                                                  ),
                                                        )
                                                    }
                                                    className="accent-md-primary"
                                                />
                                                <span className="truncate">
                                                    {rec.name ? `${rec.name} (${rec.email})` : rec.email}
                                                </span>
                                            </label>
                                        );
                                    })}
                                </div>
                            )}
                        </div>

                        <div className="flex justify-end gap-2 pt-2">
                            <button
                                type="button"
                                onClick={() => setResendLog(null)}
                                className="h-10 px-4 rounded-full bg-md-surface-container-highest text-sm font-medium cursor-pointer"
                            >
                                Vazgeç
                            </button>
                            <button
                                type="button"
                                onClick={handleConfirmResend}
                                disabled={isResending}
                                className="h-10 px-5 rounded-full bg-md-primary text-md-on-primary text-sm font-bold inline-flex items-center gap-1.5 cursor-pointer hover:opacity-90 disabled:opacity-50"
                            >
                                <Send className="w-4 h-4" />
                                <span>{isResending ? "Gönderiliyor..." : "Gönder"}</span>
                            </button>
                        </div>
                    </div>
                </div>
            )}
        </div>
    );
}
