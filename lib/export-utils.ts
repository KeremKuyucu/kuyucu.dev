import { buildCsvContent } from "./csv";

function triggerDownload(blob: Blob, filename: string): void {
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.href = url;
    link.download = filename;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    setTimeout(() => URL.revokeObjectURL(url), 1000);
}

/** Downloads rows as CSV; cells are escaped by `buildCsvContent`. */
export function downloadCsv(
    filename: string,
    headers: readonly string[],
    rows: ReadonlyArray<ReadonlyArray<unknown>>
): void {
    triggerDownload(new Blob([buildCsvContent(headers, rows)], { type: "text/csv;charset=utf-8;" }), filename);
}

export function downloadJson(filename: string, data: unknown): void {
    triggerDownload(
        new Blob([JSON.stringify(data, null, 2)], { type: "application/json;charset=utf-8;" }),
        filename
    );
}
