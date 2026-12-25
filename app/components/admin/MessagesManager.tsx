"use client";
import { toast } from "sonner";
import { useConfirm } from "./ConfirmDialog";
import React, { useState, useEffect, useMemo, useCallback, useRef } from "react";
import { getAuthHeaders } from "@/lib/auth-headers";
import { buildCsvContent } from "@/lib/csv";
import {
    Mail as FaEnvelope,
    Clock as FaClock,
    User as FaUser,
    Trash2 as FaTrash,
    Search as FaSearch,
    RefreshCw as FaSync,
    Copy as FaCopy,
    Check as FaCheck,
    Reply as FaReply,
    X as FaTimes,
    FileSpreadsheet as FaFileCsv,
    FileCode2 as FaFileCode,
    Calendar as FaCalendarAlt,
    ChevronLeft as FaChevronLeft,
    Laptop as FaLaptop,
    Inbox as FaInbox,
} from "lucide-react";

interface ContactMessage {
    id: string;
    name: string;
    email: string;
    subject: string;
    message: string;
    user_agent?: string;
    ip_address?: string;
    timestamp: number;
}

interface MessagesManagerProps {
    authToken: string;
}

export default function MessagesManager({ authToken }: MessagesManagerProps) {
    const confirmAction = useConfirm();
    const [messages, setMessages] = useState<ContactMessage[]>([]);
    const [isLoading, setIsLoading] = useState(true);
    const [isRefreshing, setIsRefreshing] = useState(false);
    const [error, setError] = useState("");
    const [selectedMessage, setSelectedMessage] = useState<ContactMessage | null>(null);
    const [searchQuery, setSearchQuery] = useState("");
    const [copiedField, setCopiedField] = useState<string | null>(null);
    const [deletingId, setDeletingId] = useState<string | null>(null);
    const hasAutoSelectedRef = useRef<boolean>(false);

    const fetchMessages = useCallback(async (isSilent = false, signal?: AbortSignal) => {
        if (!isSilent) setIsLoading(true);
        setIsRefreshing(true);
        setError("");
        try {
            const res = await fetch("/api/admin/messages", {
                headers: getAuthHeaders(authToken),
                signal
            });

            if (res.ok) {
                const data = await res.json();
                const list: ContactMessage[] = Array.isArray(data.messages) ? data.messages : [];
                setMessages(list);

                const isInitialLoad = !hasAutoSelectedRef.current;
                if (isInitialLoad) {
                    hasAutoSelectedRef.current = true;
                }
                const isDesktop =
                    typeof window !== "undefined" &&
                    typeof window.matchMedia === "function" &&
                    window.matchMedia("(min-width: 768px)").matches;

                setSelectedMessage(prev => {
                    if (prev) {
                        const updated = list.find(m => m.id === prev.id);
                        if (updated) return updated;
                        return isDesktop ? (list[0] ?? null) : null;
                    }
                    if (isInitialLoad && isDesktop) {
                        return list[0] ?? null;
                    }
                    return null;
                });
            } else {
                setError("Mesajlar alınamadı.");
            }
        } catch (err: unknown) {
            if (err instanceof DOMException && err.name === "AbortError") {
                return;
            }
            setError("Bağlantı hatası.");
        } finally {
            if (!signal?.aborted) {
                setIsLoading(false);
                setIsRefreshing(false);
            }
        }
    }, [authToken]);

    useEffect(() => {
        const controller = new AbortController();
        fetchMessages(false, controller.signal);
        return () => controller.abort();
    }, [fetchMessages]);

    // Handle single message delete
    const handleDeleteMessage = async (id: string, e?: React.MouseEvent) => {
        if (e) e.stopPropagation();
        if (!await confirmAction("Bu mesajı kalıcı olarak silmek istediğinizden emin misiniz?")) return;

        setDeletingId(id);
        try {
            const res = await fetch("/api/admin/messages", {
                method: "DELETE",
                headers: getAuthHeaders(authToken, { "Content-Type": "application/json" }),
                body: JSON.stringify({ id })
            });

            if (res.ok) {
                setMessages(prev => prev.filter(m => m.id !== id));
                setSelectedMessage(prev => {
                    if (prev?.id !== id) return prev;
                    const remaining = messages.filter(m => m.id !== id);
                    const isDesktop =
                        typeof window !== "undefined" &&
                        typeof window.matchMedia === "function" &&
                        window.matchMedia("(min-width: 768px)").matches;
                    return isDesktop ? (remaining[0] ?? null) : null;
                });
            } else {
                toast.error("Mesaj silinemedi.");
            }
        } catch (err) {
            console.error("Delete error:", err);
            toast.error("Bağlantı hatası oluştu.");
        } finally {
            setDeletingId(null);
        }
    };

    // Copy helper
    const handleCopy = (text: string, fieldKey: string) => {
        navigator.clipboard.writeText(text);
        setCopiedField(fieldKey);
        setTimeout(() => setCopiedField(null), 2000);
    };

    // Relative & formatted time
    const formatTimeInfo = (ts: number) => {
        const date = new Date(ts);
        if (isNaN(date.getTime())) return { formatted: "", relative: "", isToday: false };

        const now = new Date();
        const diffMs = now.getTime() - date.getTime();
        const diffSec = Math.floor(diffMs / 1000);
        const diffMin = Math.floor(diffSec / 60);
        const diffHours = Math.floor(diffMin / 60);
        const diffDays = Math.floor(diffHours / 24);

        const isToday = now.toDateString() === date.toDateString();

        let relative = "";
        if (diffSec < 60) relative = "Az önce";
        else if (diffMin < 60) relative = `${diffMin} dk önce`;
        else if (diffHours < 24) relative = `${diffHours} sa önce`;
        else if (diffDays === 1) relative = "Dün";
        else if (diffDays < 7) relative = `${diffDays} gün önce`;
        else relative = `${Math.floor(diffDays / 7)} hf önce`;

        const formatted = date.toLocaleString("tr-TR", {
            year: "numeric",
            month: "short",
            day: "numeric",
            hour: "2-digit",
            minute: "2-digit"
        });

        return { formatted, relative, isToday };
    };

    // Get Avatar Initials
    const getInitials = (name: string) => {
        if (!name) return "?";
        const parts = name.trim().split(" ");
        if (parts.length >= 2) {
            return `${parts[0][0]}${parts[1][0]}`.toUpperCase();
        }
        return name.slice(0, 2).toUpperCase();
    };

    // Filter messages by search query
    const filteredMessages = useMemo(() => {
        if (!searchQuery.trim()) return messages;
        const q = searchQuery.toLowerCase().trim();
        return messages.filter(m =>
            m.name?.toLowerCase().includes(q) ||
            m.email?.toLowerCase().includes(q) ||
            m.subject?.toLowerCase().includes(q) ||
            m.message?.toLowerCase().includes(q)
        );
    }, [messages, searchQuery]);

    // Metrics
    const todayCount = useMemo(() => {
        const todayStr = new Date().toDateString();
        return messages.filter(m => new Date(m.timestamp).toDateString() === todayStr).length;
    }, [messages]);

    // Export CSV
    const exportCSV = () => {
        if (filteredMessages.length === 0) return;
        const headers = ["ID", "Tarih", "Gonderen", "E-posta", "Konu", "Mesaj", "User Agent"];
        const rows = filteredMessages.map(m => {
            const parsedDate = new Date(m.timestamp);
            const isoDate = isNaN(parsedDate.getTime()) ? "" : parsedDate.toISOString();
            return [
                m.id ?? "",
                isoDate,
                m.name ?? "",
                m.email ?? "",
                m.subject ?? "",
                m.message ?? "",
                m.user_agent ?? ""
            ];
        });

        const csvContent = buildCsvContent(headers, rows);
        const blob = new Blob([csvContent], { type: "text/csv;charset=utf-8;" });
        const url = URL.createObjectURL(blob);
        const link = document.createElement("a");
        link.setAttribute("href", url);
        link.setAttribute("download", `messages_${new Date().toISOString().split("T")[0]}.csv`);
        document.body.appendChild(link);
        link.click();
        document.body.removeChild(link);
        setTimeout(() => URL.revokeObjectURL(url), 0);
    };

    // Export JSON
    const exportJSON = () => {
        if (filteredMessages.length === 0) return;
        const dataStr = "data:text/json;charset=utf-8," + encodeURIComponent(JSON.stringify(filteredMessages, null, 2));
        const link = document.createElement("a");
        link.setAttribute("href", dataStr);
        link.setAttribute("download", `messages_${new Date().toISOString().split("T")[0]}.json`);
        document.body.appendChild(link);
        link.click();
        document.body.removeChild(link);
    };

    return (
        <div className="flex flex-col gap-6 animate-fadeIn pb-12 w-full max-w-full min-w-0">
            {/* Header Control Card */}
            <div className="bg-md-surface-container p-5 md:p-6 rounded-3xl border border-md-outline-variant/30 flex flex-col lg:flex-row justify-between items-start lg:items-center gap-4 w-full min-w-0">
                <div className="flex items-center gap-3 min-w-0">
                    <div className="w-12 h-12 rounded-2xl text-md-on-primary flex items-center justify-center text-xl shrink-0 bg-md-primary">
                        <FaEnvelope size="1em" />
                    </div>
                    <div className="min-w-0">
                        <div className="flex flex-wrap items-center gap-2">
                            <h2 className="text-xl font-bold text-md-on-surface truncate">Gelen İletişim Mesajları</h2>
                            <span className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full text-xs font-semibold bg-md-primary-container text-md-on-primary-container border border-md-primary/20">
                                {messages.length} Mesaj
                            </span>
                            {todayCount > 0 && (
                                <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-xs font-bold bg-md-success/10 text-md-success border border-md-success/20">
                                    Bugün: +{todayCount}
                                </span>
                            )}
                        </div>
                        <p className="text-xs text-md-on-surface-variant mt-0.5 truncate">
                            Web sitenizin iletişim formundan gelen tüm ziyaretçi mesajları
                        </p>
                    </div>
                </div>

                {/* Actions & Export */}
                <div className="flex flex-wrap items-center gap-2.5 w-full lg:w-auto">
                    {/* Manual Refresh */}
                    <button
                        onClick={() => fetchMessages()}
                        disabled={isLoading || isRefreshing}
                        className="px-4 py-2 bg-md-on-surface text-md-surface rounded-full text-xs font-bold transition-all active:scale-95 disabled:opacity-50 flex items-center gap-2 hover:opacity-90"
                    >
                        <FaSync size="1em" className={isRefreshing ? "animate-spin" : ""} />
                        <span>{isRefreshing ? "Yenileniyor..." : "Yenile"}</span>
                    </button>

                    {/* Export Buttons */}
                    <div className="flex items-center gap-1.5 ml-auto lg:ml-0">
                        <button
                            onClick={exportCSV}
                            disabled={filteredMessages.length === 0}
                            className="px-3 py-2 bg-md-success-container hover:bg-md-success/20 text-md-success border border-md-success/30 rounded-xl text-xs font-bold transition-all flex items-center gap-1.5 disabled:opacity-40"
                            title="CSV olarak indir"
                        >
                            <FaFileCsv size="1em" className="text-sm" />
                            <span className="hidden sm:inline">CSV</span>
                        </button>
                        <button
                            onClick={exportJSON}
                            disabled={filteredMessages.length === 0}
                            className="px-3 py-2 bg-md-primary-container/40 hover:bg-md-primary-container dark:hover:bg-md-primary-container text-md-on-primary-container border border-md-primary/30 rounded-xl text-xs font-bold transition-all flex items-center gap-1.5 disabled:opacity-40"
                            title="JSON olarak indir"
                        >
                            <FaFileCode size="1em" className="text-sm" />
                            <span className="hidden sm:inline">JSON</span>
                        </button>
                    </div>
                </div>
            </div>

            {error && (
                <div className="p-4 bg-md-error-container border border-md-error/30 text-md-error rounded-2xl text-xs font-semibold flex items-center justify-between">
                    <span>{error}</span>
                    <button onClick={() => fetchMessages()} className="underline font-bold">Tekrar Dene</button>
                </div>
            )}

            {/* Main Content Layout (Master - Detail) */}
            <div className="grid grid-cols-1 md:grid-cols-12 gap-6 min-h-[620px]">
                {/* Left: Message List Column */}
                <div className={`md:col-span-5 lg:col-span-4 flex flex-col gap-3.5 ${selectedMessage ? "hidden md:flex" : "flex"}`}>
                    {/* Search Input Card */}
                    <div className="bg-md-surface-container p-3.5 rounded-2xl border border-md-outline-variant/30 relative">
                        <FaSearch size="1em" className="absolute left-6 top-1/2 -translate-y-1/2 text-md-on-surface-variant text-xs" />
                        <input
                            type="text"
                            placeholder="İsim, e-posta, konu veya içerik ara..."
                            value={searchQuery}
                            onChange={(e) => setSearchQuery(e.target.value)}
                            className="w-full pl-8 pr-8 py-2 bg-md-surface-container-low border border-md-outline-variant/50 rounded-xl text-xs font-medium outline-none focus:ring-2 focus:ring-md-primary transition-all placeholder-md-on-surface-variant/60"
                        />
                        {searchQuery && (
                            <button
                                onClick={() => setSearchQuery("")}
                                className="absolute right-6 top-1/2 -translate-y-1/2 p-1 text-md-on-surface-variant hover:text-md-on-surface-variant hover:text-md-on-surface text-xs"
                            >
                                <FaTimes size="1em" />
                            </button>
                        )}
                    </div>

                    {/* Messages Scroll List */}
                    <div className="flex-1 bg-md-surface-container rounded-3xl border border-md-outline-variant/30 p-2 overflow-y-auto max-h-[600px] space-y-2 custom-scrollbar">
                        {isLoading && messages.length === 0 ? (
                            <div className="space-y-2.5 p-2">
                                {[1, 2, 3, 4].map(i => (
                                    <div key={i} className="p-4 rounded-2xl bg-md-surface-container-high animate-pulse h-20" />
                                ))}
                            </div>
                        ) : filteredMessages.length === 0 ? (
                            <div className="py-16 px-4 text-center flex flex-col items-center justify-center gap-2 text-md-on-surface-variant">
                                <FaInbox size="1em" className="text-3xl text-md-on-surface-variant dark:text-md-on-surface" />
                                <p className="text-xs font-medium">
                                    {searchQuery ? "Aramanıza uygun mesaj bulunamadı." : "Henüz gelen mesaj bulunmuyor."}
                                </p>
                            </div>
                        ) : (
                            filteredMessages.map((msg) => {
                                const isSelected = selectedMessage?.id === msg.id;
                                const timeInfo = formatTimeInfo(msg.timestamp);

                                return (
                                    <div
                                        key={msg.id}
                                        onClick={() => setSelectedMessage(msg)}
                                        className={`p-3.5 rounded-2xl cursor-pointer border transition-all relative group flex flex-col gap-1.5 ${
                                            isSelected
                                                ? "bg-md-primary/10 border-md-primary/60 shadow-md ring-1 ring-md-primary/30"
                                                : "bg-md-surface-container-low border-transparent hover:bg-md-surface-container-highest hover:border-md-outline-variant/40"
                                        }`}
                                    >
                                        <div className="flex items-center justify-between gap-2">
                                            <div className="flex items-center gap-2 min-w-0">
                                                <div className="w-7 h-7 rounded-lg bg-md-primary text-md-on-primary font-bold text-[11px] flex items-center justify-center shrink-0 shadow-sm">
                                                    {getInitials(msg.name)}
                                                </div>
                                                <span className="font-bold text-xs text-md-on-surface truncate" title={msg.name}>
                                                    {msg.name}
                                                </span>
                                            </div>

                                            <div className="flex items-center gap-1.5 shrink-0">
                                                {timeInfo.isToday && (
                                                    <span className="w-2 h-2 rounded-full bg-md-success animate-pulse" title="Bugün gelen mesaj" />
                                                )}
                                                <span className="text-[11px] text-md-on-surface-variant font-medium">
                                                    {timeInfo.relative}
                                                </span>
                                            </div>
                                        </div>

                                        <p className="text-xs font-semibold text-md-on-surface truncate">
                                            {msg.subject}
                                        </p>

                                        <p className="text-xs text-md-on-surface-variant line-clamp-1">
                                            {msg.message}
                                        </p>

                                        {/* Quick Delete Button */}
                                        <button
                                            onClick={(e) => handleDeleteMessage(msg.id, e)}
                                            className="absolute top-3 right-3 p-1.5 text-md-on-surface-variant hover:text-md-error hover:bg-md-error/10 rounded-lg opacity-0 group-hover:opacity-100 transition-all"
                                            title="Mesajı Sil"
                                        >
                                            <FaTrash size={11} />
                                        </button>
                                    </div>
                                );
                            })
                        )}
                    </div>
                </div>

                {/* Right: Message Detail Column */}
                <div className={`md:col-span-7 lg:col-span-8 flex flex-col ${!selectedMessage ? "hidden md:flex" : "flex"}`}>
                    {selectedMessage ? (
                        <div className="bg-md-surface-container rounded-3xl border border-md-outline-variant/30 overflow-hidden flex flex-col h-full min-h-[550px]">
                            {/* Detail Header */}
                            <div className="p-5 md:p-6 border-b border-md-outline-variant/30 flex flex-col gap-4 bg-md-surface-container-low">
                                {/* Mobile Back Button & Actions */}
                                <div className="flex items-center justify-between">
                                    <button
                                        onClick={() => setSelectedMessage(null)}
                                        className="md:hidden px-3 py-1.5 rounded-xl bg-md-surface-container-high text-xs font-bold flex items-center gap-1.5"
                                    >
                                        <FaChevronLeft size="1em" className="text-xs" /> Mesajlara Dön
                                    </button>

                                    <div className="flex items-center gap-2 ml-auto">
                                        <a
                                            href={`mailto:${selectedMessage.email}?subject=Re: ${encodeURIComponent(selectedMessage.subject)}`}
                                            className="px-3.5 py-1.5 bg-md-primary hover:opacity-90 text-md-on-primary rounded-full text-xs font-bold flex items-center gap-1.5 transition"
                                        >
                                            <FaReply size="1em" className="text-xs" /> Yanıtla
                                        </a>

                                        <button
                                            onClick={() => handleDeleteMessage(selectedMessage.id)}
                                            disabled={deletingId === selectedMessage.id}
                                            className="p-2 text-md-on-surface-variant hover:text-md-error hover:bg-md-error/10 rounded-xl transition"
                                            title="Mesajı Sil"
                                        >
                                            {deletingId === selectedMessage.id ? (
                                                <FaSync size="1em" className="animate-spin text-xs text-md-error" />
                                            ) : (
                                                <FaTrash size={13} />
                                            )}
                                        </button>
                                    </div>
                                </div>

                                {/* Subject & Sender Overview */}
                                <div>
                                    <h3 className="text-lg md:text-xl font-bold text-md-on-surface leading-snug">
                                        {selectedMessage.subject}
                                    </h3>

                                    <div className="mt-3 flex flex-wrap items-center justify-between gap-3 text-xs">
                                        <div className="flex items-center gap-3">
                                            <div className="w-10 h-10 rounded-2xl bg-md-primary text-md-on-primary font-bold text-sm flex items-center justify-center shadow-md">
                                                {getInitials(selectedMessage.name)}
                                            </div>
                                            <div>
                                                <div className="font-bold text-md-on-surface flex items-center gap-1.5">
                                                    <FaUser size="1em" className="text-md-on-surface-variant text-[11px]" />
                                                    {selectedMessage.name}
                                                </div>
                                                <div className="flex items-center gap-1.5 text-md-on-surface-variant mt-0.5 font-mono text-xs">
                                                    <a
                                                        href={`mailto:${selectedMessage.email}`}
                                                        className="text-md-primary hover:underline"
                                                    >
                                                        {selectedMessage.email}
                                                    </a>
                                                    <button
                                                        onClick={() => handleCopy(selectedMessage.email, "msg-email")}
                                                        className="p-1 rounded hover:bg-md-surface-container-high text-md-on-surface-variant hover:text-md-on-surface-variant transition"
                                                        title="E-posta Kopyala"
                                                    >
                                                        {copiedField === "msg-email" ? <FaCheck size="1em" className="text-md-success text-[11px]" /> : <FaCopy size="1em" className="text-[11px]" />}
                                                    </button>
                                                </div>
                                            </div>
                                        </div>

                                        <div className="flex flex-col sm:items-end text-md-on-surface-variant text-xs">
                                            <span className="flex items-center gap-1.5 font-medium">
                                                <FaClock size="1em" className="text-[11px]" />
                                                {formatTimeInfo(selectedMessage.timestamp).formatted}
                                            </span>
                                            <span className="text-[11px] text-md-on-surface-variant">
                                                ({formatTimeInfo(selectedMessage.timestamp).relative})
                                            </span>
                                        </div>
                                    </div>
                                </div>
                            </div>

                            {/* Message Body */}
                            <div className="p-5 md:p-8 flex-1 overflow-y-auto">
                                <div className="flex items-center justify-between mb-3">
                                    <span className="text-xs font-bold text-md-on-surface-variant uppercase tracking-wider">Mesaj İçeriği</span>
                                    <button
                                        onClick={() => handleCopy(selectedMessage.message, "msg-body")}
                                        className="text-xs text-md-primary font-bold hover:underline flex items-center gap-1.5"
                                    >
                                        {copiedField === "msg-body" ? <FaCheck size="1em" className="text-md-success" /> : <FaCopy size="1em" />}
                                        <span>{copiedField === "msg-body" ? "Kopyalandı" : "Metni Kopyala"}</span>
                                    </button>
                                </div>

                                <div className="p-6 rounded-2xl bg-md-surface-container-low border border-md-outline-variant/30 text-md-on-surface text-sm leading-relaxed whitespace-pre-wrap font-sans selection:bg-md-primary-container">
                                    {selectedMessage.message}
                                </div>
                            </div>

                            {/* Detail Footer Info */}
                            <div className="p-4 md:p-5 border-t border-md-outline-variant/30 bg-md-surface-container-low flex flex-wrap items-center justify-between gap-2 text-xs text-md-on-surface-variant">
                                <span className="font-mono truncate">ID: {selectedMessage.id}</span>
                                <div className="flex items-center gap-3">
                                    {selectedMessage.ip_address && (
                                        <span className="font-mono text-md-on-surface-variant">
                                            IP: {selectedMessage.ip_address}
                                        </span>
                                    )}
                                    {selectedMessage.user_agent && (
                                        <span className="flex items-center gap-1 truncate max-w-xs" title={selectedMessage.user_agent}>
                                            <FaLaptop size="1em" className="text-[11px]" /> {selectedMessage.user_agent}
                                        </span>
                                    )}
                                </div>
                            </div>
                        </div>
                    ) : (
                        <div className="h-full min-h-[500px] flex flex-col items-center justify-center p-12 text-md-on-surface-variant bg-md-surface-container-low rounded-3xl border border-dashed border-md-outline-variant/40">
                            <FaEnvelope size="1em" className="text-4xl text-md-on-surface-variant dark:text-md-on-surface mb-3" />
                            <p className="font-semibold text-sm">Görüntülemek için soldan bir mesaj seçin.</p>
                            <p className="text-xs text-md-on-surface-variant mt-1">Mesaj detayları, yanıt seçenekleri ve iletişim bilgileri burada görünecektir.</p>
                        </div>
                    )}
                </div>
            </div>
        </div>
    );
}
