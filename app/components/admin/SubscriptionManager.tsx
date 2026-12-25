"use client";
import { toast } from "sonner";
import { exportToCsv, exportToJson } from "@/lib/export-utils";
import { useConfirm } from "./ConfirmDialog";

import React, { useState, useEffect, useMemo, useCallback } from "react";
import { getAuthHeaders } from "@/lib/auth-headers";
import {
    CreditCard as FaCreditCard,
    Plus as FaPlus,
    Trash2 as FaTrash,
    Pencil as FaEdit,
    RefreshCw as FaSync,
    Search as FaSearch,
    ExternalLink as FaExternalLinkAlt,
    Check as FaCheck,
    X as FaTimes,
    AlertCircle as FaExclamationCircle,
    Calendar as FaCalendarAlt,
    Globe as FaGlobe,
    Server as FaServer,
    Code2 as FaCode,
    Bot as FaRobot,
    Cloud as FaCloud,
    Music as FaMusic,
    MoreHorizontal as FaEllipsisH,
    FastForward as FaForward,
    Layers as FaLayerGroup,
    Banknote as FaMoneyBillWave,
    CalendarCheck as FaCalendarCheck,
    Clock as FaClock,
} from "lucide-react";

export interface Subscription {
    id: string;
    name: string;
    category: "hosting" | "domain" | "dev_tools" | "ai" | "service" | "entertainment" | "other";
    price: number;
    currency: "TRY" | "USD" | "EUR" | "GBP";
    billing_cycle: "monthly" | "yearly" | "quarterly" | "one_time";
    renewal_date: string; // YYYY-MM-DD
    status: "active" | "paused" | "cancelled";
    payment_method: string | null;
    auto_renew: boolean;
    url: string | null;
    notes: string | null;
    created_at: string;
    updated_at: string;
}

interface SubscriptionManagerProps {
    authToken: string;
}

const CATEGORIES: Record<string, { label: string; icon: React.ElementType; color: string; bg: string }> = {
    hosting: { label: "Sunucu & Hosting", icon: FaServer, color: "text-md-info", bg: "bg-md-info-container border-md-info/30 " },
    domain: { label: "Alan Adı (Domain)", icon: FaGlobe, color: "text-md-tertiary", bg: "bg-md-tertiary-container/60 border-md-outline-variant/40" },
    dev_tools: { label: "Yazılım & Araçlar", icon: FaCode, color: "text-md-success", bg: "bg-md-success-container border-md-success/30 " },
    ai: { label: "Yapay Zeka (AI)", icon: FaRobot, color: "text-md-tertiary", bg: "bg-md-tertiary-container/60 border-md-outline-variant/40" },
    service: { label: "SaaS & Hizmet", icon: FaCloud, color: "text-md-info", bg: "bg-md-info-container border-md-info/30 " },
    entertainment: { label: "Medya & Eğlence", icon: FaMusic, color: "text-md-error", bg: "bg-md-error-container border-md-error/30 " },
    other: { label: "Diğer", icon: FaLayerGroup, color: "text-md-on-surface-variant", bg: "bg-md-surface-container-high border-md-outline-variant/50" }
};

export default function SubscriptionManager({ authToken }: SubscriptionManagerProps) {
    const confirmAction = useConfirm();
    const [subscriptions, setSubscriptions] = useState<Subscription[]>([]);
    const [isLoading, setIsLoading] = useState<boolean>(true);
    const [isRefreshing, setIsRefreshing] = useState<boolean>(false);
    const [errorMessage, setErrorMessage] = useState<string>("");
    const [tableMissing, setTableMissing] = useState<boolean>(false);
    const [searchQuery, setSearchQuery] = useState<string>("");
    const [filterCategory, setFilterCategory] = useState<string>("all");
    const [filterStatus, setFilterStatus] = useState<string>("all");
    const [sortBy, setSortBy] = useState<"date" | "price_desc" | "name">("date");

    // Modal state
    const [isModalOpen, setIsModalOpen] = useState<boolean>(false);
    const [editingSub, setEditingSub] = useState<Subscription | null>(null);
    const [formName, setFormName] = useState<string>("");
    const [formCategory, setFormCategory] = useState<Subscription["category"]>("hosting");
    const [formPrice, setFormPrice] = useState<string>("");
    const [formCurrency, setFormCurrency] = useState<Subscription["currency"]>("TRY");
    const [formBillingCycle, setFormBillingCycle] = useState<Subscription["billing_cycle"]>("monthly");
    const [formRenewalDate, setFormRenewalDate] = useState<string>("");
    const [formStatus, setFormStatus] = useState<Subscription["status"]>("active");
    const [formPaymentMethod, setFormPaymentMethod] = useState<string>("");
    const [formAutoRenew, setFormAutoRenew] = useState<boolean>(true);
    const [formUrl, setFormUrl] = useState<string>("");
    const [formNotes, setFormNotes] = useState<string>("");
    const [isSubmitting, setIsSubmitting] = useState<boolean>(false);
    const [modalError, setModalError] = useState<string>("");

    // Feedback
    const [deletingId, setDeletingId] = useState<string | null>(null);
    const [advancingId, setAdvancingId] = useState<string | null>(null);

    // Fetch subscriptions
    const fetchSubscriptions = useCallback(async (isSilent = false) => {
        if (!isSilent) setIsLoading(true);
        setIsRefreshing(true);
        setErrorMessage("");
        setTableMissing(false);

        try {
            const res = await fetch("/api/admin/subscriptions", {
                headers: getAuthHeaders(authToken)
            });

            const data = await res.json();
            if (res.ok) {
                setSubscriptions(data.subscriptions || []);
            } else {
                if (data.code === "42P01" || data.error?.includes("relation") || data.error?.includes("does not exist")) {
                    setTableMissing(true);
                }
                setErrorMessage(data.error || "Abonelikler yüklenirken bir hata oluştu.");
            }
        } catch {
            setErrorMessage("Bağlantı hatası: Sunucuya ulaşılamadı.");
        } finally {
            setIsLoading(false);
            setIsRefreshing(false);
        }
    }, [authToken]);

    useEffect(() => {
        fetchSubscriptions();
    }, [fetchSubscriptions]);

    // Open Modal for Create
    const handleOpenCreateModal = () => {
        setEditingSub(null);
        setFormName("");
        setFormCategory("hosting");
        setFormPrice("");
        setFormCurrency("TRY");
        setFormBillingCycle("monthly");
        const today = new Date().toISOString().split("T")[0];
        setFormRenewalDate(today);
        setFormStatus("active");
        setFormPaymentMethod("");
        setFormAutoRenew(true);
        setFormUrl("");
        setFormNotes("");
        setModalError("");
        setIsModalOpen(true);
    };

    // Open Modal for Edit
    const handleOpenEditModal = (sub: Subscription) => {
        setEditingSub(sub);
        setFormName(sub.name);
        setFormCategory(sub.category);
        setFormPrice(sub.price.toString());
        setFormCurrency(sub.currency);
        setFormBillingCycle(sub.billing_cycle);
        setFormRenewalDate(sub.renewal_date);
        setFormStatus(sub.status);
        setFormPaymentMethod(sub.payment_method || "");
        setFormAutoRenew(sub.auto_renew);
        setFormUrl(sub.url || "");
        setFormNotes(sub.notes || "");
        setModalError("");
        setIsModalOpen(true);
    };

    // Submit form
    const handleSubmitForm = async (e: React.FormEvent) => {
        e.preventDefault();
        setModalError("");

        if (!formName.trim() || !formPrice || !formRenewalDate) {
            setModalError("Abonelik adı, fiyat ve yenileme tarihi zorunludur.");
            return;
        }

        setIsSubmitting(true);
        try {
            const isEditing = Boolean(editingSub);
            const endpoint = "/api/admin/subscriptions";
            const method = isEditing ? "PUT" : "POST";
            const payload: any = {
                name: formName,
                category: formCategory,
                price: parseFloat(formPrice),
                currency: formCurrency,
                billing_cycle: formBillingCycle,
                renewal_date: formRenewalDate,
                status: formStatus,
                payment_method: formPaymentMethod,
                auto_renew: formAutoRenew,
                url: formUrl,
                notes: formNotes
            };

            if (isEditing && editingSub) {
                payload.id = editingSub.id;
            }

            const res = await fetch(endpoint, {
                method,
                headers: getAuthHeaders(authToken, { "Content-Type": "application/json" }),
                body: JSON.stringify(payload)
            });

            const result = await res.json();
            if (res.ok) {
                setIsModalOpen(false);
                fetchSubscriptions(true);
            } else {
                setModalError(result.error || "İşlem sırasında bir hata oluştu.");
            }
        } catch (err: any) {
            setModalError("Sunucu hatası: " + err.message);
        } finally {
            setIsSubmitting(false);
        }
    };

    // Advance cycle ("Ödendi / 1 Dönem İlerlet")
    const handleAdvanceCycle = async (sub: Subscription) => {
        setAdvancingId(sub.id);
        try {
            const res = await fetch("/api/admin/subscriptions", {
                method: "PUT",
                headers: getAuthHeaders(authToken, { "Content-Type": "application/json" }),
                body: JSON.stringify({
                    id: sub.id,
                    renewal_date: sub.renewal_date,
                    billing_cycle: sub.billing_cycle,
                    advance_cycle: true
                })
            });

            if (res.ok) {
                fetchSubscriptions(true);
            } else {
                const data = await res.json();
                toast.error(data.error || "İlerleme işlemi başarısız.");
            }
        } catch {
            toast.error("Bağlantı hatası.");
        } finally {
            setAdvancingId(null);
        }
    };

    // Delete subscription
    const handleDeleteSub = async (id: string) => {
        if (!await confirmAction("Bu aboneliği silmek istediğinize emin misiniz?")) return;

        setDeletingId(id);
        try {
            const res = await fetch("/api/admin/subscriptions", {
                method: "DELETE",
                headers: getAuthHeaders(authToken, { "Content-Type": "application/json" }),
                body: JSON.stringify({ id })
            });

            if (res.ok) {
                setSubscriptions(prev => prev.filter(s => s.id !== id));
            } else {
                const data = await res.json();
                toast.error(data.error || "Silinirken hata oluştu.");
            }
        } catch {
            toast.error("Bağlantı hatası.");
        } finally {
            setDeletingId(null);
        }
    };

    // Day countdown calculation
    const getDaysRemaining = (dateString: string) => {
        const today = new Date();
        today.setHours(0, 0, 0, 0);
        const target = new Date(dateString);
        target.setHours(0, 0, 0, 0);
        const diffMs = target.getTime() - today.getTime();
        return Math.round(diffMs / (1000 * 60 * 60 * 24));
    };

    // Financial Metrics
    const metrics = useMemo(() => {
        let monthlyTRY = 0;
        let monthlyUSD = 0;
        let monthlyEUR = 0;

        let activeCount = 0;
        let upcoming7Days = 0;
        let upcoming30Days = 0;

        subscriptions.forEach(sub => {
            if (sub.status === "active") {
                activeCount++;

                // Aylık eşdeğer hesaplama
                let monthlyPrice = Number(sub.price) || 0;
                if (sub.billing_cycle === "yearly") monthlyPrice = monthlyPrice / 12;
                else if (sub.billing_cycle === "quarterly") monthlyPrice = monthlyPrice / 3;
                else if (sub.billing_cycle === "one_time") monthlyPrice = 0;

                if (sub.currency === "TRY") monthlyTRY += monthlyPrice;
                else if (sub.currency === "USD") monthlyUSD += monthlyPrice;
                else if (sub.currency === "EUR") monthlyEUR += monthlyPrice;

                // Gün kontrolü
                const days = getDaysRemaining(sub.renewal_date);
                if (days >= 0 && days <= 7) upcoming7Days++;
                if (days >= 0 && days <= 30) upcoming30Days++;
            }
        });

        return {
            monthlyTRY: Math.round(monthlyTRY),
            monthlyUSD: Math.round(monthlyUSD * 10) / 10,
            monthlyEUR: Math.round(monthlyEUR * 10) / 10,
            activeCount,
            upcoming7Days,
            upcoming30Days
        };
    }, [subscriptions]);

    // Filtered & Sorted Subscriptions
    const filteredSubs = useMemo(() => {
        return subscriptions
            .filter(sub => {
                const query = searchQuery.toLowerCase().trim();
                const matchesSearch =
                    !query ||
                    sub.name.toLowerCase().includes(query) ||
                    (sub.payment_method && sub.payment_method.toLowerCase().includes(query)) ||
                    (sub.notes && sub.notes.toLowerCase().includes(query));

                if (!matchesSearch) return false;

                if (filterCategory !== "all" && sub.category !== filterCategory) return false;
                if (filterStatus !== "all" && sub.status !== filterStatus) return false;

                return true;
            })
            .sort((a, b) => {
                if (sortBy === "price_desc") return (b.price || 0) - (a.price || 0);
                if (sortBy === "name") return a.name.localeCompare(b.name);
                return new Date(a.renewal_date).getTime() - new Date(b.renewal_date).getTime();
            });
    }, [subscriptions, searchQuery, filterCategory, filterStatus, sortBy]);

    return (
        <div className="space-y-6">
            {/* Top Bar */}
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 bg-md-surface-container p-5 rounded-2xl border border-md-outline-variant/40">
                <div className="flex items-center gap-3">
                    <div className="w-10 h-10 rounded-xl bg-md-primary-container/60 bg-md-primary-container/60 text-md-primary flex items-center justify-center text-lg">
                        <FaCreditCard size="1em" />
                    </div>
                    <div>
                        <h2 className="text-xl font-bold text-md-on-surface">Abonelik & Domain Takibi</h2>
                        <p className="text-xs text-md-on-surface-variant">
                            SaaS araçları, alan adları, sunucular ve düzenli ödemelerinizi yönetin.
                        </p>
                    </div>
                </div>

                <div className="flex items-center gap-2 flex-wrap">
                    {subscriptions.length > 0 && (
                        <>
                            <button
                                type="button"
                                onClick={() => {
                                    exportToCsv(
                                        `abonelikler-${new Date().toISOString().slice(0, 10)}.csv`,
                                        subscriptions as unknown as Record<string, unknown>[],
                                        [
                                            { key: "name", label: "Ad" },
                                            { key: "category", label: "Kategori" },
                                            { key: "price", label: "Fiyat" },
                                            { key: "currency", label: "Para Birimi" },
                                            { key: "billing_cycle", label: "Döngü" },
                                            { key: "renewal_date", label: "Yenileme Tarihi" },
                                            { key: "status", label: "Durum" },
                                        ]
                                    );
                                    toast.success(`${subscriptions.length} abonelik CSV olarak indirildi.`);
                                }}
                                className="px-3 py-2.5 rounded-full bg-md-surface-container-high hover:bg-md-secondary-container text-md-on-surface hover:text-md-on-secondary-container text-xs font-bold transition-colors cursor-pointer"
                                title="CSV olarak dışa aktar"
                            >
                                CSV
                            </button>
                            <button
                                type="button"
                                onClick={() => {
                                    exportToJson(
                                        `abonelikler-${new Date().toISOString().slice(0, 10)}.json`,
                                        subscriptions
                                    );
                                    toast.success(`${subscriptions.length} abonelik JSON olarak indirildi.`);
                                }}
                                className="px-3 py-2.5 rounded-full bg-md-surface-container-high hover:bg-md-secondary-container text-md-on-surface hover:text-md-on-secondary-container text-xs font-bold transition-colors cursor-pointer"
                                title="JSON olarak dışa aktar"
                            >
                                JSON
                            </button>
                        </>
                    )}
                    <button
                        onClick={() => fetchSubscriptions()}
                        disabled={isRefreshing}
                        title="Yenile"
                        className="p-3 bg-md-surface-container-high text-md-on-surface-variant hover:text-md-on-surface rounded-xl text-sm font-semibold transition-all hover:scale-105 active:scale-95 disabled:opacity-50"
                    >
                        <FaSync size="1em" className={isRefreshing ? "animate-spin" : ""} />
                    </button>
                    <button
                        onClick={handleOpenCreateModal}
                        className="flex items-center gap-2 px-5 py-3 bg-md-primary text-md-on-primary rounded-full font-bold text-sm hover:scale-[1.02] active:scale-[0.98] transition-all"
                    >
                        <FaPlus size="1em" /> Yeni Abonelik Ekle
                    </button>
                </div>
            </div>

            {/* Table Missing Alert */}
            {tableMissing && (
                <div className="p-5 bg-md-warning-container border border-md-warning/30 rounded-2xl text-md-on-warning-container flex items-start gap-4">
                    <FaExclamationCircle size="1em" className="text-2xl flex-shrink-0 text-md-warning mt-1" />
                    <div className="space-y-1 text-sm">
                        <h4 className="font-bold text-base">Veritabanı Tablosu Henüz Oluşturulmamış</h4>
                        <p className="text-md-on-warning-container ">
                            Abonelikler modülünü kullanabilmek için <code className="px-2 py-0.5 rounded bg-md-warning-container font-mono">lib/supabase/schema_links_subscriptions.sql</code> dosyasındaki SQL kodunu Supabase &gt; SQL Editor alanında çalıştırın.
                        </p>
                    </div>
                </div>
            )}

            {/* General Error Message */}
            {errorMessage && !tableMissing && (
                <div className="p-4 bg-md-error-container border border-md-error/30 rounded-xl text-md-error text-sm font-medium flex items-center justify-between">
                    <span>{errorMessage}</span>
                    <button onClick={() => fetchSubscriptions()} className="underline hover:no-underline text-xs">Tekrar Dene</button>
                </div>
            )}

            {/* Financial Overview Cards */}
            <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
                <div className="bg-md-surface-container p-5 rounded-2xl border border-md-outline-variant/40">
                    <div className="flex items-center justify-between text-md-on-surface-variant mb-2">
                        <span className="text-xs font-semibold uppercase tracking-wider">Aylık Sabit Maliyet</span>
                        <FaMoneyBillWave size="1em" className="text-md-success text-sm" />
                    </div>
                    <div className="text-2xl font-extrabold text-md-on-surface">
                        {metrics.monthlyTRY > 0 && `${metrics.monthlyTRY.toLocaleString("tr-TR")} ₺`}
                        {metrics.monthlyTRY > 0 && metrics.monthlyUSD > 0 && " + "}
                        {metrics.monthlyUSD > 0 && `$${metrics.monthlyUSD}`}
                        {metrics.monthlyTRY === 0 && metrics.monthlyUSD === 0 && "0 ₺"}
                    </div>
                    <div className="text-xs text-md-on-surface-variant mt-1">
                        Yıllık tahmini: ~{((metrics.monthlyTRY * 12)).toLocaleString("tr-TR")} ₺ {metrics.monthlyUSD > 0 && `+ $${metrics.monthlyUSD * 12}`}
                    </div>
                </div>

                <div className="bg-md-surface-container p-5 rounded-2xl border border-md-outline-variant/40">
                    <div className="flex items-center justify-between text-md-on-surface-variant mb-2">
                        <span className="text-xs font-semibold uppercase tracking-wider">7 Gün İçinde</span>
                        <FaClock size="1em" className="text-md-warning text-sm" />
                    </div>
                    <div className="text-2xl font-extrabold text-md-on-surface">
                        {metrics.upcoming7Days}
                    </div>
                    <div className="text-xs text-md-warning mt-1 font-medium">
                        {metrics.upcoming7Days > 0 ? "Yaklaşan yenileme var!" : "Yakında ödeme yok"}
                    </div>
                </div>

                <div className="bg-md-surface-container p-5 rounded-2xl border border-md-outline-variant/40">
                    <div className="flex items-center justify-between text-md-on-surface-variant mb-2">
                        <span className="text-xs font-semibold uppercase tracking-wider">30 Gün İçinde</span>
                        <FaCalendarCheck size="1em" className="text-md-primary text-sm" />
                    </div>
                    <div className="text-2xl font-extrabold text-md-on-surface">
                        {metrics.upcoming30Days} servis
                    </div>
                    <div className="text-xs text-md-on-surface-variant mt-1">
                        Önümüzdeki bir ayda ödenecek
                    </div>
                </div>

                <div className="bg-md-surface-container p-5 rounded-2xl border border-md-outline-variant/40">
                    <div className="flex items-center justify-between text-md-on-surface-variant mb-2">
                        <span className="text-xs font-semibold uppercase tracking-wider">Aktif Servisler</span>
                        <FaLayerGroup size="1em" className="text-md-info text-sm" />
                    </div>
                    <div className="text-2xl font-extrabold text-md-on-surface">
                        {metrics.activeCount} <span className="text-sm font-normal text-md-on-surface-variant">/ {subscriptions.length}</span>
                    </div>
                    <div className="text-xs text-md-on-surface-variant mt-1">
                        {subscriptions.length - metrics.activeCount} duraklatılmış veya iptal
                    </div>
                </div>
            </div>

            {/* Search and Filters */}
            <div className="flex flex-col md:flex-row items-stretch md:items-center justify-between gap-3 bg-md-surface-container p-3 rounded-2xl border border-md-outline-variant/40">
                <div className="relative flex-1">
                    <FaSearch size="1em" className="absolute left-4 top-1/2 -translate-y-1/2 text-md-on-surface-variant text-sm" />
                    <input
                        type="text"
                        value={searchQuery}
                        onChange={e => setSearchQuery(e.target.value)}
                        placeholder="Abonelik adı, kart veya notlarda ara..."
                        className="w-full pl-11 pr-4 py-2.5 bg-md-surface-container-high border border-md-outline-variant/50 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-md-primary text-md-on-surface"
                    />
                    {searchQuery && (
                        <button
                            onClick={() => setSearchQuery("")}
                            className="absolute right-3 top-1/2 -translate-y-1/2 text-md-on-surface-variant hover:text-md-on-surface-variant p-1"
                        >
                            <FaTimes size="1em" />
                        </button>
                    )}
                </div>

                <div className="flex items-center gap-2 overflow-x-auto pb-1 md:pb-0">
                    {/* Status Filter */}
                    <select
                        value={filterStatus}
                        onChange={e => setFilterStatus(e.target.value)}
                        className="px-3 py-2 bg-md-surface-container-high border border-md-outline-variant/50 rounded-xl text-xs font-semibold text-md-on-surface focus:outline-none focus:ring-2 focus:ring-md-primary"
                    >
                        <option value="all">Tüm Durumlar</option>
                        <option value="active">Sadece Aktif</option>
                        <option value="paused">Duraklatıldı</option>
                        <option value="cancelled">İptal Edildi</option>
                    </select>

                    {/* Category Filter */}
                    <select
                        value={filterCategory}
                        onChange={e => setFilterCategory(e.target.value)}
                        className="px-3 py-2 bg-md-surface-container-high border border-md-outline-variant/50 rounded-xl text-xs font-semibold text-md-on-surface focus:outline-none focus:ring-2 focus:ring-md-primary"
                    >
                        <option value="all">Tüm Kategoriler</option>
                        {Object.entries(CATEGORIES).map(([key, cat]) => (
                            <option key={key} value={key}>{cat.label}</option>
                        ))}
                    </select>

                    {/* Sort By */}
                    <select
                        value={sortBy}
                        onChange={e => setSortBy(e.target.value as any)}
                        className="px-3 py-2 bg-md-surface-container-high border border-md-outline-variant/50 rounded-xl text-xs font-semibold text-md-on-surface focus:outline-none focus:ring-2 focus:ring-md-primary"
                    >
                        <option value="date">Yenileme Tarihine Göre</option>
                        <option value="price_desc">Fiyata Göre (Yüksek-Düşük)</option>
                        <option value="name">İsme Göre (A-Z)</option>
                    </select>
                </div>
            </div>

            {/* Subscriptions Grid */}
            {isLoading ? (
                <div className="py-20 text-center text-md-on-surface-variant">
                    <FaSync size="1em" className="animate-spin text-3xl mx-auto mb-3 text-md-primary" />
                    <p className="text-sm font-medium">Abonelikler yükleniyor...</p>
                </div>
            ) : filteredSubs.length === 0 ? (
                <div className="py-16 text-center bg-md-surface-container-low rounded-3xl border border-dashed border-md-outline-variant border-md-outline-variant/40 p-8">
                    <div className="w-16 h-16 rounded-2xl bg-md-primary-container text-md-primary flex items-center justify-center text-2xl mx-auto mb-4">
                        <FaCreditCard size="1em" />
                    </div>
                    <h3 className="text-lg font-bold text-md-on-surface mb-1">
                        {searchQuery ? "Aramaya uygun abonelik bulunamadı" : "Henüz bir abonelik veya domain eklenmemiş"}
                    </h3>
                    <p className="text-sm text-md-on-surface-variant max-w-md mx-auto mb-5">
                        {searchQuery ? "Filtreleri temizleyip tekrar deneyin." : "Vercel, Supabase, Domainleriniz veya AI araçlarınızı ekleyerek son ödeme tarihlerini kaçırmayın."}
                    </p>
                    {!searchQuery && (
                        <button
                            onClick={handleOpenCreateModal}
                            className="inline-flex items-center gap-2 px-5 py-2.5 bg-md-primary hover:opacity-90 text-md-on-primary rounded-full text-sm font-bold transition-all"
                        >
                            <FaPlus size="1em" /> İlk Aboneliği Ekle
                        </button>
                    )}
                </div>
            ) : (
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                    {filteredSubs.map(sub => {
                        const days = getDaysRemaining(sub.renewal_date);
                        const categoryMeta = CATEGORIES[sub.category] || CATEGORIES.other;
                        const CategoryIcon = categoryMeta.icon;

                        // Countdown styling
                        let badgeBg = "bg-md-success-container text-md-success border-md-success/30 ";
                        let badgeText = `${days} gün kaldı`;

                        if (sub.status !== "active") {
                            badgeBg = "bg-md-surface-container-high text-md-on-surface-variant border-md-outline-variant/50";
                            badgeText = sub.status === "paused" ? "Duraklatıldı" : "İptal Edildi";
                        } else if (days < 0) {
                            badgeBg = "bg-md-error-container text-md-error border-md-error/30 ";
                            badgeText = `${Math.abs(days)} gün geçti!`;
                        } else if (days === 0) {
                            badgeBg = "bg-md-error text-md-on-error animate-pulse font-extrabold shadow-sm";
                            badgeText = "Bugün Yenileniyor!";
                        } else if (days <= 3) {
                            badgeBg = "bg-md-warning-container text-md-warning border-md-warning/30 font-bold";
                            badgeText = `${days} gün kaldı!`;
                        }

                        const cycleLabel = {
                            monthly: "Aylık",
                            yearly: "Yıllık",
                            quarterly: "3 Aylık",
                            one_time: "Tek Seferlik"
                        }[sub.billing_cycle] || sub.billing_cycle;

                        return (
                            <div
                                key={sub.id}
                                className={`flex flex-col justify-between bg-md-surface-container backdrop-blur-xl p-5 rounded-2xl border transition-all hover:shadow-md ${sub.status === "active"
                                    ? "border-md-outline-variant/40 hover:border-md-primary/40 "
                                    : "border-md-outline-variant/30 opacity-60 bg-md-surface-container-low"
                                    }`}
                            >
                                {/* Card Header */}
                                <div>
                                    <div className="flex items-start justify-between gap-3 mb-3">
                                        <div className="flex items-center gap-2.5">
                                            <div className={`w-9 h-9 rounded-xl flex items-center justify-center text-sm border ${categoryMeta.bg} ${categoryMeta.color}`}>
                                                <CategoryIcon />
                                            </div>
                                            <div>
                                                <h3 className="font-bold text-base text-md-on-surface leading-tight">
                                                    {sub.name}
                                                </h3>
                                                <span className="text-xs text-md-on-surface-variant">
                                                    {categoryMeta.label}
                                                </span>
                                            </div>
                                        </div>

                                        {/* Countdown / Status Badge */}
                                        <span className={`px-2.5 py-1 rounded-lg text-xs font-semibold border ${badgeBg}`}>
                                            {badgeText}
                                        </span>
                                    </div>

                                    {/* Price & Cycle */}
                                    <div className="flex items-baseline gap-1.5 my-3 pb-3 border-b border-md-outline-variant/30">
                                        <span className="text-2xl font-black text-md-on-surface">
                                            {sub.currency === "TRY" ? `${sub.price} ₺` : `${sub.currency === "USD" ? "$" : sub.currency === "EUR" ? "€" : sub.currency} ${sub.price}`}
                                        </span>
                                        <span className="text-xs font-medium text-md-on-surface-variant">
                                            / {cycleLabel}
                                        </span>
                                    </div>

                                    {/* Details */}
                                    <div className="space-y-1.5 text-xs text-md-on-surface-variant mb-4">
                                        <div className="flex items-center justify-between">
                                            <span className="text-md-on-surface-variant">Yenileme Tarihi:</span>
                                            <span className="font-semibold text-md-on-surface flex items-center gap-1">
                                                <FaCalendarAlt size="1em" className="text-[11px] text-md-primary" />
                                                {new Date(sub.renewal_date).toLocaleDateString("tr-TR", { day: "numeric", month: "long", year: "numeric" })}
                                            </span>
                                        </div>

                                        {sub.payment_method && (
                                            <div className="flex items-center justify-between">
                                                <span className="text-md-on-surface-variant">Ödeme Yöntemi:</span>
                                                <span className="font-medium text-md-on-surface">
                                                    {sub.payment_method}
                                                </span>
                                            </div>
                                        )}

                                        {sub.notes && (
                                            <p className="text-xs text-md-on-surface-variant italic bg-md-surface-container-low p-2 rounded-lg mt-2">
                                                {sub.notes}
                                            </p>
                                        )}
                                    </div>
                                </div>

                                {/* Card Footer Actions */}
                                <div className="flex items-center justify-between gap-2 pt-3 border-t border-md-outline-variant/30">
                                    <div className="flex items-center gap-1.5">
                                        {/* Advance Cycle ("Ödendi") Button */}
                                        <button
                                            onClick={() => handleAdvanceCycle(sub)}
                                            disabled={advancingId === sub.id}
                                            className="inline-flex items-center gap-1.5 px-3 py-1.5 bg-md-success-container text-md-success hover:bg-md-success/20 rounded-xl text-xs font-bold transition-all disabled:opacity-50"
                                            title="Ödendi olarak işaretle ve bir sonraki döneme ilerlet"
                                        >
                                            <FaForward size="1em" className={advancingId === sub.id ? "animate-pulse" : "text-[11px]"} />
                                            <span>Ödendi</span>
                                        </button>

                                        {/* Portal URL */}
                                        {sub.url && (
                                            <a
                                                href={sub.url}
                                                target="_blank"
                                                rel="noopener noreferrer"
                                                className="p-2 bg-md-surface-container-high text-md-on-surface-variant hover:text-md-primary rounded-xl text-xs transition-colors"
                                                title="Sağlayıcı Yönetim Paneline Git"
                                            >
                                                <FaExternalLinkAlt size="1em" />
                                            </a>
                                        )}
                                    </div>

                                    <div className="flex items-center gap-1">
                                        {/* Edit */}
                                        <button
                                            onClick={() => handleOpenEditModal(sub)}
                                            className="p-2 bg-md-surface-container-high text-md-on-surface-variant hover:text-md-primary rounded-xl text-xs transition-colors"
                                            title="Düzenle"
                                        >
                                            <FaEdit size="1em" />
                                        </button>

                                        {/* Delete */}
                                        <button
                                            onClick={() => handleDeleteSub(sub.id)}
                                            disabled={deletingId === sub.id}
                                            className="p-2 bg-md-error-container text-md-error hover:bg-md-error/20 rounded-xl text-xs transition-colors disabled:opacity-50"
                                            title="Sil"
                                        >
                                            <FaTrash size="1em" className={deletingId === sub.id ? "animate-spin" : ""} />
                                        </button>
                                    </div>
                                </div>
                            </div>
                        );
                    })}
                </div>
            )}

            {/* Modal: Create / Edit Subscription */}
            {isModalOpen && (
                <div className="fixed inset-0 z-50 bg-black/60 backdrop-blur-sm flex items-center justify-center p-4">
                    <div className="w-full max-w-lg bg-md-surface-container rounded-3xl border border-md-outline-variant/40 shadow-2xl overflow-hidden animate-in fade-in zoom-in-95 duration-150">
                        {/* Header */}
                        <div className="flex items-center justify-between p-6 border-b border-md-outline-variant/30">
                            <div className="flex items-center gap-3">
                                <div className="w-10 h-10 rounded-xl bg-md-primary text-md-on-primary flex items-center justify-center">
                                    <FaCreditCard size="1em" />
                                </div>
                                <div>
                                    <h3 className="font-bold text-lg text-md-on-surface">
                                        {editingSub ? "Aboneliği Düzenle" : "Yeni Abonelik / Domain Ekle"}
                                    </h3>
                                    <p className="text-xs text-md-on-surface-variant">
                                        Yenileme ve maliyet takibi için bilgileri doldurun.
                                    </p>
                                </div>
                            </div>
                            <button
                                onClick={() => setIsModalOpen(false)}
                                className="w-8 h-8 rounded-full bg-md-surface-container-high text-md-on-surface-variant hover:text-md-on-surface flex items-center justify-center transition-colors"
                            >
                                <FaTimes size="1em" />
                            </button>
                        </div>

                        {/* Form */}
                        <form onSubmit={handleSubmitForm} className="p-6 space-y-4 max-h-[80vh] overflow-y-auto">
                            {modalError && (
                                <div className="p-3 bg-md-error-container border border-md-error/30 rounded-xl text-md-error text-xs font-semibold">
                                    {modalError}
                                </div>
                            )}

                            {/* Name */}
                            <div>
                                <label className="block text-xs font-bold text-md-on-surface uppercase tracking-wider mb-1.5">
                                    Abonelik / Servis Adı *
                                </label>
                                <input
                                    type="text"
                                    value={formName}
                                    onChange={e => setFormName(e.target.value)}
                                    placeholder="Örn: Vercel Pro, Supabase, kuyucu.dev Domain, ChatGPT Plus..."
                                    className="w-full px-4 py-2.5 bg-md-surface-container-high/70 border border-md-outline-variant/50 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-md-primary text-md-on-surface"
                                    required
                                    autoFocus
                                />
                            </div>

                            {/* Category & Status */}
                            <div className="grid grid-cols-2 gap-3">
                                <div>
                                    <label className="block text-xs font-bold text-md-on-surface uppercase tracking-wider mb-1.5">
                                        Kategori
                                    </label>
                                    <select
                                        value={formCategory}
                                        onChange={e => setFormCategory(e.target.value as any)}
                                        className="w-full px-3 py-2.5 bg-md-surface-container-high/70 border border-md-outline-variant/50 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-md-primary text-md-on-surface"
                                    >
                                        {Object.entries(CATEGORIES).map(([key, cat]) => (
                                            <option key={key} value={key}>{cat.label}</option>
                                        ))}
                                    </select>
                                </div>

                                <div>
                                    <label className="block text-xs font-bold text-md-on-surface uppercase tracking-wider mb-1.5">
                                        Durum
                                    </label>
                                    <select
                                        value={formStatus}
                                        onChange={e => setFormStatus(e.target.value as any)}
                                        className="w-full px-3 py-2.5 bg-md-surface-container-high/70 border border-md-outline-variant/50 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-md-primary text-md-on-surface"
                                    >
                                        <option value="active">Aktif</option>
                                        <option value="paused">Duraklatıldı</option>
                                        <option value="cancelled">İptal Edildi</option>
                                    </select>
                                </div>
                            </div>

                            {/* Price & Currency & Billing Cycle */}
                            <div className="grid grid-cols-3 gap-3">
                                <div>
                                    <label className="block text-xs font-bold text-md-on-surface uppercase tracking-wider mb-1.5">
                                        Fiyat *
                                    </label>
                                    <input
                                        type="number"
                                        step="0.01"
                                        value={formPrice}
                                        onChange={e => setFormPrice(e.target.value)}
                                        placeholder="0.00"
                                        className="w-full px-3 py-2.5 bg-md-surface-container-high/70 border border-md-outline-variant/50 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-md-primary text-md-on-surface"
                                        required
                                    />
                                </div>

                                <div>
                                    <label className="block text-xs font-bold text-md-on-surface uppercase tracking-wider mb-1.5">
                                        Para Birimi
                                    </label>
                                    <select
                                        value={formCurrency}
                                        onChange={e => setFormCurrency(e.target.value as any)}
                                        className="w-full px-3 py-2.5 bg-md-surface-container-high/70 border border-md-outline-variant/50 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-md-primary text-md-on-surface"
                                    >
                                        <option value="TRY">TRY (₺)</option>
                                        <option value="USD">USD ($)</option>
                                        <option value="EUR">EUR (€)</option>
                                        <option value="GBP">GBP (£)</option>
                                    </select>
                                </div>

                                <div>
                                    <label className="block text-xs font-bold text-md-on-surface uppercase tracking-wider mb-1.5">
                                        Periyot
                                    </label>
                                    <select
                                        value={formBillingCycle}
                                        onChange={e => setFormBillingCycle(e.target.value as any)}
                                        className="w-full px-3 py-2.5 bg-md-surface-container-high/70 border border-md-outline-variant/50 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-md-primary text-md-on-surface"
                                    >
                                        <option value="monthly">Aylık</option>
                                        <option value="yearly">Yıllık</option>
                                        <option value="quarterly">3 Aylık</option>
                                        <option value="one_time">Tek Sefer</option>
                                    </select>
                                </div>
                            </div>

                            {/* Renewal Date & Payment Method */}
                            <div className="grid grid-cols-2 gap-3">
                                <div>
                                    <label className="block text-xs font-bold text-md-on-surface uppercase tracking-wider mb-1.5">
                                        Yenileme Tarihi *
                                    </label>
                                    <input
                                        type="date"
                                        value={formRenewalDate}
                                        onChange={e => setFormRenewalDate(e.target.value)}
                                        className="w-full px-3 py-2.5 bg-md-surface-container-high/70 border border-md-outline-variant/50 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-md-primary text-md-on-surface"
                                        required
                                    />
                                </div>

                                <div>
                                    <label className="block text-xs font-bold text-md-on-surface uppercase tracking-wider mb-1.5">
                                        Ödeme Yöntemi
                                    </label>
                                    <input
                                        type="text"
                                        value={formPaymentMethod}
                                        onChange={e => setFormPaymentMethod(e.target.value)}
                                        placeholder="Örn: Enpara Sanal Kart..."
                                        className="w-full px-3 py-2.5 bg-md-surface-container-high/70 border border-md-outline-variant/50 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-md-primary text-md-on-surface"
                                    />
                                </div>
                            </div>

                            {/* Portal URL */}
                            <div>
                                <label className="block text-xs font-bold text-md-on-surface uppercase tracking-wider mb-1.5">
                                    Giriş / Yönetim Paneli Linki (Opsiyonel)
                                </label>
                                <input
                                    type="url"
                                    value={formUrl}
                                    onChange={e => setFormUrl(e.target.value)}
                                    placeholder="https://vercel.com/dashboard..."
                                    className="w-full px-4 py-2.5 bg-md-surface-container-high/70 border border-md-outline-variant/50 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-md-primary text-md-on-surface"
                                />
                            </div>

                            {/* Notes */}
                            <div>
                                <label className="block text-xs font-bold text-md-on-surface uppercase tracking-wider mb-1.5">
                                    Notlar / Hatırlatma
                                </label>
                                <textarea
                                    value={formNotes}
                                    onChange={e => setFormNotes(e.target.value)}
                                    rows={2}
                                    placeholder="Örn: 2026 Kasım'a kadar indirimli, iptal etmek için 15 gün önce bildir..."
                                    className="w-full px-4 py-2 bg-md-surface-container-high/70 border border-md-outline-variant/50 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-md-primary text-md-on-surface resize-none"
                                />
                            </div>

                            {/* Footer */}
                            <div className="flex items-center justify-end gap-3 pt-4 border-t border-md-outline-variant/30">
                                <button
                                    type="button"
                                    onClick={() => setIsModalOpen(false)}
                                    className="px-5 py-2.5 rounded-xl font-bold text-sm text-md-on-surface-variant hover:bg-md-surface-container-high transition-colors"
                                >
                                    Vazgeç
                                </button>
                                <button
                                    type="submit"
                                    disabled={isSubmitting}
                                    className="px-6 py-2.5 rounded-full font-bold text-sm bg-md-primary hover:opacity-90 text-md-on-primary transition-all disabled:opacity-50"
                                >
                                    {isSubmitting ? "Kaydediliyor..." : editingSub ? "Güncelle" : "Ekle"}
                                </button>
                            </div>
                        </form>
                    </div>
                </div>
            )}
        </div>
    );
}
