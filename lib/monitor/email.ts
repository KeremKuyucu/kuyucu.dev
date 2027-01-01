import { sendEmail, escapeHtml, formatIstanbulTime } from "@/lib/email";
import {
    EMAIL_COLORS,
    emailButton,
    emailCard,
    emailDetails,
    emailHeading,
    emailLink,
    renderEmail,
} from "@/lib/email-template";
import type { MonitorTargetType } from "@/lib/monitor/monitor";

export interface MonitorAlertOptions {
    projectName: string;
    projectType: MonitorTargetType;
    targetUrl: string;
    status: "error" | "timeout" | "ok";
    error?: string;
    duration?: number;
    timestamp?: string;
}

const TYPE_LABELS: Record<MonitorTargetType, string> = {
    website: "Web sitesi",
    tcp: "TCP / sunucu portu",
    udp: "UDP portu",
    supabase: "Supabase projesi",
};

function typeLabelOf(type: MonitorTargetType): string {
    return TYPE_LABELS[type] || TYPE_LABELS.supabase;
}

function renderAlertCard(alert: MonitorAlertOptions): string {
    const isSocketTarget = alert.projectType === "tcp" || alert.projectType === "udp";
    const statusLabel = alert.status === "timeout" ? "Zaman aşımı" : "Hata (erişilemez)";

    const rows = [
        {
            label: "Durum",
            valueHtml: `<strong style="color: ${EMAIL_COLORS.danger};">${statusLabel}</strong>`,
        },
        { label: "Tür", valueHtml: escapeHtml(typeLabelOf(alert.projectType)) },
        {
            label: "Adres",
            valueHtml: isSocketTarget
                ? escapeHtml(alert.targetUrl)
                : emailLink(alert.targetUrl, alert.targetUrl),
        },
    ];
    if (alert.duration !== undefined) {
        rows.push({ label: "Yanıt süresi", valueHtml: `${alert.duration} ms` });
    }
    if (alert.error) {
        rows.push({
            label: "Hata",
            valueHtml: `<span style="font-family: monospace; font-size: 13px;">${escapeHtml(alert.error)}</span>`,
        });
    }

    return emailCard(emailHeading(alert.projectName) + emailDetails(rows), EMAIL_COLORS.danger);
}

/**
 * Yanıt vermeyen hedefler için alarm e-postası gönderir. Resend rate-limit
 * (2 req/s) sınırına takılmamak için bütün hedefler tek e-postada toplanır.
 */
export async function sendMonitorAlertEmail(
    alerts: MonitorAlertOptions[]
): Promise<{ success: boolean; error?: string }> {
    if (alerts.length === 0) return { success: true };

    const [first] = alerts;
    const isSingle = alerts.length === 1;

    return sendEmail({
        subject: isSingle
            ? `🚨 [Erişim Hatası] ${first.projectName} (${typeLabelOf(first.projectType)}) yanıt vermiyor!`
            : `🚨 [Çoklu Erişim Hatası] ${alerts.length} hedef yanıt vermiyor!`,
        html: renderEmail({
            tone: "danger",
            title: isSingle
                ? `${first.projectName} yanıt vermiyor`
                : `${alerts.length} hedef yanıt vermiyor`,
            intro: `Test zamanı: ${formatIstanbulTime(first.timestamp, true)}`,
            contentHtml:
                alerts.map(renderAlertCard).join("") +
                emailButton("https://kuyucu.dev/admin", "Yönetim paneline git", "danger"),
            footer: "Sunucu ve web izleme, kuyucu.dev",
        }),
    });
}
