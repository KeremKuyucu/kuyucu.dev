export interface BseuEmailRecipient {
    id: string;
    email: string;
    name: string;
    enabled: boolean;
    source_ids: string[];
}

export interface BseuAnnouncementItem {
    id: string;
    date: string;
    title: string;
    url: string;
}

export interface BseuEnrichedAnnouncement extends BseuAnnouncementItem {
    source_id: string;
    source_name: string;
    source_url: string;
    color: string;
}

export type BseuRunStatus = "ok" | "partial" | "error";

export interface BseuSettingsRow {
    id: string;
    discord_enabled: boolean;
    discord_role_id: string;
    email_enabled: boolean;
    email_recipients: BseuEmailRecipient[];
    last_checked_at: string | null;
    last_status: BseuRunStatus | null;
    last_error: string | null;
    updated_at: string;
}

export interface BseuSourceRow {
    id: string;
    name: string;
    url: string;
    color: string;
    enabled: boolean;
    discord_enabled: boolean;
    email_enabled: boolean;
    known_ids: string[];
    latest_items: BseuAnnouncementItem[];
    last_checked_at: string | null;
    last_status: "ok" | "error" | null;
    last_error: string | null;
    sort_order: number;
    created_at: string;
    updated_at: string;
}

export interface BseuAnnouncementLogRow {
    id: string;
    source_id: string;
    announcement_id: string;
    title: string;
    date_label: string;
    url: string;
    notified_discord: boolean;
    notified_emails: string[];
    detected_at: string;
}

export interface BseuEnvStatus {
    discordWebhookConfigured: boolean;
    resendConfigured: boolean;
    cronSecretConfigured: boolean;
}

export interface BseuDashboardData {
    settings: BseuSettingsRow;
    sources: BseuSourceRow[];
    logs: BseuAnnouncementLogRow[];
    envStatus: BseuEnvStatus;
    schemaReady: boolean;
    schemaError?: string;
}

export interface BseuSourceCheckResult {
    source_id: string;
    source_name: string;
    status: "ok" | "error" | "initial";
    fetched_count: number;
    new_count: number;
    discord_sent: number;
    discord_failed: number;
    error?: string;
}

export interface BseuRunResult {
    success: boolean;
    status: BseuRunStatus;
    dry_run: boolean;
    checked_at: string;
    checked_sources: number;
    new_announcements_count: number;
    discord_sent_count: number;
    email_sent_count: number;
    new_announcements: BseuEnrichedAnnouncement[];
    sources: BseuSourceCheckResult[];
    errors: string[];
}
