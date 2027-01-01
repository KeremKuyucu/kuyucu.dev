/** Shape returned by the `admin_overview` database function (docs/sql/admin_overview.sql). */
export interface AdminOverview {
    error_log_count: number;
    messages: {
        count: number;
        recent: {
            id: string;
            name: string;
            email: string;
            subject: string;
            message: string;
            timestamp: number;
        }[];
    };
    monitors: { total: number; active: number };
    links: {
        count: number;
        clicks: number;
        top: { id: string; slug: string; title: string | null; target_url: string; clicks: number }[];
    };
    notes: { count: number; recent: { id: string; content: string }[] };
}
