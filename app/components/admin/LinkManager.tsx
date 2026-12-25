"use client";
import { toast } from "sonner";
import { useConfirm } from "./ConfirmDialog";

import React, { useState, useEffect, useMemo, useCallback } from "react";
import { getAuthHeaders } from "@/lib/auth-headers";
import {
    Link2 as FaLink,
    Plus as FaPlus,
    Trash2 as FaTrash,
    Pencil as FaEdit,
    RefreshCw as FaSync,
    Search as FaSearch,
    Copy as FaCopy,
    Check as FaCheck,
    ExternalLink as FaExternalLinkAlt,
    MousePointer2 as FaMousePointer,
    ToggleRight as FaToggleOn,
    ToggleLeft as FaToggleOff,
    X as FaTimes,
    AlertCircle as FaExclamationCircle,
    Calendar as FaCalendarAlt,
    TrendingUp as FaChartLine,
    Globe as FaGlobe,
    Zap as FaBolt,
} from "lucide-react";

export interface ShortLink {
    id: string;
    slug: string;
    title: string;
    target_url: string;
    description: string | null;
    clicks: number;
    is_active: boolean;
    last_clicked_at: string | null;
    created_at: string;
    updated_at: string;
}

interface LinkManagerProps {
    authToken: string;
}

export default function LinkManager({ authToken }: LinkManagerProps) {
    const confirmAction = useConfirm();
    const [links, setLinks] = useState<ShortLink[]>([]);
    const [isLoading, setIsLoading] = useState<boolean>(true);
    const [isRefreshing, setIsRefreshing] = useState<boolean>(false);
    const [errorMessage, setErrorMessage] = useState<string>("");
    const [tableMissing, setTableMissing] = useState<boolean>(false);
    const [searchQuery, setSearchQuery] = useState<string>("");
    const [filterStatus, setFilterStatus] = useState<"all" | "active" | "inactive">("all");
    const [sortBy, setSortBy] = useState<"created" | "clicks" | "title">("created");

    // Modal state
    const [isModalOpen, setIsModalOpen] = useState<boolean>(false);
    const [editingLink, setEditingLink] = useState<ShortLink | null>(null);
    const [formTitle, setFormTitle] = useState<string>("");
    const [formSlug, setFormSlug] = useState<string>("");
    const [formTargetUrl, setFormTargetUrl] = useState<string>("");
    const [formDescription, setFormDescription] = useState<string>("");
    const [formIsActive, setFormIsActive] = useState<boolean>(true);
    const [isSubmitting, setIsSubmitting] = useState<boolean>(false);
    const [modalError, setModalError] = useState<string>("");

    // Feedback
    const [copiedSlug, setCopiedSlug] = useState<string | null>(null);
    const [deletingId, setDeletingId] = useState<string | null>(null);

    // Origin
    const [originUrl, setOriginUrl] = useState<string>("");

    useEffect(() => {
        if (typeof window !== "undefined") {
            setOriginUrl(window.location.origin);
        }
    }, []);

    // Fetch links
    const fetchLinks = useCallback(async (isSilent = false) => {
        if (!isSilent) setIsLoading(true);
        setIsRefreshing(true);
        setErrorMessage("");
        setTableMissing(false);

        try {
            const res = await fetch("/api/admin/links", {
                headers: getAuthHeaders(authToken)
            });

            const data = await res.json();
            if (res.ok) {
                setLinks(data.links || []);
            } else {
                if (data.code === "42P01" || data.error?.includes("relation") || data.error?.includes("does not exist")) {
                    setTableMissing(true);
                }
                setErrorMessage(data.error || "Linkler yüklenirken bir hata oluştu.");
            }
        } catch (err: any) {
            setErrorMessage("Bağlantı hatası: Sunucuya ulaşılamadı.");
        } finally {
            setIsLoading(false);
            setIsRefreshing(false);
        }
    }, [authToken]);

    useEffect(() => {
        fetchLinks();
    }, [fetchLinks]);

    // Copy short link helper
    const handleCopyShortUrl = (slug: string) => {
        const fullUrl = `${originUrl || "https://kuyucu.dev"}/go/${slug}`;
        navigator.clipboard.writeText(fullUrl);
        setCopiedSlug(slug);
        setTimeout(() => setCopiedSlug(null), 2000);
    };

    // Auto-generate slug from title
    const handleAutoGenerateSlug = (title: string) => {
        const generated = title
            .toLowerCase()
            .trim()
            .replace(/ğ/g, "g")
            .replace(/ü/g, "u")
            .replace(/ş/g, "s")
            .replace(/ı/g, "i")
            .replace(/ö/g, "o")
            .replace(/ç/g, "c")
            .replace(/[^a-z0-9-_]/g, "-")
            .replace(/-+/g, "-")
            .replace(/^-|-$/g, "");
        setFormSlug(generated);
    };

    // Open Modal for Create
    const handleOpenCreateModal = () => {
        setEditingLink(null);
        setFormTitle("");
        setFormSlug("");
        setFormTargetUrl("");
        setFormDescription("");
        setFormIsActive(true);
        setModalError("");
        setIsModalOpen(true);
    };

    // Open Modal for Edit
    const handleOpenEditModal = (link: ShortLink) => {
        setEditingLink(link);
        setFormTitle(link.title);
        setFormSlug(link.slug);
        setFormTargetUrl(link.target_url);
        setFormDescription(link.description || "");
        setFormIsActive(link.is_active);
        setModalError("");
        setIsModalOpen(true);
    };

    // Submit form (create or edit)
    const handleSubmitForm = async (e: React.FormEvent) => {
        e.preventDefault();
        setModalError("");

        if (!formTitle.trim() || !formSlug.trim() || !formTargetUrl.trim()) {
            setModalError("Başlık, slug ve hedef URL alanları zorunludur.");
            return;
        }

        setIsSubmitting(true);
        try {
            const isEditing = Boolean(editingLink);
            const endpoint = "/api/admin/links";
            const method = isEditing ? "PUT" : "POST";
            const payload: any = {
                title: formTitle,
                slug: formSlug,
                target_url: formTargetUrl,
                description: formDescription,
                is_active: formIsActive
            };

            if (isEditing && editingLink) {
                payload.id = editingLink.id;
            }

            const res = await fetch(endpoint, {
                method,
                headers: getAuthHeaders(authToken, { "Content-Type": "application/json" }),
                body: JSON.stringify(payload)
            });

            const result = await res.json();
            if (res.ok) {
                setIsModalOpen(false);
                fetchLinks(true);
            } else {
                setModalError(result.error || "İşlem sırasında bir hata oluştu.");
            }
        } catch (err: any) {
            setModalError("Sunucu hatası: " + err.message);
        } finally {
            setIsSubmitting(false);
        }
    };

    // Toggle active status
    const handleToggleStatus = async (link: ShortLink) => {
        try {
            // Optimistik UI güncellemesi
            setLinks(prev => prev.map(l => l.id === link.id ? { ...l, is_active: !l.is_active } : l));

            const res = await fetch("/api/admin/links", {
                method: "PUT",
                headers: getAuthHeaders(authToken, { "Content-Type": "application/json" }),
                body: JSON.stringify({
                    id: link.id,
                    is_active: !link.is_active
                })
            });

            if (!res.ok) {
                // Geri al
                fetchLinks(true);
            }
        } catch {
            fetchLinks(true);
        }
    };

    // Delete link
    const handleDeleteLink = async (id: string) => {
        if (!await confirmAction("Bu kısa linki silmek istediğinize emin misiniz? Bu işlem geri alınamaz.")) return;

        setDeletingId(id);
        try {
            const res = await fetch("/api/admin/links", {
                method: "DELETE",
                headers: getAuthHeaders(authToken, { "Content-Type": "application/json" }),
                body: JSON.stringify({ id })
            });

            if (res.ok) {
                setLinks(prev => prev.filter(l => l.id !== id));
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

    // Metrics
    const totalClicks = useMemo(() => links.reduce((sum, l) => sum + (l.clicks || 0), 0), [links]);
    const activeCount = useMemo(() => links.filter(l => l.is_active).length, [links]);
    const mostPopularLink = useMemo(() => {
        if (links.length === 0) return null;
        return [...links].sort((a, b) => (b.clicks || 0) - (a.clicks || 0))[0];
    }, [links]);

    // Filtered & Sorted links
    const filteredLinks = useMemo(() => {
        return links
            .filter(link => {
                const query = searchQuery.toLowerCase().trim();
                const matchesSearch =
                    !query ||
                    link.title.toLowerCase().includes(query) ||
                    link.slug.toLowerCase().includes(query) ||
                    link.target_url.toLowerCase().includes(query) ||
                    (link.description && link.description.toLowerCase().includes(query));

                if (!matchesSearch) return false;

                if (filterStatus === "active") return link.is_active;
                if (filterStatus === "inactive") return !link.is_active;
                return true;
            })
            .sort((a, b) => {
                if (sortBy === "clicks") return (b.clicks || 0) - (a.clicks || 0);
                if (sortBy === "title") return a.title.localeCompare(b.title);
                return new Date(b.created_at).getTime() - new Date(a.created_at).getTime();
            });
    }, [links, searchQuery, filterStatus, sortBy]);

    return (
        <div className="space-y-6">
            {/* Top Bar */}
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 bg-md-surface-container p-5 rounded-2xl border border-md-outline-variant/40">
                <div>
                    <div className="flex items-center gap-3">
                        <div className="w-10 h-10 rounded-xl bg-md-primary-container/60 bg-md-primary-container/60 text-md-primary flex items-center justify-center text-lg">
                            <FaLink size="1em" />
                        </div>
                        <div>
                            <h2 className="text-xl font-bold text-md-on-surface">Kısa Link Yöneticisi</h2>
                            <p className="text-xs text-md-on-surface-variant">
                                <span className="font-mono font-semibold text-md-primary">/go/[slug]</span> ile yönlendirmeler oluşturun ve tıklanma istatistiklerini takip edin.
                            </p>
                        </div>
                    </div>
                </div>

                <div className="flex items-center gap-2">
                    <button
                        onClick={() => fetchLinks()}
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
                        <FaPlus size="1em" /> Yeni Link Oluştur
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
                            Kısa linkler tablosunun aktifleşmesi için lütfen <code className="px-2 py-0.5 rounded bg-md-warning-container font-mono">lib/supabase/schema_links_subscriptions.sql</code> dosyasındaki SQL kodlarını Supabase Dashboard &gt; SQL Editor alanında çalıştırın.
                        </p>
                    </div>
                </div>
            )}

            {/* General Error Message */}
            {errorMessage && !tableMissing && (
                <div className="p-4 bg-md-error-container border border-md-error/30 rounded-xl text-md-error text-sm font-medium flex items-center justify-between">
                    <span>{errorMessage}</span>
                    <button onClick={() => fetchLinks()} className="underline hover:no-underline text-xs">Tekrar Dene</button>
                </div>
            )}

            {/* KPI Cards */}
            <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                <div className="bg-md-surface-container p-5 rounded-2xl border border-md-outline-variant/40">
                    <div className="flex items-center justify-between text-md-on-surface-variant mb-2">
                        <span className="text-xs font-semibold uppercase tracking-wider">Toplam Link</span>
                        <FaLink size="1em" className="text-md-primary text-sm" />
                    </div>
                    <div className="text-2xl font-extrabold text-md-on-surface">
                        {links.length}
                    </div>
                    <div className="text-xs text-md-on-surface-variant mt-1">
                        {activeCount} aktif, {links.length - activeCount} pasif
                    </div>
                </div>

                <div className="bg-md-surface-container p-5 rounded-2xl border border-md-outline-variant/40">
                    <div className="flex items-center justify-between text-md-on-surface-variant mb-2">
                        <span className="text-xs font-semibold uppercase tracking-wider">Toplam Tıklanma</span>
                        <FaMousePointer size="1em" className="text-md-success text-sm" />
                    </div>
                    <div className="text-2xl font-extrabold text-md-on-surface">
                        {totalClicks.toLocaleString("tr-TR")}
                    </div>
                    <div className="text-xs text-md-success mt-1 flex items-center gap-1">
                        <FaChartLine size="1em" /> Tüm yönlendirmeler
                    </div>
                </div>

                <div className="bg-md-surface-container p-5 rounded-2xl border border-md-outline-variant/40">
                    <div className="flex items-center justify-between text-md-on-surface-variant mb-2">
                        <span className="text-xs font-semibold uppercase tracking-wider">En Popüler Link</span>
                        <FaBolt size="1em" className="text-md-warning text-sm" />
                    </div>
                    <div className="text-lg font-bold text-md-on-surface truncate" title={mostPopularLink?.title || "-"}>
                        {mostPopularLink ? mostPopularLink.title : "-"}
                    </div>
                    <div className="text-xs text-md-on-surface-variant mt-1 font-mono">
                        {mostPopularLink ? `/go/${mostPopularLink.slug} (${mostPopularLink.clicks} tık)` : "Veri yok"}
                    </div>
                </div>

                <div className="bg-md-surface-container p-5 rounded-2xl border border-md-outline-variant/40">
                    <div className="flex items-center justify-between text-md-on-surface-variant mb-2">
                        <span className="text-xs font-semibold uppercase tracking-wider">Kısa Link Formatı</span>
                        <FaGlobe size="1em" className="text-md-primary text-sm" />
                    </div>
                    <div className="text-sm font-mono font-semibold text-md-primary truncate">
                        {originUrl ? `${originUrl.replace(/^https?:\/\//, "")}/go/...` : "/go/[slug]"}
                    </div>
                    <div className="text-xs text-md-on-surface-variant mt-1">
                        Otomatik 307 Yönlendirme
                    </div>
                </div>
            </div>

            {/* Filter and Search Bar */}
            <div className="flex flex-col md:flex-row items-stretch md:items-center justify-between gap-3 bg-md-surface-container p-3 rounded-2xl border border-md-outline-variant/40">
                <div className="relative flex-1">
                    <FaSearch size="1em" className="absolute left-4 top-1/2 -translate-y-1/2 text-md-on-surface-variant text-sm" />
                    <input
                        type="text"
                        value={searchQuery}
                        onChange={e => setSearchQuery(e.target.value)}
                        placeholder="Link başlığı, slug veya hedef URL ile ara..."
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
                    <div className="flex items-center bg-md-surface-container-high p-1 rounded-xl text-xs font-semibold">
                        <button
                            onClick={() => setFilterStatus("all")}
                            className={`px-3 py-1.5 rounded-lg transition-all ${filterStatus === "all" ? "bg-md-surface-container-highest shadow-sm text-md-on-surface" : "text-md-on-surface-variant hover:text-md-on-surface"}`}
                        >
                            Tümü ({links.length})
                        </button>
                        <button
                            onClick={() => setFilterStatus("active")}
                            className={`px-3 py-1.5 rounded-lg transition-all ${filterStatus === "active" ? "bg-md-surface-container-highest shadow-sm text-md-success" : "text-md-on-surface-variant hover:text-md-on-surface"}`}
                        >
                            Aktif ({activeCount})
                        </button>
                        <button
                            onClick={() => setFilterStatus("inactive")}
                            className={`px-3 py-1.5 rounded-lg transition-all ${filterStatus === "inactive" ? "bg-md-surface-container-highest shadow-sm text-md-warning" : "text-md-on-surface-variant hover:text-md-on-surface"}`}
                        >
                            Pasif ({links.length - activeCount})
                        </button>
                    </div>

                    <select
                        value={sortBy}
                        onChange={e => setSortBy(e.target.value as any)}
                        className="px-3 py-2 bg-md-surface-container-high border border-md-outline-variant/50 rounded-xl text-xs font-semibold text-md-on-surface focus:outline-none focus:ring-2 focus:ring-md-primary"
                    >
                        <option value="created">En Yeni</option>
                        <option value="clicks">En Çok Tıklanan</option>
                        <option value="title">İsme Göre (A-Z)</option>
                    </select>
                </div>
            </div>

            {/* Links List */}
            {isLoading ? (
                <div className="py-20 text-center text-md-on-surface-variant">
                    <FaSync size="1em" className="animate-spin text-3xl mx-auto mb-3 text-md-primary" />
                    <p className="text-sm font-medium">Linkler yükleniyor...</p>
                </div>
            ) : filteredLinks.length === 0 ? (
                <div className="py-16 text-center bg-md-surface-container-low rounded-3xl border border-dashed border-md-outline-variant border-md-outline-variant/40 p-8">
                    <div className="w-16 h-16 rounded-2xl bg-md-primary-container text-md-primary flex items-center justify-center text-2xl mx-auto mb-4">
                        <FaLink size="1em" />
                    </div>
                    <h3 className="text-lg font-bold text-md-on-surface mb-1">
                        {searchQuery ? "Aramaya uygun link bulunamadı" : "Henüz bir kısa link eklenmemiş"}
                    </h3>
                    <p className="text-sm text-md-on-surface-variant max-w-md mx-auto mb-5">
                        {searchQuery ? "Farklı anahtar kelimelerle arama yapmayı deneyebilirsiniz." : "Sosyal medya veya CV'nizde paylaşabileceğiniz ilk kısa yönlendirmenizi oluşturun."}
                    </p>
                    {!searchQuery && (
                        <button
                            onClick={handleOpenCreateModal}
                            className="inline-flex items-center gap-2 px-5 py-2.5 bg-md-primary hover:opacity-90 text-md-on-primary rounded-full text-sm font-bold transition-all"
                        >
                            <FaPlus size="1em" /> İlk Linki Oluştur
                        </button>
                    )}
                </div>
            ) : (
                <div className="grid grid-cols-1 gap-3">
                    {filteredLinks.map(link => {
                        const shortPath = `/go/${link.slug}`;
                        const fullShortUrl = `${originUrl || ""}${shortPath}`;
                        const isCopied = copiedSlug === link.slug;

                        return (
                            <div
                                key={link.id}
                                className={`group bg-md-surface-container backdrop-blur-xl p-5 rounded-2xl border transition-all hover:shadow-md ${link.is_active
                                    ? "border-md-outline-variant/40 hover:border-md-primary/30 "
                                    : "border-md-outline-variant/30 opacity-60 bg-md-surface-container-low"
                                    }`}
                            >
                                <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4">
                                    {/* Left: Info */}
                                    <div className="space-y-2 flex-1 min-w-0">
                                        <div className="flex flex-wrap items-center gap-2.5">
                                            <h3 className="font-bold text-base text-md-on-surface truncate">
                                                {link.title}
                                            </h3>

                                            {/* Slug Badge */}
                                            <div className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg bg-md-primary-container/60 text-md-on-primary-container font-mono text-xs font-bold border border-md-primary/30/40">
                                                <span>{shortPath}</span>
                                            </div>

                                            {/* Status Badge */}
                                            <span
                                                className={`px-2 py-0.5 rounded-full text-xs font-bold ${link.is_active
                                                    ? "bg-md-success-container text-md-success border border-md-success/30 "
                                                    : "bg-md-surface-container-high text-md-on-surface-variant border border-md-outline-variant/50"
                                                    }`}
                                            >
                                                {link.is_active ? "Aktif" : "Pasif"}
                                            </span>
                                        </div>

                                        {/* Target URL */}
                                        <div className="flex items-center gap-2 text-xs text-md-on-surface-variant">
                                            <span className="font-medium text-md-on-surface-variant">Hedef:</span>
                                            <a
                                                href={link.target_url}
                                                target="_blank"
                                                rel="noopener noreferrer"
                                                className="hover:text-md-primary hover:text-md-primary underline underline-offset-2 truncate max-w-lg flex items-center gap-1"
                                            >
                                                <span className="truncate">{link.target_url}</span>
                                                <FaExternalLinkAlt size="1em" className="text-[11px] flex-shrink-0" />
                                            </a>
                                        </div>

                                        {/* Description */}
                                        {link.description && (
                                            <p className="text-xs text-md-on-surface-variant italic">
                                                {link.description}
                                            </p>
                                        )}

                                        {/* Meta: Clicks & Dates */}
                                        <div className="flex flex-wrap items-center gap-4 text-xs text-md-on-surface-variant pt-1">
                                            <span className="flex items-center gap-1 text-md-on-surface font-semibold">
                                                <FaMousePointer size="1em" className="text-md-success text-[11px]" />
                                                {link.clicks || 0} tıklanma
                                            </span>
                                            {link.last_clicked_at && (
                                                <span className="flex items-center gap-1">
                                                    Son tık: {new Date(link.last_clicked_at).toLocaleDateString("tr-TR", { day: "numeric", month: "short", hour: "2-digit", minute: "2-digit" })}
                                                </span>
                                            )}
                                            <span className="flex items-center gap-1">
                                                <FaCalendarAlt size="1em" className="text-[11px]" />
                                                Oluşturuldu: {new Date(link.created_at).toLocaleDateString("tr-TR", { day: "numeric", month: "short", year: "numeric" })}
                                            </span>
                                        </div>
                                    </div>

                                    {/* Right: Actions */}
                                    <div className="flex items-center gap-2 pt-2 lg:pt-0 border-t lg:border-t-0 border-md-outline-variant/30">
                                        {/* Copy Link Button */}
                                        <button
                                            onClick={() => handleCopyShortUrl(link.slug)}
                                            className={`flex items-center gap-1.5 px-3 py-2 rounded-xl text-xs font-bold transition-all ${isCopied
                                                ? "bg-md-success text-md-on-success shadow-sm"
                                                : "bg-md-surface-container-high text-md-on-surface hover:bg-md-primary-container hover:text-md-on-primary-container dark:hover:bg-md-primary-container/60 hover:text-md-primary"
                                                }`}
                                            title="Kısa linki panoya kopyala"
                                        >
                                            {isCopied ? <FaCheck size="1em" /> : <FaCopy size="1em" />}
                                            <span>{isCopied ? "Kopyalandı!" : "Kopyala"}</span>
                                        </button>

                                        {/* Test Direct Redirect in New Tab */}
                                        <a
                                            href={shortPath}
                                            target="_blank"
                                            rel="noopener noreferrer"
                                            className="p-2.5 bg-md-surface-container-high text-md-on-surface-variant hover:text-md-primary hover:text-md-primary rounded-xl text-xs font-semibold transition-colors"
                                            title="Yeni sekmede dene (/go/[slug])"
                                        >
                                            <FaExternalLinkAlt size="1em" />
                                        </a>

                                        {/* Status Toggle Button */}
                                        <button
                                            onClick={() => handleToggleStatus(link)}
                                            className="p-2.5 bg-md-surface-container-high text-md-on-surface-variant hover:text-md-on-surface rounded-xl text-base transition-colors"
                                            title={link.is_active ? "Pasife al" : "Aktifleştir"}
                                        >
                                            {link.is_active ? (
                                                <FaToggleOn size="1em" className="text-md-success" />
                                            ) : (
                                                <FaToggleOff size="1em" className="text-md-on-surface-variant" />
                                            )}
                                        </button>

                                        {/* Edit Button */}
                                        <button
                                            onClick={() => handleOpenEditModal(link)}
                                            className="p-2.5 bg-md-surface-container-high text-md-on-surface-variant hover:text-md-primary hover:text-md-primary rounded-xl text-xs font-semibold transition-colors"
                                            title="Düzenle"
                                        >
                                            <FaEdit size="1em" />
                                        </button>

                                        {/* Delete Button */}
                                        <button
                                            onClick={() => handleDeleteLink(link.id)}
                                            disabled={deletingId === link.id}
                                            className="p-2.5 bg-md-error-container text-md-error hover:bg-md-error/20 rounded-xl text-xs font-semibold transition-colors disabled:opacity-50"
                                            title="Sil"
                                        >
                                            <FaTrash size="1em" className={deletingId === link.id ? "animate-spin" : ""} />
                                        </button>
                                    </div>
                                </div>
                            </div>
                        );
                    })}
                </div>
            )}

            {/* Modal: Create / Edit Link */}
            {isModalOpen && (
                <div className="fixed inset-0 z-50 bg-black/60 backdrop-blur-sm flex items-center justify-center p-4">
                    <div className="w-full max-w-lg bg-md-surface-container rounded-3xl border border-md-outline-variant/40 shadow-2xl overflow-hidden animate-in fade-in zoom-in-95 duration-150">
                        {/* Modal Header */}
                        <div className="flex items-center justify-between p-6 border-b border-md-outline-variant/30">
                            <div className="flex items-center gap-3">
                                <div className="w-10 h-10 rounded-xl bg-md-primary text-md-on-primary flex items-center justify-center">
                                    <FaLink size="1em" />
                                </div>
                                <div>
                                    <h3 className="font-bold text-lg text-md-on-surface">
                                        {editingLink ? "Kısa Linki Düzenle" : "Yeni Kısa Link Oluştur"}
                                    </h3>
                                    <p className="text-xs text-md-on-surface-variant">
                                        {editingLink ? "Var olan yönlendirmeyi güncelleyin." : "Hedef URL için kalıcı bir kısa bağlantı tanımlayın."}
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

                        {/* Modal Body */}
                        <form onSubmit={handleSubmitForm} className="p-6 space-y-4">
                            {modalError && (
                                <div className="p-3 bg-md-error-container border border-md-error/30 rounded-xl text-md-error text-xs font-semibold">
                                    {modalError}
                                </div>
                            )}

                            {/* Title */}
                            <div>
                                <label className="block text-xs font-bold text-md-on-surface uppercase tracking-wider mb-1.5">
                                    Link Başlığı *
                                </label>
                                <input
                                    type="text"
                                    value={formTitle}
                                    onChange={e => {
                                        setFormTitle(e.target.value);
                                        if (!editingLink && !formSlug) {
                                            handleAutoGenerateSlug(e.target.value);
                                        }
                                    }}
                                    placeholder="Örn: Güncel CV & Portföy, GitHub, Takvim..."
                                    className="w-full px-4 py-3 bg-md-surface-container-high/70 border border-md-outline-variant/50 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-md-primary text-md-on-surface"
                                    required
                                    autoFocus
                                />
                            </div>

                            {/* Slug Input with Preview */}
                            <div>
                                <div className="flex items-center justify-between mb-1.5">
                                    <label className="text-xs font-bold text-md-on-surface uppercase tracking-wider">
                                        Kısaltma (Slug) *
                                    </label>
                                    {formTitle && !editingLink && (
                                        <button
                                            type="button"
                                            onClick={() => handleAutoGenerateSlug(formTitle)}
                                            className="text-xs text-md-primary hover:underline font-semibold"
                                        >
                                            Başlıktan Üret
                                        </button>
                                    )}
                                </div>
                                <div className="flex items-center rounded-xl bg-md-surface-container-high/70 border border-md-outline-variant/50 overflow-hidden focus-within:ring-2 focus-within:ring-md-primary">
                                    <span className="px-3 text-xs font-mono text-md-on-surface-variant border-r border-md-outline-variant/50 select-none">
                                        /go/
                                    </span>
                                    <input
                                        type="text"
                                        value={formSlug}
                                        onChange={e => setFormSlug(e.target.value)}
                                        placeholder="cv, github, proje-x..."
                                        className="w-full px-3 py-3 bg-transparent text-sm font-mono focus:outline-none text-md-on-surface"
                                        required
                                    />
                                </div>
                                <p className="text-xs text-md-on-surface-variant mt-1">
                                    Önizleme: <span className="font-mono text-md-primary font-semibold">{originUrl || "https://kuyucu.dev"}/go/{formSlug || "..."}</span>
                                </p>
                            </div>

                            {/* Target URL */}
                            <div>
                                <label className="block text-xs font-bold text-md-on-surface uppercase tracking-wider mb-1.5">
                                    Hedef URL (Yönlendirilecek Adres) *
                                </label>
                                <input
                                    type="text"
                                    value={formTargetUrl}
                                    onChange={e => setFormTargetUrl(e.target.value)}
                                    placeholder="https://..."
                                    className="w-full px-4 py-3 bg-md-surface-container-high/70 border border-md-outline-variant/50 rounded-xl text-sm font-mono focus:outline-none focus:ring-2 focus:ring-md-primary text-md-on-surface"
                                    required
                                />
                            </div>

                            {/* Description */}
                            <div>
                                <label className="block text-xs font-bold text-md-on-surface uppercase tracking-wider mb-1.5">
                                    Açıklama / Not (Opsiyonel)
                                </label>
                                <textarea
                                    value={formDescription}
                                    onChange={e => setFormDescription(e.target.value)}
                                    rows={2}
                                    placeholder="Bu link nerede kullanılıyor veya ne amaçla oluşturuldu?"
                                    className="w-full px-4 py-2.5 bg-md-surface-container-high/70 border border-md-outline-variant/50 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-md-primary text-md-on-surface resize-none"
                                />
                            </div>

                            {/* Is Active Toggle */}
                            <div className="flex items-center justify-between pt-2">
                                <div>
                                    <div className="text-sm font-bold text-md-on-surface">Aktif Durumda Başlat</div>
                                    <div className="text-xs text-md-on-surface-variant">Pasife alırsanız link ana sayfaya yönlendirir.</div>
                                </div>
                                <button
                                    type="button"
                                    onClick={() => setFormIsActive(!formIsActive)}
                                    className="text-2xl transition-colors"
                                >
                                    {formIsActive ? (
                                        <FaToggleOn size="1em" className="text-md-success" />
                                    ) : (
                                        <FaToggleOff size="1em" className="text-md-on-surface-variant" />
                                    )}
                                </button>
                            </div>

                            {/* Modal Footer */}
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
                                    {isSubmitting ? "Kaydediliyor..." : editingLink ? "Güncelle" : "Oluştur"}
                                </button>
                            </div>
                        </form>
                    </div>
                </div>
            )}
        </div>
    );
}
