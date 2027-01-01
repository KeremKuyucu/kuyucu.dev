"use client";

import type { AdminOverview } from "@/lib/admin-overview";
import {
    Mail as FaEnvelope,
    Server as FaServer,
    Link2 as FaLink,
    StickyNote as FaStickyNote,
    RefreshCw as FaSync,
    ArrowRight as FaArrowRight,
    ChevronRight as FaChevronRight,
    Zap as FaBolt,
} from "lucide-react";

interface OverviewDashboardProps {
    overview: AdminOverview | null;
    overviewUpdatedAt: Date | null;
    isOverviewLoading: boolean;
    onRefreshOverview: () => void;
    onNavigate?: (moduleId: string) => void;
}

const EMPTY_OVERVIEW: AdminOverview = {
    error_log_count: 0,
    messages: { count: 0, recent: [] },
    monitors: { total: 0, active: 0 },
    links: { count: 0, clicks: 0, top: [] },
    notes: { count: 0, recent: [] },
};

export default function OverviewDashboard({
    overview,
    overviewUpdatedAt,
    isOverviewLoading,
    onRefreshOverview,
    onNavigate,
}: OverviewDashboardProps) {
    const { messages, monitors, links, notes } = overview ?? EMPTY_OVERVIEW;

    const navigateTo = (tabId: string) => {
        if (onNavigate) {
            onNavigate(tabId);
        }
    };

    return (
        <div className="space-y-8 animate-fadeIn">
            {/* Top Welcome & Health Status Bar */}
            <div className="relative overflow-hidden rounded-[28px] bg-md-primary-container text-md-on-primary-container p-6 md:p-8">
                <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4 relative z-10">
                    <div>
                        <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-md-primary text-md-on-primary text-xs font-bold mb-3">
                            <span className="w-2 h-2 rounded-full bg-md-on-primary animate-pulse" />
                            Admin Komuta Merkezi
                        </div>
                        <h1 className="text-2xl md:text-3xl font-bold tracking-tight">
                            Hoş Geldin, Kerem 👋
                        </h1>
                        <p className="opacity-85 text-sm mt-1">
                            Sistem durumu, gelen mesajlar, kısa linkler ve notların anlık özeti.
                        </p>
                    </div>

                    <div className="flex items-center gap-3">
                        <div className="text-right hidden sm:block">
                            <div className="text-xs opacity-75 font-medium">Son Güncelleme</div>
                            <div className="text-xs font-bold">
                                {overviewUpdatedAt?.toLocaleTimeString("tr-TR", { hour: "2-digit", minute: "2-digit" }) ?? "—"}
                            </div>
                        </div>

                        <button
                            onClick={onRefreshOverview}
                            disabled={isOverviewLoading}
                            className="flex items-center gap-2 px-4 py-2.5 rounded-full bg-md-surface-container-lowest hover:bg-md-surface-container-high text-md-on-surface text-sm font-bold m3-shape-transition active:scale-95 disabled:opacity-60 cursor-pointer"
                        >
                            <FaSync size="1em" className={`text-xs ${isOverviewLoading ? "animate-spin text-md-primary" : ""}`} />
                            <span>Yenile</span>
                        </button>
                    </div>
                </div>
            </div>

            {/* Quick KPI Stat Cards */}
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
                {/* 1. Mesajlar */}
                <div
                    onClick={() => navigateTo("messages")}
                    className="group cursor-pointer p-5 rounded-2xl bg-md-surface-container border border-md-outline-variant/40 hover:border-md-primary/60 hover:shadow-none transition-all flex flex-col justify-between"
                >
                    <div className="flex justify-between items-start">
                        <div className="w-10 h-10 rounded-xl bg-md-primary-container text-md-on-primary-container flex items-center justify-center text-lg group-hover:scale-110 transition-transform">
                            <FaEnvelope size="1em" />
                        </div>
                        <span className="text-xs font-bold text-md-on-surface-variant group-hover:text-md-primary transition-colors flex items-center gap-1">
                            Gelen <FaChevronRight size="1em" className="text-[11px]" />
                        </span>
                    </div>
                    <div className="mt-4">
                        <div className="text-2xl font-black text-md-on-surface tracking-tight">
                            {messages.count}
                        </div>
                        <div className="text-xs text-md-on-surface-variant mt-1 flex items-center justify-between">
                            <span>İletişim Mesajı</span>
                            <span className="font-semibold text-md-on-surface">
                                {messages.recent.length > 0 ? "Son: " + new Date(messages.recent[0].timestamp).toLocaleDateString("tr-TR") : "Kutu boş"}
                            </span>
                        </div>
                    </div>
                </div>

                {/* 2. Monitör */}
                <div
                    onClick={() => navigateTo("monitor")}
                    className="group cursor-pointer p-5 rounded-2xl bg-md-surface-container border border-md-outline-variant/40 hover:border-md-primary/60 hover:shadow-none transition-all flex flex-col justify-between"
                >
                    <div className="flex justify-between items-start">
                        <div className="w-10 h-10 rounded-xl bg-md-info/10 text-md-info flex items-center justify-center text-lg group-hover:scale-110 transition-transform">
                            <FaServer size="1em" />
                        </div>
                        <span className="text-xs font-bold text-md-on-surface-variant group-hover:text-md-info transition-colors flex items-center gap-1">
                            Sağlık <FaChevronRight size="1em" className="text-[11px]" />
                        </span>
                    </div>
                    <div className="mt-4">
                        <div className="text-2xl font-black text-md-on-surface tracking-tight flex items-center gap-2">
                            <span>{monitors.active}/{monitors.total}</span>
                            <span className="w-2.5 h-2.5 rounded-full bg-md-success animate-pulse" />
                        </div>
                        <div className="text-xs text-md-on-surface-variant mt-1 flex items-center justify-between">
                            <span>Monitör Projesi</span>
                            <span className="font-semibold text-md-success ">Çalışıyor</span>
                        </div>
                    </div>
                </div>

                {/* 3. Kısa Linkler */}
                <div
                    onClick={() => navigateTo("links")}
                    className="group cursor-pointer p-5 rounded-2xl bg-md-surface-container border border-md-outline-variant/40 hover:border-md-primary/60 hover:shadow-none transition-all flex flex-col justify-between"
                >
                    <div className="flex justify-between items-start">
                        <div className="w-10 h-10 rounded-xl bg-md-tertiary-container/60 text-md-tertiary flex items-center justify-center text-lg group-hover:scale-110 transition-transform">
                            <FaLink size="1em" />
                        </div>
                        <span className="text-xs font-bold text-md-on-surface-variant group-hover:text-md-tertiary transition-colors flex items-center gap-1">
                            Linkler <FaChevronRight size="1em" className="text-[11px]" />
                        </span>
                    </div>
                    <div className="mt-4">
                        <div className="text-2xl font-black text-md-on-surface tracking-tight">
                            {links.count}
                        </div>
                        <div className="text-xs text-md-on-surface-variant mt-1 flex items-center justify-between">
                            <span>Kısa Link</span>
                            <span className="font-semibold text-md-on-surface">{links.clicks} Tıklama</span>
                        </div>
                    </div>
                </div>

                {/* 4. Notlar */}
                <div
                    onClick={() => navigateTo("notes")}
                    className="group cursor-pointer p-5 rounded-2xl bg-md-surface-container border border-md-outline-variant/40 hover:border-md-primary/60 hover:shadow-none transition-all flex flex-col justify-between"
                >
                    <div className="flex justify-between items-start">
                        <div className="w-10 h-10 rounded-xl bg-md-warning/10 text-md-warning flex items-center justify-center text-lg group-hover:scale-110 transition-transform">
                            <FaStickyNote size="1em" />
                        </div>
                        <span className="text-xs font-bold text-md-on-surface-variant group-hover:text-md-warning transition-colors flex items-center gap-1">
                            Notlar <FaChevronRight size="1em" className="text-[11px]" />
                        </span>
                    </div>
                    <div className="mt-4">
                        <div className="text-2xl font-black text-md-on-surface tracking-tight">
                            {notes.count}
                        </div>
                        <div className="text-xs text-md-on-surface-variant mt-1 flex items-center justify-between">
                            <span>Kayıtlı Not</span>
                            <span className="font-semibold text-md-on-surface">Aktif</span>
                        </div>
                    </div>
                </div>
            </div>

            {/* Quick Actions Panel */}
            <div className="bg-md-surface-container rounded-3xl p-6 border border-md-outline-variant/40/80">
                <h3 className="text-base font-bold text-md-on-surface mb-4 flex items-center gap-2">
                    <FaBolt size="1em" className="text-md-primary" /> Hızlı Eylemler (Quick Actions)
                </h3>
                <div className="grid grid-cols-2 sm:grid-cols-3 gap-3">
                    <button
                        onClick={() => navigateTo("notes")}
                        className="flex flex-col items-center justify-center p-4 rounded-2xl bg-md-surface-container-low hover:bg-md-primary-container/50 dark:hover:bg-md-primary-container/40 border border-md-outline-variant/40 hover:border-md-primary/40 transition-all text-center group"
                    >
                        <div className="w-10 h-10 rounded-xl bg-md-warning/10 text-md-warning flex items-center justify-center mb-2 group-hover:scale-110 transition-transform">
                            <FaStickyNote size="1em" />
                        </div>
                        <span className="text-xs font-bold text-md-on-surface">Hızlı Not Al</span>
                        <span className="text-[11px] text-md-on-surface-variant mt-0.5">Notlar modülüne git</span>
                    </button>

                    <button
                        onClick={() => navigateTo("links")}
                        className="flex flex-col items-center justify-center p-4 rounded-2xl bg-md-surface-container-low hover:bg-md-primary-container/50 dark:hover:bg-md-primary-container/40 border border-md-outline-variant/40 hover:border-md-primary/40 transition-all text-center group"
                    >
                        <div className="w-10 h-10 rounded-xl bg-md-tertiary-container/60 text-md-tertiary flex items-center justify-center mb-2 group-hover:scale-110 transition-transform">
                            <FaLink size="1em" />
                        </div>
                        <span className="text-xs font-bold text-md-on-surface">Kısa Link Üret</span>
                        <span className="text-[11px] text-md-on-surface-variant mt-0.5">/go/link oluştur</span>
                    </button>

                    <button
                        onClick={() => navigateTo("monitor")}
                        className="flex flex-col items-center justify-center p-4 rounded-2xl bg-md-surface-container-low hover:bg-md-primary-container/50 dark:hover:bg-md-primary-container/40 border border-md-outline-variant/40 hover:border-md-primary/40 transition-all text-center group col-span-2 sm:col-span-1"
                    >
                        <div className="w-10 h-10 rounded-xl bg-md-info/10 text-md-info flex items-center justify-center mb-2 group-hover:scale-110 transition-transform">
                            <FaServer size="1em" />
                        </div>
                        <span className="text-xs font-bold text-md-on-surface">Sistemleri Test Et</span>
                        <span className="text-[11px] text-md-on-surface-variant mt-0.5">Uptime & Supabase</span>
                    </button>
                </div>
            </div>

            {/* Popüler Kısa Linkler */}
            <div className="bg-md-surface-container rounded-3xl p-6 border border-md-outline-variant/40/80 flex flex-col justify-between">
                <div>
                    <div className="flex justify-between items-center mb-4">
                        <h3 className="text-base font-bold text-md-on-surface flex items-center gap-2">
                            <FaLink size="1em" className="text-md-tertiary" /> En Çok Tıklanan Linkler
                        </h3>
                        <button
                            onClick={() => navigateTo("links")}
                            className="text-xs font-bold text-md-primary hover:underline flex items-center gap-1"
                        >
                            Tümünü Gör <FaArrowRight size="1em" className="text-[11px]" />
                        </button>
                    </div>

                    {links.top.length === 0 ? (
                        <div className="py-8 text-center text-sm text-md-on-surface-variant">
                            Henüz oluşturulmuş kısa link bulunmuyor.
                        </div>
                    ) : (
                        <div className="divide-y divide-md-outline-variant/30">
                            {links.top.map(link => (
                                    <div key={link.id} className="py-3 flex justify-between items-center">
                                        <div className="min-w-0 pr-3">
                                            <div className="text-sm font-semibold text-md-on-surface flex items-center gap-2">
                                                <span className="text-md-primary font-mono">/go/{link.slug}</span>
                                                {link.title && <span className="text-xs text-md-on-surface-variant font-normal truncate">({link.title})</span>}
                                            </div>
                                            <div className="text-xs text-md-on-surface-variant truncate mt-0.5">
                                                {link.target_url}
                                            </div>
                                        </div>
                                        <div className="shrink-0 flex items-center gap-2">
                                            <span className="px-2.5 py-1 rounded-full bg-md-tertiary-container/60 text-md-tertiary text-xs font-bold">
                                                {link.clicks} tık
                                            </span>
                                        </div>
                                    </div>
                                ))}
                        </div>
                    )}
                </div>
            </div>

            {/* Son Mesajlar & Notlar Preview */}
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                {/* Son Gelen İletişim Mesajları */}
                <div className="bg-md-surface-container rounded-3xl p-6 border border-md-outline-variant/40/80">
                    <div className="flex justify-between items-center mb-4">
                        <h3 className="text-base font-bold text-md-on-surface flex items-center gap-2">
                            <FaEnvelope size="1em" className="text-md-primary" /> Son İletişim Mesajları
                        </h3>
                        <button
                            onClick={() => navigateTo("messages")}
                            className="text-xs font-bold text-md-primary hover:underline flex items-center gap-1"
                        >
                            Tüm Mesajlar <FaArrowRight size="1em" className="text-[11px]" />
                        </button>
                    </div>

                    {messages.recent.length === 0 ? (
                        <div className="py-6 text-center text-sm text-md-on-surface-variant">
                            Gelen kutusu boş.
                        </div>
                    ) : (
                        <div className="space-y-3">
                            {messages.recent.map(msg => (
                                <div
                                    key={msg.id}
                                    onClick={() => navigateTo("messages")}
                                    className="p-3.5 rounded-xl bg-md-surface-container-low hover:bg-md-surface-container-high transition-colors cursor-pointer border border-md-outline-variant/30"
                                >
                                    <div className="flex justify-between items-start gap-2">
                                        <div className="font-semibold text-xs text-md-on-surface truncate">
                                            {msg.name} ({msg.email})
                                        </div>
                                        <span className="text-[11px] text-md-on-surface-variant shrink-0">
                                            {new Date(msg.timestamp).toLocaleDateString("tr-TR")}
                                        </span>
                                    </div>
                                    <div className="text-xs font-medium text-md-primary mt-0.5 truncate">
                                        {msg.subject || "Konusuz"}
                                    </div>
                                    <div className="text-xs text-md-on-surface-variant line-clamp-1 mt-1">
                                        {msg.message}
                                    </div>
                                </div>
                            ))}
                        </div>
                    )}
                </div>

                {/* Son Güncellenen Notlar */}
                <div className="bg-md-surface-container rounded-3xl p-6 border border-md-outline-variant/40/80">
                    <div className="flex justify-between items-center mb-4">
                        <h3 className="text-base font-bold text-md-on-surface flex items-center gap-2">
                            <FaStickyNote size="1em" className="text-md-warning" /> Hızlı Notlar
                        </h3>
                        <button
                            onClick={() => navigateTo("notes")}
                            className="text-xs font-bold text-md-primary hover:underline flex items-center gap-1"
                        >
                            Not Defterine Git <FaArrowRight size="1em" className="text-[11px]" />
                        </button>
                    </div>

                    {notes.recent.length === 0 ? (
                        <div className="py-6 text-center text-sm text-md-on-surface-variant">
                            Henüz kayıtlı bir not yok.
                        </div>
                    ) : (
                        <div className="space-y-3">
                            {notes.recent.map(note => (
                                <div
                                    key={note.id}
                                    onClick={() => navigateTo("notes")}
                                    className="p-3.5 rounded-xl bg-md-surface-container-low hover:bg-md-surface-container-high transition-colors cursor-pointer border border-md-outline-variant/30"
                                >
                                    <div className="text-xs text-md-on-surface-variant line-clamp-2 whitespace-pre-line">
                                        {note.content}
                                    </div>
                                </div>
                            ))}
                        </div>
                    )}
                </div>
            </div>
        </div>
    );
}
