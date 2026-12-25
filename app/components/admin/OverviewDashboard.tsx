"use client";

import React, { useState, useEffect, useCallback, useMemo } from "react";
import { getAuthHeaders } from "@/lib/auth-headers";
import {
    LayoutGrid as FaThLarge,
    Wallet as FaWallet,
    CreditCard as FaCreditCard,
    Mail as FaEnvelope,
    Server as FaServer,
    Link2 as FaLink,
    StickyNote as FaStickyNote,
    BarChart3 as FaChartBar,
    RefreshCw as FaSync,
    ArrowRight as FaArrowRight,
    AlertTriangle as FaExclamationTriangle,
    CheckCircle2 as FaCheckCircle,
    Clock as FaClock,
    Calendar as FaCalendarAlt,
    Plus as FaPlus,
    ExternalLink as FaExternalLinkAlt,
    ShieldCheck as FaShieldAlt,
    ChevronRight as FaChevronRight,
    Bell as FaBell,
    Zap as FaBolt,
    Layers as FaLayerGroup,
} from "lucide-react";

interface OverviewDashboardProps {
    authToken: string;
    onNavigate?: (moduleId: string) => void;
}

interface SubscriptionItem {
    id: string;
    name: string;
    category: string;
    price: number;
    currency: string;
    billing_cycle: string;
    renewal_date: string;
    status: string;
}

interface ExpenseItem {
    id: string;
    date: string;
    description: string;
    amount: number;
    currency?: string;
    category: string;
}

interface MessageItem {
    id: string;
    name: string;
    email: string;
    subject: string;
    message: string;
    timestamp: number;
}

interface MonitorItem {
    id: string;
    name: string;
    enabled: boolean;
}

interface LinkItem {
    id: string;
    slug: string;
    title: string;
    target_url: string;
    clicks: number;
    is_active: boolean;
}

interface NoteItem {
    id: string;
    title?: string;
    content: string;
    updatedAt?: number;
    updated_at?: string;
}

export default function OverviewDashboard({ authToken, onNavigate }: OverviewDashboardProps) {
    const [isLoading, setIsLoading] = useState(true);
    const [isRefreshing, setIsRefreshing] = useState(false);

    // Module states
    const [subscriptions, setSubscriptions] = useState<SubscriptionItem[]>([]);
    const [expenses, setExpenses] = useState<ExpenseItem[]>([]);
    const [messages, setMessages] = useState<MessageItem[]>([]);
    const [monitors, setMonitors] = useState<MonitorItem[]>([]);
    const [links, setLinks] = useState<LinkItem[]>([]);
    const [notes, setNotes] = useState<NoteItem[]>([]);
    const [lastUpdated, setLastUpdated] = useState<Date>(new Date());

    // Fetch all overview metrics in parallel
    const fetchOverviewData = useCallback(async (isSilent = false) => {
        if (!isSilent) setIsLoading(true);
        setIsRefreshing(true);

        const headers = getAuthHeaders(authToken);

        try {
            const [
                subsRes,
                expensesRes,
                messagesRes,
                monitorsRes,
                linksRes,
                notesRes
            ] = await Promise.allSettled([
                fetch("/api/admin/subscriptions", { headers }).then(r => r.json()),
                fetch("/api/admin/expenses", { headers }).then(r => r.json()),
                fetch("/api/admin/messages", { headers }).then(r => r.json()),
                fetch("/api/admin/monitor", { headers }).then(r => r.json()),
                fetch("/api/admin/links", { headers }).then(r => r.json()),
                fetch("/api/admin/notes", { headers }).then(r => r.json())
            ]);

            if (subsRes.status === "fulfilled" && subsRes.value?.subscriptions) {
                setSubscriptions(subsRes.value.subscriptions);
            }
            if (expensesRes.status === "fulfilled" && expensesRes.value?.expenses) {
                setExpenses(expensesRes.value.expenses);
            }
            if (messagesRes.status === "fulfilled" && messagesRes.value?.messages) {
                setMessages(messagesRes.value.messages);
            }
            if (monitorsRes.status === "fulfilled" && monitorsRes.value?.projects) {
                setMonitors(monitorsRes.value.projects);
            }
            if (linksRes.status === "fulfilled" && linksRes.value?.links) {
                setLinks(linksRes.value.links);
            }
            if (notesRes.status === "fulfilled" && notesRes.value?.notes) {
                setNotes(notesRes.value.notes);
            }

            setLastUpdated(new Date());
        } catch (err) {
            console.error("Overview data fetch error:", err);
        } finally {
            setIsLoading(false);
            setIsRefreshing(false);
        }
    }, [authToken]);

    useEffect(() => {
        fetchOverviewData();
    }, [fetchOverviewData]);

    // --- Calculations ---

    // 1. Current Month Expenses
    const currentMonthExpenses = useMemo(() => {
        const now = new Date();
        const currentYearMonth = `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, "0")}`;
        
        const thisMonthList = expenses.filter(e => e.date?.startsWith(currentYearMonth));
        const totalTry = thisMonthList
            .filter(e => !e.currency || e.currency === "TRY")
            .reduce((sum, e) => sum + (Number(e.amount) || 0), 0);
        
        return {
            totalTry,
            count: thisMonthList.length
        };
    }, [expenses]);

    // 2. Active Subscriptions & Estimated Monthly Recurring Cost
    const subscriptionStats = useMemo(() => {
        const activeSubs = subscriptions.filter(s => s.status === "active");
        let monthlyTotalTry = 0;

        activeSubs.forEach(sub => {
            const price = Number(sub.price) || 0;
            // Approximate to monthly
            let monthly = price;
            if (sub.billing_cycle === "yearly") monthly = price / 12;
            else if (sub.billing_cycle === "quarterly") monthly = price / 3;

            if (sub.currency === "TRY") monthlyTotalTry += monthly;
        });

        // Upcoming renewals within 14 days
        const today = new Date();
        today.setHours(0, 0, 0, 0);
        const in14Days = new Date(today);
        in14Days.setDate(in14Days.getDate() + 14);

        const upcoming = activeSubs
            .filter(sub => {
                if (!sub.renewal_date) return false;
                const rDate = new Date(sub.renewal_date);
                return rDate >= today && rDate <= in14Days;
            })
            .sort((a, b) => new Date(a.renewal_date).getTime() - new Date(b.renewal_date).getTime());

        return {
            activeCount: activeSubs.length,
            monthlyTotalTry,
            upcoming
        };
    }, [subscriptions]);

    // 3. Link Clicks Total
    const totalClicks = useMemo(() => {
        return links.reduce((sum, l) => sum + (Number(l.clicks) || 0), 0);
    }, [links]);

    // 4. Monitor Services Status
    const monitorStats = useMemo(() => {
        const total = monitors.length;
        const active = monitors.filter(m => m.enabled).length;
        return { total, active };
    }, [monitors]);

    // Helper navigation
    const navigateTo = (tabId: string) => {
        if (onNavigate) {
            onNavigate(tabId);
        }
    };

    const formatCurrency = (val: number, currency: string = "TRY") => {
        const symbol = currency === "USD" ? "$" : currency === "EUR" ? "€" : "₺";
        return `${symbol}${val.toLocaleString("tr-TR", { minimumFractionDigits: 0, maximumFractionDigits: 0 })}`;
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
                            Sistem durumu, son harcamalar, yaklaşan abonelikler ve gelen mesajların anlık özeti.
                        </p>
                    </div>

                    <div className="flex items-center gap-3">
                        <div className="text-right hidden sm:block">
                            <div className="text-xs opacity-75 font-medium">Son Güncelleme</div>
                            <div className="text-xs font-bold">
                                {lastUpdated.toLocaleTimeString("tr-TR", { hour: "2-digit", minute: "2-digit" })}
                            </div>
                        </div>

                        <button
                            onClick={() => fetchOverviewData(true)}
                            disabled={isRefreshing}
                            className="flex items-center gap-2 px-4 py-2.5 rounded-full bg-md-surface-container-lowest hover:bg-md-surface-container-high text-md-on-surface text-sm font-bold m3-shape-transition active:scale-95 disabled:opacity-60 cursor-pointer"
                        >
                            <FaSync size="1em" className={`text-xs ${isRefreshing ? "animate-spin text-md-primary" : ""}`} />
                            <span>Yenile</span>
                        </button>
                    </div>
                </div>
            </div>

            {/* Upcoming Renewals Alert Banner (if any within 14 days) */}
            {subscriptionStats.upcoming.length > 0 && (
                <div className="p-4 md:p-5 rounded-2xl bg-md-warning/10 border border-md-warning/30 backdrop-blur-md flex flex-col md:flex-row items-start md:items-center justify-between gap-4">
                    <div className="flex items-center gap-3">
                        <div className="w-10 h-10 rounded-xl bg-md-warning/20 text-md-warning flex items-center justify-center shrink-0 text-lg">
                            <FaBell size="1em" />
                        </div>
                        <div>
                            <h4 className="text-sm font-bold text-md-on-warning-container ">
                                Yaklaşan Abonelik Yenilemeleri ({subscriptionStats.upcoming.length})
                            </h4>
                            <p className="text-xs text-md-warning ">
                                Önümüzdeki 14 gün içinde ödemesi gerçekleşecek aboneliklerin bulunuyor.
                            </p>
                        </div>
                    </div>

                    <div className="flex flex-wrap items-center gap-2 w-full md:w-auto">
                        {subscriptionStats.upcoming.slice(0, 2).map(sub => (
                            <span
                                key={sub.id}
                                className="px-3 py-1 rounded-lg bg-md-warning/20 text-md-on-warning-container text-xs font-semibold"
                            >
                                {sub.name} ({formatCurrency(sub.price, sub.currency)}) &bull; {sub.renewal_date}
                            </span>
                        ))}
                        <button
                            onClick={() => navigateTo("subscriptions")}
                            className="ml-auto md:ml-2 text-xs font-bold text-md-warning hover:underline flex items-center gap-1"
                        >
                            Tümünü Gör <FaArrowRight size="1em" className="text-[11px]" />
                        </button>
                    </div>
                </div>
            )}

            {/* Quick KPI Stat Cards */}
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-6 gap-4">
                {/* 1. Harcamalar */}
                <div
                    onClick={() => navigateTo("expenses")}
                    className="group cursor-pointer p-5 rounded-2xl bg-md-surface-container border border-md-outline-variant/40 hover:border-md-primary/60 hover:shadow-none transition-all flex flex-col justify-between"
                >
                    <div className="flex justify-between items-start">
                        <div className="w-10 h-10 rounded-xl bg-md-success/10 text-md-success flex items-center justify-center text-lg group-hover:scale-110 transition-transform">
                            <FaWallet size="1em" />
                        </div>
                        <span className="text-xs font-bold text-md-on-surface-variant group-hover:text-md-success transition-colors flex items-center gap-1">
                            Bu Ay <FaChevronRight size="1em" className="text-[11px]" />
                        </span>
                    </div>
                    <div className="mt-4">
                        <div className="text-2xl font-black text-md-on-surface tracking-tight">
                            {formatCurrency(currentMonthExpenses.totalTry, "TRY")}
                        </div>
                        <div className="text-xs text-md-on-surface-variant mt-1 flex items-center justify-between">
                            <span>Aylık Harcama</span>
                            <span className="font-semibold text-md-on-surface">{currentMonthExpenses.count} İşlem</span>
                        </div>
                    </div>
                </div>

                {/* 2. Abonelikler */}
                <div
                    onClick={() => navigateTo("subscriptions")}
                    className="group cursor-pointer p-5 rounded-2xl bg-md-surface-container border border-md-outline-variant/40 hover:border-md-primary/60 hover:shadow-none transition-all flex flex-col justify-between"
                >
                    <div className="flex justify-between items-start">
                        <div className="w-10 h-10 rounded-xl bg-md-info/10 text-md-info flex items-center justify-center text-lg group-hover:scale-110 transition-transform">
                            <FaCreditCard size="1em" />
                        </div>
                        <span className="text-xs font-bold text-md-on-surface-variant group-hover:text-md-info transition-colors flex items-center gap-1">
                            Aktif <FaChevronRight size="1em" className="text-[11px]" />
                        </span>
                    </div>
                    <div className="mt-4">
                        <div className="text-2xl font-black text-md-on-surface tracking-tight">
                            {subscriptionStats.activeCount}
                        </div>
                        <div className="text-xs text-md-on-surface-variant mt-1 flex items-center justify-between">
                            <span>Abonelik</span>
                            <span className="font-semibold text-md-on-surface">
                                ~{formatCurrency(subscriptionStats.monthlyTotalTry, "TRY")}/ay
                            </span>
                        </div>
                    </div>
                </div>

                {/* 3. Mesajlar */}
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
                            {messages.length}
                        </div>
                        <div className="text-xs text-md-on-surface-variant mt-1 flex items-center justify-between">
                            <span>İletişim Mesajı</span>
                            <span className="font-semibold text-md-on-surface">
                                {messages.length > 0 ? "Son: " + new Date(messages[0].timestamp).toLocaleDateString("tr-TR") : "Kutu boş"}
                            </span>
                        </div>
                    </div>
                </div>

                {/* 4. Monitör */}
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
                            <span>{monitorStats.active}/{monitorStats.total}</span>
                            <span className="w-2.5 h-2.5 rounded-full bg-md-success animate-pulse" />
                        </div>
                        <div className="text-xs text-md-on-surface-variant mt-1 flex items-center justify-between">
                            <span>Monitör Projesi</span>
                            <span className="font-semibold text-md-success ">Çalışıyor</span>
                        </div>
                    </div>
                </div>

                {/* 5. Kısa Linkler */}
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
                            {links.length}
                        </div>
                        <div className="text-xs text-md-on-surface-variant mt-1 flex items-center justify-between">
                            <span>Kısa Link</span>
                            <span className="font-semibold text-md-on-surface">{totalClicks} Tıklama</span>
                        </div>
                    </div>
                </div>

                {/* 6. Notlar */}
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
                            {notes.length}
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
                <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-3">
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
                        onClick={() => navigateTo("expenses")}
                        className="flex flex-col items-center justify-center p-4 rounded-2xl bg-md-surface-container-low hover:bg-md-primary-container/50 dark:hover:bg-md-primary-container/40 border border-md-outline-variant/40 hover:border-md-primary/40 transition-all text-center group"
                    >
                        <div className="w-10 h-10 rounded-xl bg-md-success/10 text-md-success flex items-center justify-center mb-2 group-hover:scale-110 transition-transform">
                            <FaWallet size="1em" />
                        </div>
                        <span className="text-xs font-bold text-md-on-surface">Harcama Ekle</span>
                        <span className="text-[11px] text-md-on-surface-variant mt-0.5">AI Fiş veya manuel</span>
                    </button>

                    <button
                        onClick={() => navigateTo("subscriptions")}
                        className="flex flex-col items-center justify-center p-4 rounded-2xl bg-md-surface-container-low hover:bg-md-primary-container/50 dark:hover:bg-md-primary-container/40 border border-md-outline-variant/40 hover:border-md-primary/40 transition-all text-center group"
                    >
                        <div className="w-10 h-10 rounded-xl bg-md-info/10 text-md-info flex items-center justify-center mb-2 group-hover:scale-110 transition-transform">
                            <FaCreditCard size="1em" />
                        </div>
                        <span className="text-xs font-bold text-md-on-surface">Abonelik Yönet</span>
                        <span className="text-[11px] text-md-on-surface-variant mt-0.5">Yenileme & ödemeler</span>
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

            {/* Two Column Detailed Section: Recent Expenses & Top Links */}
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                {/* Son Harcamalar */}
                <div className="bg-md-surface-container rounded-3xl p-6 border border-md-outline-variant/40/80 flex flex-col justify-between">
                    <div>
                        <div className="flex justify-between items-center mb-4">
                            <h3 className="text-base font-bold text-md-on-surface flex items-center gap-2">
                                <FaWallet size="1em" className="text-md-success" /> Son Harcamalar
                            </h3>
                            <button
                                onClick={() => navigateTo("expenses")}
                                className="text-xs font-bold text-md-primary hover:underline flex items-center gap-1"
                            >
                                Tümünü Gör <FaArrowRight size="1em" className="text-[11px]" />
                            </button>
                        </div>

                        {expenses.length === 0 ? (
                            <div className="py-8 text-center text-sm text-md-on-surface-variant">
                                Henüz kayıtlı harcama bulunmuyor.
                            </div>
                        ) : (
                            <div className="divide-y divide-md-outline-variant/30">
                                {expenses.slice(0, 5).map(item => (
                                    <div key={item.id} className="py-3 flex justify-between items-center">
                                        <div className="min-w-0 pr-3">
                                            <div className="text-sm font-semibold text-md-on-surface truncate">
                                                {item.description || "Açıklamasız Harcama"}
                                            </div>
                                            <div className="text-xs text-md-on-surface-variant flex items-center gap-2 mt-0.5">
                                                <span>{item.date}</span>
                                                <span>&bull;</span>
                                                <span className="capitalize">{item.category}</span>
                                            </div>
                                        </div>
                                        <div className="text-sm font-bold text-md-on-surface shrink-0">
                                            {formatCurrency(item.amount, item.currency || "TRY")}
                                        </div>
                                    </div>
                                ))}
                            </div>
                        )}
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

                        {links.length === 0 ? (
                            <div className="py-8 text-center text-sm text-md-on-surface-variant">
                                Henüz oluşturulmuş kısa link bulunmuyor.
                            </div>
                        ) : (
                            <div className="divide-y divide-md-outline-variant/30">
                                {[...links]
                                    .sort((a, b) => (b.clicks || 0) - (a.clicks || 0))
                                    .slice(0, 5)
                                    .map(link => (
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
                                                    {link.clicks || 0} tık
                                                </span>
                                            </div>
                                        </div>
                                    ))}
                            </div>
                        )}
                    </div>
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

                    {messages.length === 0 ? (
                        <div className="py-6 text-center text-sm text-md-on-surface-variant">
                            Gelen kutusu boş.
                        </div>
                    ) : (
                        <div className="space-y-3">
                            {messages.slice(0, 3).map(msg => (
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

                    {notes.length === 0 ? (
                        <div className="py-6 text-center text-sm text-md-on-surface-variant">
                            Henüz kayıtlı bir not yok.
                        </div>
                    ) : (
                        <div className="space-y-3">
                            {notes.slice(0, 3).map(note => (
                                <div
                                    key={note.id}
                                    onClick={() => navigateTo("notes")}
                                    className="p-3.5 rounded-xl bg-md-surface-container-low hover:bg-md-surface-container-high transition-colors cursor-pointer border border-md-outline-variant/30"
                                >
                                    <div className="text-xs font-bold text-md-on-surface truncate">
                                        {note.title || "İsimsiz Not"}
                                    </div>
                                    <div className="text-xs text-md-on-surface-variant line-clamp-2 mt-1 whitespace-pre-line">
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
