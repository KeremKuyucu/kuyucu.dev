import { sendEmail } from "@/lib/email";
import { emailText, renderEmail } from "@/lib/email-template";
import { fetchErrorCode } from "@/lib/fetch-errors";
import { createAdminClient } from "@/lib/supabase/admin";
import { expectedPeriod, parseEvds, planCpiUpdate, shiftPeriod, type CpiSeries } from "./plan";

const TABLE = "cpi_indices";
/** Genel TÜFE endeksi, 2025 = 100 */
const SERIES = "TP.TUKFIY2025.GENEL";
const EVDS_URL = "https://evds3.tcmb.gov.tr/igmevdsms-dis";
/** Kayıtlı aylarla karşılaştırmak ve kaçan ayları tamamlamak için */
const WINDOW_MONTHS = 6;
/** vercel.json'daki son çalışma günü; değer hâlâ yoksa haber verilir */
const LAST_RUN_DAY = 10;

export interface CpiRunResult {
    success: boolean;
    expected: string;
    /** EVDS ile aynı olduğu görülen kayıtlı aylar */
    verified: string[];
    added: { period: string; index_value: number }[];
    errors: string[];
}

function evdsDate(date: Date): string {
    return date.toISOString().slice(0, 10).split("-").reverse().join("-");
}

async function fetchPublished(firstPeriod: string, now: Date): Promise<CpiSeries> {
    const key = (process.env.EVDS_API_KEY || "").trim();
    if (!key) throw new Error("EVDS_API_KEY tanımlı değil");

    const start = evdsDate(new Date(`${firstPeriod}-01T00:00:00Z`));
    const url = `${EVDS_URL}/series=${SERIES}&startDate=${start}&endDate=${evdsDate(now)}&type=json`;
    let res: Response;
    try {
        res = await fetch(url, {
            headers: { key },
            // Anahtar başka bir adrese taşınmasın
            redirect: "error",
            cache: "no-store",
            signal: AbortSignal.timeout(15_000),
        });
    } catch (err) {
        throw new Error(`EVDS'ye ulaşılamadı (${fetchErrorCode(err)})`);
    }
    if (!res.ok) throw new Error(`EVDS HTTP ${res.status} döndürdü`);

    const body: unknown = await res.json().catch(() => null);
    return parseEvds(body, SERIES.replaceAll(".", "_"));
}

async function updateCpi(now: Date, expected: string) {
    const supabase = createAdminClient();
    const firstPeriod = shiftPeriod(expected, 1 - WINDOW_MONTHS);
    const { data, error } = await supabase
        .from(TABLE)
        .select("period, index_value")
        .gte("period", firstPeriod);
    if (error) throw new Error(`Tablo okunamadı: ${error.message}`);

    const stored: CpiSeries = new Map(data.map((row) => [row.period, Number(row.index_value)]));
    if (stored.has(expected)) return { verified: [], added: [] };

    const { verified, added } = planCpiUpdate(stored, await fetchPublished(firstPeriod, now));
    if (added.length === 0) return { verified, added };

    // Çakışan iki çalışmadan yalnızca biri ekler ve bildirir
    const { data: inserted, error: insertError } = await supabase
        .from(TABLE)
        .upsert(added, { onConflict: "period", ignoreDuplicates: true })
        .select("period");
    if (insertError) throw new Error(`Tabloya yazılamadı: ${insertError.message}`);
    const insertedPeriods = new Set(inserted.map((row) => row.period));
    return { verified, added: added.filter(({ period }) => insertedPeriods.has(period)) };
}

/** Yeni açıklanan TÜFE endeksini Kese'nin kullandığı tabloya ekler */
export async function runCpiUpdate(now = new Date()): Promise<CpiRunResult> {
    const expected = expectedPeriod(now);
    const result: CpiRunResult = { success: true, expected, verified: [], added: [], errors: [] };
    let email: { subject: string; text: string } | null = null;

    try {
        Object.assign(result, await updateCpi(now, expected));
        if (result.added.length > 0) {
            const lines = result.added.map(
                ({ period, index_value }) => `${period}: ${index_value.toFixed(2)}`,
            );
            email = { subject: "Kese: yeni TÜFE endeksi eklendi", text: lines.join("\n") };
        } else if (result.verified.length > 0 && now.getUTCDate() === LAST_RUN_DAY) {
            email = {
                subject: `Kese: ${expected} TÜFE değeri hâlâ yok`,
                text: "EVDS'de henüz yayımlanmamış. Açıklanınca cpi_indices tablosuna elle ekle.",
            };
        }
    } catch (err) {
        const reason = err instanceof Error ? err.message : "Bilinmeyen hata";
        result.errors.push(reason);
        email = { subject: `Kese: ${expected} TÜFE değeri eklenemedi`, text: reason };
    }

    if (email) {
        const sent = await sendEmail({
            ...email,
            html: renderEmail({
                title: email.subject,
                contentHtml: emailText(email.text),
                footer: "TÜFE güncelleyici, kuyucu.dev",
            }),
            timeoutMs: 10_000,
        });
        if (!sent.success) result.errors.push(`[E-posta] ${sent.error ?? "Gönderilemedi"}`);
    }
    result.success = result.errors.length === 0;
    return result;
}
