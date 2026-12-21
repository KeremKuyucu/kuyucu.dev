export interface Expense {
    id: string;
    date: string;
    description: string;
    amount: number;
    currency: string;
    category: string;
    installment: string | null;
    created_at: string;
}

export interface CpiIndex {
    period: string;
    index_value: number;
}

export interface ExtractedExpense {
    date: string;
    description: string;
    amount: number;
    category: string;
    installment: string | null;
    merchant_name?: string | null;
    merchant_domain?: string | null;
}

export interface ExtractResult {
    period: string;
    expenses: ExtractedExpense[];
}

export interface PreviewRow extends ExtractedExpense {
    _tempId: string;
    _excluded: boolean;
    _editing: boolean;
}

export interface ExpenseTrackerProps {
    authToken: string;
}

export type SortField = "date" | "amount" | "description";

export type SortDirection = "asc" | "desc";

export function formatCurrency(amount: number): string {
    return new Intl.NumberFormat("tr-TR", {
        style: "currency",
        currency: "TRY",
        minimumFractionDigits: 2,
    }).format(amount);
}

export function formatDate(dateStr: string): string {
    const d = new Date(dateStr + "T00:00:00");

    return d.toLocaleDateString("tr-TR", {
        day: "2-digit",
        month: "short",
        year: "numeric",
    });
}

export function getPeriodFromDate(dateStr: string): string {
    return dateStr.substring(0, 7);
}

export function generateTempId(): string {
    return Math.random().toString(36).substring(2, 11);
}
