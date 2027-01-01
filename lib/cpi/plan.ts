/** Aylık TÜFE endeksi; anahtar "YYYY-AA" */
export type CpiSeries = Map<string, number>;

/** Aylık değişim bu aralığın dışındaysa değer yanlış okunmuş sayılır */
const MIN_RATIO = 0.95;
const MAX_RATIO = 1.15;

export function shiftPeriod(period: string, months: number): string {
    const [year, month] = period.split("-").map(Number);
    return new Date(Date.UTC(year, month - 1 + months, 1)).toISOString().slice(0, 7);
}

/** TÜFE bir ay sonra açıklanır: Ocak'ta beklenen değer Aralık'ındır */
export function expectedPeriod(now: Date): string {
    return shiftPeriod(now.toISOString().slice(0, 7), -1);
}

/** EVDS yanıtını okur; henüz açıklanmamış ayların değeri boş gelir */
export function parseEvds(body: unknown, field: string): CpiSeries {
    const items = (body as { items?: unknown } | null)?.items;
    if (!Array.isArray(items)) throw new Error("EVDS yanıtı beklenen biçimde değil");

    const series: CpiSeries = new Map();
    for (const item of items as Record<string, unknown>[]) {
        const date = /^(\d{4})-(\d{1,2})$/.exec(String(item.Tarih));
        if (!date || !(field in item)) throw new Error("EVDS yanıtı beklenen biçimde değil");

        const raw = item[field];
        if (raw === null || raw === "") continue;
        const value = Math.round(Number(raw) * 100) / 100;
        if (!(value > 0)) throw new Error("EVDS geçersiz bir endeks değeri döndürdü");
        series.set(`${date[1]}-${date[2].padStart(2, "0")}`, value);
    }
    return series;
}

/**
 * Tabloya eklenecek ayları bulur. Kayıtlı aylar EVDS ile aynı değilse (yanlış
 * seri, değişen baz yılı, düzeltilmiş veri) hiçbir şey eklenmez.
 */
export function planCpiUpdate(stored: CpiSeries, published: CpiSeries) {
    const verified = [...published.keys()].filter((period) => stored.has(period)).sort();
    const latest = verified.at(-1);
    if (!latest) throw new Error("EVDS ile tabloda ortak ay yok, değerler doğrulanamadı");

    for (const period of verified) {
        if (stored.get(period) !== published.get(period)) {
            throw new Error(
                `${period} tabloda ${stored.get(period)}, EVDS'de ${published.get(period)}`,
            );
        }
    }

    const added: { period: string; index_value: number }[] = [];
    let previous = published.get(latest)!;
    for (let period = shiftPeriod(latest, 1); published.has(period); period = shiftPeriod(period, 1)) {
        const value = published.get(period)!;
        const ratio = value / previous;
        if (ratio < MIN_RATIO || ratio > MAX_RATIO) {
            throw new Error(`${period} değeri (${value}) önceki aya göre (${previous}) olağan dışı`);
        }
        added.push({ period, index_value: value });
        previous = value;
    }
    return { verified, added };
}
