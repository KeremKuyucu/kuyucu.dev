"use client";
import React, { useState, useEffect, useCallback, useMemo } from "react";
import { getAuthHeaders } from "@/lib/auth-headers";
import {
    Server as FaServer,
    Globe as FaGlobe,
    Plus as FaPlus,
    Trash2 as FaTrash,
    Pencil as FaEdit,
    RefreshCw as FaSync,
    Play as FaPlay,
    Copy as FaCopy,
    Eye as FaEye,
    EyeOff as FaEyeSlash,
    ExternalLink as FaExternalLinkAlt,
    Clock as FaClock,
    Search as FaSearch,
    Check as FaCheck,
    X as FaTimes,
    AlertTriangle as FaExclamationTriangle,
    CheckCircle2 as FaCheckCircle,
    XCircle as FaTimesCircle,
    Bell as FaBell,
    Wifi as FaWifi,
    Zap as FaBolt,
    Network as FaNetworkWired,
} from "lucide-react";

import {
    type MonitorTargetType,
    type MonitorProject,
    type TestResult,
    type MonitorManagerProps,
    formatTestDate,
} from "./monitor/shared";

export type { MonitorTargetType, MonitorProject };

export default function MonitorManager({ authToken }: MonitorManagerProps) {
    const [projects, setProjects] = useState<MonitorProject[]>([]);
    const [isLoading, setIsLoading] = useState<boolean>(true);
    const [isRefreshing, setIsRefreshing] = useState<boolean>(false);
    const [searchQuery, setSearchQuery] = useState<string>("");
    const [typeFilter, setTypeFilter] = useState<"all" | MonitorTargetType>("all");
    const [notification, setNotification] = useState<{
        type: "success" | "error";
        message: string;
    } | null>(null);

    // Modal states
    const [isModalOpen, setIsModalOpen] = useState<boolean>(false);
    const [editingProject, setEditingProject] = useState<MonitorProject | null>(null);
    const [formData, setFormData] = useState<{
        name: string;
        type: MonitorTargetType;
        supabase_url: string;
        supabase_key: string;
        enabled: boolean;
    }>({
        name: "",
        type: "website",
        supabase_url: "",
        supabase_key: "",
        enabled: true,
    });
    const [isSubmitting, setIsSubmitting] = useState<boolean>(false);
    const [modalTestResult, setModalTestResult] = useState<TestResult>({ status: "idle" });

    // Delete confirmation modal
    const [deletingProject, setDeletingProject] = useState<MonitorProject | null>(null);
    const [isDeleting, setIsDeleting] = useState<boolean>(false);

    // Visibility toggles for keys
    const [revealedKeys, setRevealedKeys] = useState<Record<string, boolean>>({});
    const [copiedId, setCopiedId] = useState<string | null>(null);

    // Health check results per project id
    const [testResults, setTestResults] = useState<Record<string, TestResult>>({});
    const [isTestingAll, setIsTestingAll] = useState<boolean>(false);

    const showNotice = useCallback((type: "success" | "error", message: string) => {
        setNotification({ type, message });
        setTimeout(() => setNotification(null), 5000);
    }, []);

    const fetchProjects = useCallback(async (isSilent = false) => {
        if (!isSilent) setIsLoading(true);
        setIsRefreshing(true);
        try {
            const res = await fetch("/api/admin/monitor", {
                headers: getAuthHeaders(authToken),
            });
            const data = await res.json();
            if (res.ok && data.success) {
                setProjects(data.projects || []);
            } else {
                showNotice("error", data.error || "Projeler yüklenemedi.");
            }
        } catch {
            showNotice("error", "Bağlantı hatası: Projeler getirilemedi.");
        } finally {
            setIsLoading(false);
            setIsRefreshing(false);
        }
    }, [authToken, showNotice]);

    useEffect(() => {
        fetchProjects();
    }, [fetchProjects]);

    const handleCopy = (text: string, id: string) => {
        navigator.clipboard.writeText(text);
        setCopiedId(id);
        setTimeout(() => setCopiedId(null), 2000);
    };

    const toggleRevealKey = (id: string) => {
        setRevealedKeys((prev) => ({ ...prev, [id]: !prev[id] }));
    };

    // Tek bir hedefi sına (silentNotice toplu testte toast çakışmasını önler)
    const handleTestProject = async (project: MonitorProject, silentNotice = false): Promise<boolean> => {
        setTestResults((prev) => ({
            ...prev,
            [project.id]: { status: "testing" },
        }));

        try {
            const res = await fetch("/api/admin/monitor", {
                method: "POST",
                headers: getAuthHeaders(authToken, { "Content-Type": "application/json" }),
                body: JSON.stringify({
                    action: "test",
                    id: project.id,
                    name: project.name,
                    type: project.type,
                    supabase_url: project.supabase_url,
                    supabase_key: project.supabase_key,
                    send_alert: true,
                }),
            });
            const data = await res.json();

            const status = data.ok ? "ok" : data.status === "timeout" ? "timeout" : "error";
            const duration = data.duration;
            const error = data.error;

            setTestResults((prev) => ({
                ...prev,
                [project.id]: {
                    status,
                    duration,
                    error,
                    timestamp: Date.now(),
                },
            }));

            setProjects((prev) =>
                prev.map((p) =>
                    p.id === project.id
                        ? {
                            ...p,
                            last_tested_at: data.last_tested_at || new Date().toISOString(),
                            last_ping_ms: duration !== undefined ? duration : p.last_ping_ms,
                            last_status: status,
                            last_error: error || null,
                        }
                        : p,
                ),
            );

            if (!data.ok && !silentNotice) {
                showNotice(
                    "error",
                    `"${project.name}" olumsuz yanıt verdi! Hata alarm e-postası gönderildi.`,
                );
            }

            return Boolean(data.ok);
        } catch {
            setTestResults((prev) => ({
                ...prev,
                [project.id]: {
                    status: "error",
                    error: "Ağ bağlantı hatası",
                    timestamp: Date.now(),
                },
            }));
            if (!silentNotice) {
                showNotice("error", `"${project.name}" için ağ bağlantısı sağlanamadı.`);
            }
            return false;
        }
    };

    // Tüm aktif hedefleri PARALEL sına
    const handleTestAll = async () => {
        const activeProjects = projects.filter((p) => p.enabled);
        if (activeProjects.length === 0) {
            showNotice("error", "Test edilecek aktif proje/site bulunamadı.");
            return;
        }

        setIsTestingAll(true);
        const results = await Promise.allSettled(
            activeProjects.map((project) => handleTestProject(project, true)),
        );
        setIsTestingAll(false);

        const failedCount = results.filter(
            (r) => r.status === "rejected" || (r.status === "fulfilled" && !r.value),
        ).length;

        if (failedCount > 0) {
            showNotice(
                "error",
                `${activeProjects.length} hedeften ${failedCount} tanesi başarısız oldu (alarm gönderildi).`,
            );
        } else {
            showNotice("success", `Tüm hedefler (${activeProjects.length}) sağlıklı yanıt verdi.`);
        }
    };

    const handleToggleEnabled = async (project: MonitorProject) => {
        const newStatus = !project.enabled;

        setProjects((prev) =>
            prev.map((p) => (p.id === project.id ? { ...p, enabled: newStatus } : p)),
        );

        try {
            const res = await fetch("/api/admin/monitor", {
                method: "PUT",
                headers: getAuthHeaders(authToken, { "Content-Type": "application/json" }),
                body: JSON.stringify({
                    id: project.id,
                    enabled: newStatus,
                }),
            });
            const data = await res.json();
            if (res.ok && data.success) {
                showNotice(
                    "success",
                    `"${project.name}" ${newStatus ? "aktif" : "pasif"} duruma getirildi.`,
                );
            } else {
                setProjects((prev) =>
                    prev.map((p) =>
                        p.id === project.id ? { ...p, enabled: project.enabled } : p,
                    ),
                );
                showNotice("error", data.error || "Güncelleme başarısız.");
            }
        } catch {
            setProjects((prev) =>
                prev.map((p) =>
                    p.id === project.id ? { ...p, enabled: project.enabled } : p,
                ),
            );
            showNotice("error", "Bağlantı hatası.");
        }
    };

    const handleOpenModal = (project?: MonitorProject) => {
        setModalTestResult({ status: "idle" });
        if (project) {
            setEditingProject(project);
            setFormData({
                name: project.name,
                type: project.type || "supabase",
                supabase_url: project.supabase_url,
                supabase_key: project.supabase_key || "",
                enabled: project.enabled,
            });
        } else {
            setEditingProject(null);
            setFormData({
                name: "",
                type: "website",
                supabase_url: "",
                supabase_key: "",
                enabled: true,
            });
        }
        setIsModalOpen(true);
    };

    const handleModalTest = async () => {
        if (!formData.supabase_url) {
            setModalTestResult({
                status: "error",
                error: "URL veya Host adresini doldurun.",
            });
            return;
        }

        if (formData.type === "supabase" && !formData.supabase_key) {
            setModalTestResult({
                status: "error",
                error: "Supabase projeleri için Key alanı zorunludur.",
            });
            return;
        }

        setModalTestResult({ status: "testing" });
        try {
            const res = await fetch("/api/admin/monitor", {
                method: "POST",
                headers: getAuthHeaders(authToken, { "Content-Type": "application/json" }),
                body: JSON.stringify({
                    action: "test",
                    type: formData.type,
                    supabase_url: formData.supabase_url,
                    supabase_key: formData.supabase_key,
                    send_alert: false,
                }),
            });

            if (!res.ok) {
                const errData = await res.json().catch(() => null);
                setModalTestResult({
                    status: "error",
                    error: errData?.error || `Sunucu hatası (HTTP ${res.status})`,
                });
                return;
            }

            const data = await res.json();
            setModalTestResult({
                status: data.ok ? "ok" : data.status === "timeout" ? "timeout" : "error",
                duration: data.duration,
                error: data.error,
            });
        } catch {
            setModalTestResult({
                status: "error",
                error: "Bağlantı sağlanamadı.",
            });
        }
    };

    const handleFormSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        if (!formData.name.trim() || !formData.supabase_url.trim()) {
            showNotice("error", "Lütfen tüm zorunlu alanları doldurun.");
            return;
        }

        if (formData.type === "supabase" && !formData.supabase_key.trim()) {
            showNotice("error", "Supabase projeleri için Key alanı zorunludur.");
            return;
        }

        setIsSubmitting(true);
        const normalizedKey =
            formData.type === "supabase" || (formData.type === "udp" && formData.supabase_key.trim())
                ? formData.supabase_key.trim()
                : null;

        try {
            if (editingProject) {
                const res = await fetch("/api/admin/monitor", {
                    method: "PUT",
                    headers: getAuthHeaders(authToken, { "Content-Type": "application/json" }),
                    body: JSON.stringify({
                        id: editingProject.id,
                        name: formData.name.trim(),
                        type: formData.type,
                        supabase_url: formData.supabase_url.trim(),
                        supabase_key: normalizedKey,
                        enabled: formData.enabled,
                    }),
                });
                const data = await res.json();
                if (res.ok && data.success) {
                    showNotice("success", `"${formData.name}" başarıyla güncellendi.`);
                    setIsModalOpen(false);
                    fetchProjects(true);
                } else {
                    showNotice("error", data.error || "Güncelleme hatası.");
                }
            } else {
                const res = await fetch("/api/admin/monitor", {
                    method: "POST",
                    headers: getAuthHeaders(authToken, { "Content-Type": "application/json" }),
                    body: JSON.stringify({
                        name: formData.name.trim(),
                        type: formData.type,
                        supabase_url: formData.supabase_url.trim(),
                        supabase_key: normalizedKey,
                        enabled: formData.enabled,
                    }),
                });
                const data = await res.json();
                if (res.ok && data.success) {
                    showNotice("success", `"${formData.name}" başarıyla eklendi.`);
                    setIsModalOpen(false);
                    fetchProjects(true);
                } else {
                    showNotice("error", data.error || "Ekleme hatası.");
                }
            }
        } catch {
            showNotice("error", "Sunucu ile iletişim kurulamadı.");
        } finally {
            setIsSubmitting(false);
        }
    };

    const handleDeleteProject = async () => {
        if (!deletingProject) return;

        setIsDeleting(true);
        try {
            const res = await fetch("/api/admin/monitor", {
                method: "DELETE",
                headers: getAuthHeaders(authToken, { "Content-Type": "application/json" }),
                body: JSON.stringify({ id: deletingProject.id }),
            });
            const data = await res.json();
            if (res.ok && data.success) {
                showNotice("success", `"${deletingProject.name}" silindi.`);
                setDeletingProject(null);
                fetchProjects(true);
            } else {
                showNotice("error", data.error || "Silme işlemi başarısız.");
            }
        } catch {
            showNotice("error", "Bağlantı hatası.");
        } finally {
            setIsDeleting(false);
        }
    };

    const filteredProjects = useMemo(() => {
        return projects.filter((p) => {
            const matchesSearch =
                !searchQuery.trim() ||
                p.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
                p.supabase_url.toLowerCase().includes(searchQuery.toLowerCase()) ||
                p.id.toLowerCase().includes(searchQuery.toLowerCase());

            const matchesType =
                typeFilter === "all" ||
                (typeFilter === "website" && p.type === "website") ||
                (typeFilter === "tcp" && p.type === "tcp") ||
                (typeFilter === "udp" && p.type === "udp") ||
                (typeFilter === "supabase" && (p.type === "supabase" || !p.type));

            return matchesSearch && matchesType;
        });
    }, [projects, searchQuery, typeFilter]);

    const activeCount = projects.filter((p) => p.enabled).length;
    const websiteCount = projects.filter((p) => p.type === "website").length;
    const tcpCount = projects.filter((p) => p.type === "tcp").length;
    const udpCount = projects.filter((p) => p.type === "udp").length;
    const supabaseCount = projects.filter((p) => p.type === "supabase" || !p.type).length;

    const validPings = projects.filter((p) => typeof p.last_ping_ms === "number" && p.last_ping_ms! > 0);
    const avgPing =
        validPings.length > 0
            ? Math.round(validPings.reduce((acc, curr) => acc + (curr.last_ping_ms || 0), 0) / validPings.length)
            : null;

    return (
        <div className="flex flex-col gap-6">
            {/* Notification Toast */}
            {notification && (
                <div
                    className={`fixed bottom-6 right-6 z-50 px-5 py-3.5 rounded-2xl shadow-2xl backdrop-blur-xl border flex items-center gap-3 transition-all ${notification.type === "success"
                            ? "bg-md-success/15 border-md-success/30 text-md-success "
                            : "bg-md-error/15 border-md-error/30 text-md-error "
                        }`}
                >
                    {notification.type === "success" ? (
                        <FaCheckCircle size="1em" className="text-xl shrink-0" />
                    ) : (
                        <FaTimesCircle size="1em" className="text-xl shrink-0" />
                    )}
                    <span className="text-sm font-semibold">{notification.message}</span>
                </div>
            )}

            {/* Top Stats Cards */}
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
                <div className="bg-md-surface-container p-5 rounded-2xl border border-md-outline-variant/30 flex items-center justify-between">
                    <div>
                        <p className="text-xs font-semibold text-md-on-surface-variant uppercase tracking-wider">
                            Toplam İzlenen
                        </p>
                        <div className="flex items-baseline gap-2 mt-1">
                            <span className="text-2xl font-extrabold text-md-on-surface">
                                {projects.length}
                            </span>
                            <span className="text-xs text-md-on-surface-variant">
                                ({websiteCount} Site, {tcpCount} TCP, {udpCount} UDP, {supabaseCount} DB)
                            </span>
                        </div>
                    </div>
                    <div className="w-12 h-12 rounded-xl bg-md-primary-container text-md-on-primary-container flex items-center justify-center text-xl">
                        <FaServer size="1em" />
                    </div>
                </div>

                <div className="bg-md-surface-container p-5 rounded-2xl border border-md-outline-variant/30 flex items-center justify-between">
                    <div>
                        <div className="flex items-center gap-2">
                            <span className="w-2 h-2 rounded-full bg-md-success animate-pulse"></span>
                            <p className="text-xs font-semibold text-md-on-surface-variant uppercase tracking-wider">
                                Aktif Canlı İzleme
                            </p>
                        </div>
                        <p className="text-2xl font-extrabold mt-1 text-md-success ">
                            {activeCount}
                        </p>
                    </div>
                    <div className="w-12 h-12 rounded-xl bg-md-success/10 text-md-success flex items-center justify-center text-xl">
                        <FaCheck size="1em" />
                    </div>
                </div>

                <div className="bg-md-surface-container p-5 rounded-2xl border border-md-outline-variant/30 flex items-center justify-between">
                    <div>
                        <p className="text-xs font-semibold text-md-on-surface-variant uppercase tracking-wider">
                            Ortalama Yanıt (Ping)
                        </p>
                        <p className="text-2xl font-extrabold mt-1 text-md-info ">
                            {avgPing !== null ? `${avgPing} ms` : "—"}
                        </p>
                    </div>
                    <div className="w-12 h-12 rounded-xl bg-md-info/10 text-md-info flex items-center justify-center text-xl">
                        <FaWifi size="1em" />
                    </div>
                </div>

                <div className="bg-md-surface-container p-5 rounded-2xl border border-md-outline-variant/30 flex items-center justify-between">
                    <div>
                        <p className="text-xs font-semibold text-md-on-surface-variant uppercase tracking-wider">
                            Kesinti Bildirimi
                        </p>
                        <p className="text-sm font-bold mt-1 text-md-success flex items-center gap-1.5">
                            <FaBell size="1em" className="text-md-success" /> Resend E-Posta Aktif
                        </p>
                    </div>
                    <div className="w-12 h-12 rounded-xl bg-md-tertiary-container/60 text-md-tertiary flex items-center justify-center text-xl">
                        <FaBell size="1em" />
                    </div>
                </div>
            </div>

            {/* Controls Header & Type Filter */}
            <div className="bg-md-surface-container p-4 rounded-2xl border border-md-outline-variant/30 flex flex-col md:flex-row justify-between items-center gap-4">
                <div className="flex items-center gap-3 w-full md:w-auto flex-1">
                    <div className="relative w-full md:w-72">
                        <FaSearch size="1em" className="absolute left-3.5 top-1/2 -translate-y-1/2 text-md-on-surface-variant text-sm" />
                        <input
                            type="text"
                            placeholder="İsim veya URL ara..."
                            value={searchQuery}
                            onChange={(e) => setSearchQuery(e.target.value)}
                            className="w-full pl-10 pr-4 py-2.5 rounded-xl bg-md-surface-container-high border border-transparent focus:border-md-primary focus:outline-none text-sm transition-all placeholder-md-on-surface-variant/60"
                        />
                    </div>

                    <div className="hidden sm:flex items-center bg-md-surface-container-high p-1 rounded-xl text-xs font-bold">
                        <button
                            onClick={() => setTypeFilter("all")}
                            className={`px-3 py-1.5 rounded-lg transition-all ${typeFilter === "all"
                                    ? "bg-md-surface-container-highest shadow-sm text-md-on-surface"
                                    : "text-md-on-surface-variant hover:text-md-on-surface"
                                }`}
                        >
                            Tümü ({projects.length})
                        </button>
                        <button
                            onClick={() => setTypeFilter("website")}
                            className={`px-3 py-1.5 rounded-lg transition-all flex items-center gap-1.5 ${typeFilter === "website"
                                    ? "bg-md-surface-container-highest shadow-sm text-md-info"
                                    : "text-md-on-surface-variant hover:text-md-on-surface"
                                }`}
                        >
                            <FaGlobe size="1em" className="text-xs" /> Web ({websiteCount})
                        </button>
                        <button
                            onClick={() => setTypeFilter("tcp")}
                            className={`px-3 py-1.5 rounded-lg transition-all flex items-center gap-1.5 ${typeFilter === "tcp"
                                    ? "bg-md-surface-container-highest shadow-sm text-md-success"
                                    : "text-md-on-surface-variant hover:text-md-on-surface"
                                }`}
                        >
                            <FaServer size="1em" className="text-xs" /> TCP ({tcpCount})
                        </button>
                        <button
                            onClick={() => setTypeFilter("udp")}
                            className={`px-3 py-1.5 rounded-lg transition-all flex items-center gap-1.5 ${typeFilter === "udp"
                                    ? "bg-md-surface-container-highest shadow-sm text-md-warning"
                                    : "text-md-on-surface-variant hover:text-md-on-surface"
                                }`}
                        >
                            <FaNetworkWired size="1em" className="text-xs" /> UDP ({udpCount})
                        </button>
                        <button
                            onClick={() => setTypeFilter("supabase")}
                            className={`px-3 py-1.5 rounded-lg transition-all flex items-center gap-1.5 ${typeFilter === "supabase"
                                    ? "bg-md-surface-container-highest shadow-sm text-md-primary"
                                    : "text-md-on-surface-variant hover:text-md-on-surface"
                                }`}
                        >
                            <FaBolt size="1em" className="text-xs" /> Supabase ({supabaseCount})
                        </button>
                    </div>
                </div>

                <div className="flex items-center gap-2.5 w-full md:w-auto justify-end flex-wrap">
                    <button
                        onClick={() => fetchProjects(false)}
                        disabled={isRefreshing}
                        className="p-2.5 bg-md-surface-container-high hover:bg-md-surface-container-highest text-md-on-surface rounded-xl text-sm font-bold transition-all disabled:opacity-50 flex items-center gap-2"
                        title="Yenile"
                    >
                        <FaSync size="1em" className={isRefreshing ? "animate-spin" : ""} />
                    </button>

                    <button
                        onClick={handleTestAll}
                        disabled={isTestingAll || activeCount === 0}
                        className="px-4 py-2.5 bg-md-success/10 hover:bg-md-success/20 text-md-success rounded-xl text-sm font-bold transition-all disabled:opacity-50 flex items-center gap-2 shadow-sm"
                    >
                        <FaPlay size="1em" className={isTestingAll ? "animate-pulse" : "text-xs"} />
                        <span>{isTestingAll ? "Tümü Sınanıyor..." : "Tümünü Sına"}</span>
                    </button>

                    <button
                        onClick={() => handleOpenModal()}
                        className="px-5 py-2.5 bg-md-primary text-md-on-primary rounded-full text-sm font-bold hover:scale-[1.02] active:scale-[0.98] transition-all flex items-center gap-2"
                    >
                        <FaPlus size="1em" />
                        <span>Yeni Hedef Ekle</span>
                    </button>
                </div>
            </div>

            {/* Projects / Sites List */}
            {isLoading ? (
                <div className="bg-md-surface-container p-12 rounded-2xl border border-md-outline-variant/30 flex flex-col items-center justify-center gap-3">
                    <div className="w-10 h-10 border-4 border-md-primary/20 border-t-md-primary rounded-full animate-spin"></div>
                    <p className="text-sm font-semibold text-md-on-surface-variant">Hedefler yükleniyor...</p>
                </div>
            ) : filteredProjects.length === 0 ? (
                <div className="bg-md-surface-container p-12 rounded-2xl border border-md-outline-variant/30 flex flex-col items-center justify-center text-center gap-4">
                    <div className="w-16 h-16 rounded-2xl bg-md-surface-container-high flex items-center justify-center text-2xl text-md-on-surface-variant">
                        <FaServer size="1em" />
                    </div>
                    <div>
                        <h3 className="text-lg font-bold text-md-on-surface">
                            {searchQuery ? "Eşleşen hedef bulunamadı" : "Henüz izlenen hedef yok"}
                        </h3>
                        <p className="text-sm text-md-on-surface-variant max-w-sm mt-1">
                            {searchQuery
                                ? "Farklı bir arama terimi deneyin."
                                : "Web sitelerinizi ve Supabase projelerinizi kesintilere karşı 7/24 izlemek için ilk hedefinizi ekleyin."}
                        </p>
                    </div>
                    {!searchQuery && (
                        <button
                            onClick={() => handleOpenModal()}
                            className="mt-2 px-5 py-2.5 bg-md-on-surface text-md-surface rounded-full text-sm font-bold hover:scale-[1.02] active:scale-[0.98] transition-all flex items-center gap-2 hover:opacity-90"
                        >
                            <FaPlus size="1em" /> İlk Hedefi Ekle
                        </button>
                    )}
                </div>
            ) : (
                <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
                    {filteredProjects.map((project) => {
                        const test = testResults[project.id];
                        const isRevealed = Boolean(revealedKeys[project.id]);
                        const isWebsite = project.type === "website";
                        const isTcp = project.type === "tcp";
                        const isUdp = project.type === "udp";
                        const isSupabase =
                            project.type === "supabase" || (!project.type && !isWebsite && !isTcp && !isUdp);

                        const currentStatus =
                            test?.status !== undefined && test.status !== "idle"
                                ? test.status
                                : project.last_status;
                        const currentDuration =
                            test?.duration !== undefined ? test.duration : project.last_ping_ms;
                        const currentError =
                            test?.error !== undefined ? test.error : project.last_error;

                        return (
                            <div
                                key={project.id}
                                className={`bg-md-surface-container backdrop-blur-xl p-5 rounded-2xl border transition-all duration-200 shadow-sm flex flex-col justify-between gap-4 relative overflow-hidden ${project.enabled
                                        ? currentStatus === "error"
                                            ? "border-md-error/40 bg-md-error/5"
                                            : currentStatus === "timeout"
                                                ? "border-md-warning/40 bg-md-warning/5"
                                                : "border-md-outline-variant/30 hover:border-md-primary/40"
                                        : "border-md-outline-variant/30/80 opacity-75 hover:opacity-100"
                                    }`}
                            >
                                {/* Top row */}
                                <div className="flex items-start justify-between gap-3">
                                    <div className="flex-1 min-w-0">
                                        <div className="flex items-center gap-2 flex-wrap">
                                            <span
                                                className={`text-xs px-2.5 py-1 rounded-lg font-bold inline-flex items-center gap-1.5 ${isWebsite
                                                        ? "bg-md-info/10 text-md-info border border-md-info/20"
                                                        : isTcp
                                                            ? "bg-md-success/10 text-md-success border border-md-success/20"
                                                            : isUdp
                                                                ? "bg-md-warning/10 text-md-warning border border-md-warning/20"
                                                                : "bg-md-primary-container text-md-on-primary-container border border-md-primary/20"
                                                    }`}
                                            >
                                                {isWebsite ? (
                                                    <FaGlobe size="1em" className="text-xs" />
                                                ) : isTcp ? (
                                                    <FaServer size="1em" className="text-xs" />
                                                ) : isUdp ? (
                                                    <FaNetworkWired size="1em" className="text-xs" />
                                                ) : (
                                                    <FaBolt size="1em" className="text-xs" />
                                                )}
                                                {isWebsite
                                                    ? "Web Sitesi"
                                                    : isTcp
                                                        ? "TCP / Port"
                                                        : isUdp
                                                            ? "UDP / Port"
                                                            : "Supabase"}
                                            </span>

                                            <h3 className="text-lg font-extrabold truncate text-md-on-surface">
                                                {project.name}
                                            </h3>

                                            <span
                                                className={`text-xs px-2.5 py-0.5 rounded-full font-bold inline-flex items-center gap-1.5 ${project.enabled
                                                        ? "bg-md-success/10 text-md-success border border-md-success/20"
                                                        : "bg-md-surface-container-highest text-md-on-surface-variant border border-transparent"
                                                    }`}
                                            >
                                                <span
                                                    className={`w-1.5 h-1.5 rounded-full ${project.enabled
                                                            ? "bg-md-success animate-pulse"
                                                            : "bg-md-outline"
                                                        }`}
                                                />
                                                {project.enabled ? "Aktif" : "Pasif"}
                                            </span>
                                        </div>

                                        <p className="text-xs text-md-on-surface-variant font-mono mt-1 truncate">
                                            ID: {project.id}
                                        </p>
                                    </div>

                                    <div className="flex items-center gap-1.5 shrink-0">
                                        <button
                                            onClick={() => handleToggleEnabled(project)}
                                            className={`px-3 py-1.5 rounded-xl text-xs font-bold transition-all flex items-center gap-1.5 border ${project.enabled
                                                    ? "bg-md-success/10 border-md-success/30 text-md-success hover:bg-md-success/20"
                                                    : "bg-md-surface-container-high border-transparent text-md-on-surface-variant hover:bg-md-surface-container-highest"
                                                }`}
                                            title={project.enabled ? "Pasife Al" : "Aktif Et"}
                                        >
                                            {project.enabled ? "Aktif" : "Pasif"}
                                        </button>

                                        <button
                                            onClick={() => handleOpenModal(project)}
                                            className="p-2 text-md-on-surface-variant hover:text-md-on-surface hover:bg-md-surface-container-high rounded-xl text-sm transition-all"
                                            title="Düzenle"
                                        >
                                            <FaEdit size="1em" />
                                        </button>

                                        <button
                                            onClick={() => setDeletingProject(project)}
                                            className="p-2 text-md-error hover:text-md-error hover:bg-md-error/10 rounded-xl text-sm transition-all"
                                            title="Sil"
                                        >
                                            <FaTrash size="1em" />
                                        </button>
                                    </div>
                                </div>

                                {/* URL & Payload / Key Details */}
                                <div className="space-y-2 bg-md-surface-container-low p-3 rounded-xl border border-md-outline-variant/30 text-xs">
                                    <div className="flex items-center justify-between gap-2">
                                        <span className="text-md-on-surface-variant font-semibold w-12 flex-shrink-0">
                                            {isTcp || isUdp ? "Host:" : "URL:"}
                                        </span>
                                        {isTcp || isUdp ? (
                                            <span className="font-mono text-md-on-surface text-md-on-surface truncate flex-1">
                                                {project.supabase_url}
                                            </span>
                                        ) : (
                                            <a
                                                href={project.supabase_url}
                                                target="_blank"
                                                rel="noopener noreferrer"
                                                className="font-mono text-md-on-surface text-md-on-surface truncate hover:text-md-primary transition-colors flex-1"
                                            >
                                                {project.supabase_url}
                                            </a>
                                        )}
                                        <div className="flex items-center gap-1">
                                            <button
                                                onClick={() =>
                                                    handleCopy(project.supabase_url, `url-${project.id}`)
                                                }
                                                className="p-1 text-md-on-surface-variant hover:text-md-on-surface hover:text-md-on-surface transition-colors"
                                                title="Kopyala"
                                            >
                                                {copiedId === `url-${project.id}` ? (
                                                    <FaCheck size="1em" className="text-md-success" />
                                                ) : (
                                                    <FaCopy size="1em" />
                                                )}
                                            </button>
                                            {!isTcp && !isUdp && (
                                                <a
                                                    href={project.supabase_url}
                                                    target="_blank"
                                                    rel="noopener noreferrer"
                                                    className="p-1 text-md-on-surface-variant hover:text-md-on-surface hover:text-md-on-surface transition-colors"
                                                    title="Tarayıcıda Aç"
                                                >
                                                    <FaExternalLinkAlt size="1em" className="text-[11px]" />
                                                </a>
                                            )}
                                        </div>
                                    </div>

                                    {isUdp && project.supabase_key && (
                                        <div className="flex items-center justify-between gap-2 border-t border-md-outline-variant/30/50 pt-1.5">
                                            <span className="text-md-on-surface-variant font-semibold w-12 flex-shrink-0">
                                                Payload:
                                            </span>
                                            <span className="font-mono text-md-on-surface text-md-on-surface truncate flex-1 select-all">
                                                {project.supabase_key}
                                            </span>
                                            <div className="flex items-center gap-1">
                                                <button
                                                    onClick={() =>
                                                        handleCopy(
                                                            project.supabase_key || "",
                                                            `payload-${project.id}`,
                                                        )
                                                    }
                                                    className="p-1 text-md-on-surface-variant hover:text-md-on-surface hover:text-md-on-surface transition-colors"
                                                    title="Payload Kopyala"
                                                >
                                                    {copiedId === `payload-${project.id}` ? (
                                                        <FaCheck size="1em" className="text-md-success" />
                                                    ) : (
                                                        <FaCopy size="1em" />
                                                    )}
                                                </button>
                                            </div>
                                        </div>
                                    )}

                                    {isSupabase && (
                                        <div className="flex items-center justify-between gap-2 border-t border-md-outline-variant/30/50 pt-1.5">
                                            <span className="text-md-on-surface-variant font-semibold w-12 flex-shrink-0">
                                                Key:
                                            </span>
                                            <span className="font-mono text-md-on-surface text-md-on-surface truncate flex-1 select-all">
                                                {isRevealed
                                                    ? project.supabase_key || "—"
                                                    : "•".repeat(24)}
                                            </span>
                                            <div className="flex items-center gap-1">
                                                <button
                                                    onClick={() => toggleRevealKey(project.id)}
                                                    className="p-1 text-md-on-surface-variant hover:text-md-on-surface hover:text-md-on-surface transition-colors"
                                                    title={isRevealed ? "Gizle" : "Göster"}
                                                >
                                                    {isRevealed ? <FaEyeSlash size="1em" /> : <FaEye size="1em" />}
                                                </button>
                                                <button
                                                    onClick={() =>
                                                        handleCopy(
                                                            project.supabase_key || "",
                                                            `key-${project.id}`,
                                                        )
                                                    }
                                                    className="p-1 text-md-on-surface-variant hover:text-md-on-surface hover:text-md-on-surface transition-colors"
                                                    title="Key Kopyala"
                                                >
                                                    {copiedId === `key-${project.id}` ? (
                                                        <FaCheck size="1em" className="text-md-success" />
                                                    ) : (
                                                        <FaCopy size="1em" />
                                                    )}
                                                </button>
                                            </div>
                                        </div>
                                    )}
                                </div>

                                {/* Metrics Section */}
                                <div className="grid grid-cols-2 gap-2 text-xs bg-md-surface-container-low p-2.5 rounded-xl border border-md-outline-variant/30/40">
                                    <div>
                                        <span className="text-md-on-surface-variant font-semibold block text-xs">
                                            Son Test Tarihi:
                                        </span>
                                        <span className="font-medium text-md-on-surface text-md-on-surface flex items-center gap-1 mt-0.5">
                                            <FaClock size="1em" className="text-[11px] text-md-on-surface-variant" />
                                            {formatTestDate(project.last_tested_at)}
                                        </span>
                                    </div>
                                    <div>
                                        <span className="text-md-on-surface-variant font-semibold block text-xs">
                                            Ping Süresi:
                                        </span>
                                        <span className="font-medium mt-0.5 inline-flex items-center gap-1.5">
                                            {currentDuration !== null && currentDuration !== undefined ? (
                                                <span
                                                    className={`px-2 py-0.5 rounded-md font-bold text-xs ${currentDuration < 300
                                                            ? "bg-md-success/10 text-md-success "
                                                            : currentDuration < 800
                                                                ? "bg-md-warning/10 text-md-warning "
                                                                : "bg-md-error/10 text-md-error "
                                                        }`}
                                                >
                                                    {currentDuration} ms
                                                </span>
                                            ) : (
                                                <span className="text-md-on-surface-variant">—</span>
                                            )}
                                        </span>
                                    </div>
                                </div>

                                {/* Last Error Message Alert */}
                                {currentError && (
                                    <div className="bg-md-error/10 border border-md-error/20 text-md-error p-2 rounded-xl text-xs flex items-center gap-2">
                                        <FaExclamationTriangle size="1em" className="shrink-0 text-sm" />
                                        <span className="truncate" title={currentError}>
                                            {currentError}
                                        </span>
                                    </div>
                                )}

                                {/* Footer */}
                                <div className="flex items-center justify-between pt-2 border-t border-md-outline-variant/30">
                                    <div className="flex items-center gap-2 text-xs">
                                        {test?.status === "testing" ? (
                                            <span className="flex items-center gap-1.5 text-md-primary font-medium">
                                                <FaSync size="1em" className="animate-spin text-xs" />
                                                Kontrol yapılıyor...
                                            </span>
                                        ) : currentStatus === "ok" ? (
                                            <span className="flex items-center gap-1.5 text-md-success font-bold bg-md-success/10 px-2.5 py-1 rounded-lg">
                                                <FaCheckCircle size="1em" />
                                                Çalışıyor ({currentDuration || 0}ms)
                                            </span>
                                        ) : currentStatus === "timeout" ? (
                                            <span className="flex items-center gap-1.5 text-md-warning font-bold bg-md-warning/10 px-2.5 py-1 rounded-lg">
                                                <FaClock size="1em" />
                                                Zaman Aşımı
                                            </span>
                                        ) : currentStatus === "error" ? (
                                            <span
                                                className="flex items-center gap-1.5 text-md-error font-bold bg-md-error/10 px-2.5 py-1 rounded-lg truncate max-w-[200px]"
                                                title={currentError || "Hata"}
                                            >
                                                <FaTimesCircle size="1em" />
                                                {currentError || "Hata"}
                                            </span>
                                        ) : (
                                            <span className="text-md-on-surface-variant font-medium flex items-center gap-1">
                                                <FaClock size="1em" className="text-[11px]" />
                                                Henüz sınanmadı
                                            </span>
                                        )}
                                    </div>

                                    <button
                                        onClick={() => handleTestProject(project)}
                                        disabled={test?.status === "testing" || isTestingAll}
                                        className="px-3.5 py-1.5 bg-md-surface-container-high hover:bg-md-primary hover:text-md-on-primary dark:hover:bg-md-primary text-md-on-surface rounded-xl text-xs font-bold transition-all flex items-center gap-1.5 disabled:opacity-50"
                                    >
                                        <FaPlay size="1em" className="text-[11px]" />
                                        <span>Sına</span>
                                    </button>
                                </div>
                            </div>
                        );
                    })}
                </div>
            )}

            {/* Add / Edit Modal */}
            {isModalOpen && (
                <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/70 backdrop-blur-md animate-fade-in">
                    <div className="w-full max-w-xl bg-md-surface-container rounded-3xl border border-md-outline-variant/30 shadow-2xl p-6 md:p-7 flex flex-col gap-5 relative max-h-[92vh] overflow-y-auto [scrollbar-width:thin] [scrollbar-color:rgba(150,150,150,0.25)_transparent]">
                        <div className="flex items-center justify-between">
                            <div className="flex items-center gap-3">
                                <div className="w-10 h-10 rounded-xl bg-md-primary-container text-md-on-primary-container flex items-center justify-center text-lg">
                                    {editingProject ? <FaEdit size="1em" /> : <FaPlus size="1em" />}
                                </div>
                                <div>
                                    <h2 className="text-xl font-bold text-md-on-surface">
                                        {editingProject ? "Hedefi Düzenle" : "Yeni İzleme Hedefi Ekle"}
                                    </h2>
                                    <p className="text-xs text-md-on-surface-variant">
                                        Web sitesi, TCP/UDP soket veya Supabase kontrolü
                                    </p>
                                </div>
                            </div>
                            <button
                                onClick={() => setIsModalOpen(false)}
                                className="p-2 text-md-on-surface-variant hover:text-md-on-surface-variant hover:text-md-on-surface rounded-xl hover:bg-md-surface-container-high transition-all"
                            >
                                <FaTimes size="1em" />
                            </button>
                        </div>

                        <form onSubmit={handleFormSubmit} className="flex flex-col gap-4">
                            <div className="space-y-1.5">
                                <label className="text-xs font-bold uppercase tracking-wider text-md-on-surface-variant">
                                    Hedef Türü *
                                </label>
                                <div className="grid grid-cols-2 gap-2.5">
                                    <button
                                        type="button"
                                        onClick={() =>
                                            setFormData((prev) => ({
                                                ...prev,
                                                type: "website",
                                            }))
                                        }
                                        className={`p-3 rounded-2xl border text-left flex items-center gap-3 transition-all ${formData.type === "website"
                                                ? "border-md-info bg-md-info/10 ring-2 ring-md-info/20 shadow-sm"
                                                : "border-md-outline-variant/40 hover:border-md-outline-variant bg-md-surface-container-low"
                                            }`}
                                    >
                                        <div
                                            className={`w-10 h-10 rounded-xl flex items-center justify-center shrink-0 text-base ${formData.type === "website"
                                                    ? "bg-md-info text-md-on-info shadow-md"
                                                    : "bg-md-surface-container-high text-md-on-surface-variant"
                                                }`}
                                        >
                                            <FaGlobe size="1em" />
                                        </div>
                                        <div className="min-w-0 flex-1">
                                            <p className="text-sm font-bold text-md-on-surface truncate">
                                                Web Sitesi
                                            </p>
                                            <p className="text-xs text-md-on-surface-variant mt-0.5 truncate">
                                                HTTP yanıt & ping
                                            </p>
                                        </div>
                                    </button>

                                    <button
                                        type="button"
                                        onClick={() =>
                                            setFormData((prev) => ({
                                                ...prev,
                                                type: "tcp",
                                            }))
                                        }
                                        className={`p-3 rounded-2xl border text-left flex items-center gap-3 transition-all ${formData.type === "tcp"
                                                ? "border-md-success bg-md-success/10 ring-2 ring-md-success/20 shadow-sm"
                                                : "border-md-outline-variant/40 hover:border-md-outline-variant bg-md-surface-container-low"
                                            }`}
                                    >
                                        <div
                                            className={`w-10 h-10 rounded-xl flex items-center justify-center shrink-0 text-base ${formData.type === "tcp"
                                                    ? "bg-md-success text-md-on-success shadow-md"
                                                    : "bg-md-surface-container-high text-md-on-surface-variant"
                                                }`}
                                        >
                                            <FaServer size="1em" />
                                        </div>
                                        <div className="min-w-0 flex-1">
                                            <p className="text-sm font-bold text-md-on-surface truncate">
                                                TCP / Port
                                            </p>
                                            <p className="text-xs text-md-on-surface-variant mt-0.5 truncate">
                                                SSH, Port & Ping takibi
                                            </p>
                                        </div>
                                    </button>

                                    <button
                                        type="button"
                                        onClick={() =>
                                            setFormData((prev) => ({
                                                ...prev,
                                                type: "udp",
                                            }))
                                        }
                                        className={`p-3 rounded-2xl border text-left flex items-center gap-3 transition-all ${formData.type === "udp"
                                                ? "border-md-warning bg-md-warning/10 ring-2 ring-md-warning/20 shadow-sm"
                                                : "border-md-outline-variant/40 hover:border-md-outline-variant bg-md-surface-container-low"
                                            }`}
                                    >
                                        <div
                                            className={`w-10 h-10 rounded-xl flex items-center justify-center shrink-0 text-base ${formData.type === "udp"
                                                    ? "bg-md-warning text-md-on-warning shadow-md"
                                                    : "bg-md-surface-container-high text-md-on-surface-variant"
                                                }`}
                                        >
                                            <FaNetworkWired size="1em" />
                                        </div>
                                        <div className="min-w-0 flex-1">
                                            <p className="text-sm font-bold text-md-on-surface truncate">
                                                UDP / Port
                                            </p>
                                            <p className="text-xs text-md-on-surface-variant mt-0.5 truncate">
                                                QUIC, DNS & Oyun pingi
                                            </p>
                                        </div>
                                    </button>

                                    <button
                                        type="button"
                                        onClick={() =>
                                            setFormData((prev) => ({
                                                ...prev,
                                                type: "supabase",
                                            }))
                                        }
                                        className={`p-3 rounded-2xl border text-left flex items-center gap-3 transition-all ${formData.type === "supabase"
                                                ? "border-md-primary bg-md-primary/10 ring-2 ring-md-primary/20 shadow-sm"
                                                : "border-md-outline-variant/40 hover:border-md-outline-variant bg-md-surface-container-low"
                                            }`}
                                    >
                                        <div
                                            className={`w-10 h-10 rounded-xl flex items-center justify-center shrink-0 text-base ${formData.type === "supabase"
                                                    ? "bg-md-primary text-md-on-primary shadow-md "
                                                    : "bg-md-surface-container-high text-md-on-surface-variant"
                                                }`}
                                        >
                                            <FaBolt size="1em" />
                                        </div>
                                        <div className="min-w-0 flex-1">
                                            <p className="text-sm font-bold text-md-on-surface truncate">
                                                Supabase
                                            </p>
                                            <p className="text-xs text-md-on-surface-variant mt-0.5 truncate">
                                                RPC sağlık kontrolü
                                            </p>
                                        </div>
                                    </button>
                                </div>
                            </div>

                            <div className="space-y-1.5">
                                <label className="text-xs font-bold uppercase tracking-wider text-md-on-surface-variant">
                                    {formData.type === "website"
                                        ? "Site veya Servis Adı *"
                                        : formData.type === "tcp"
                                            ? "Sunucu / Port Adı *"
                                            : formData.type === "udp"
                                                ? "UDP Servis Adı *"
                                                : "Proje Adı *"}
                                </label>
                                <input
                                    type="text"
                                    required
                                    placeholder={
                                        formData.type === "website"
                                            ? "Örn: KeremKuyucu Portföy veya API Sunucusu"
                                            : formData.type === "tcp"
                                                ? "Örn: Oracle VPS (SSH) veya Minecraft"
                                                : formData.type === "udp"
                                                    ? "Örn: Hytale Sunucusu veya Cloudflare DNS"
                                                    : "Örn: Proje-1 veya Egl-Yıllık DB"
                                    }
                                    value={formData.name}
                                    onChange={(e) =>
                                        setFormData({ ...formData, name: e.target.value })
                                    }
                                    className="w-full px-4 py-3 rounded-xl bg-md-surface-container-high border border-md-outline-variant/50 focus:outline-none focus:ring-2 focus:ring-md-primary text-sm font-medium transition-all"
                                />
                            </div>

                            <div className="space-y-1.5">
                                <label className="text-xs font-bold uppercase tracking-wider text-md-on-surface-variant">
                                    {formData.type === "website"
                                        ? "Web Sitesi URL *"
                                        : formData.type === "tcp" || formData.type === "udp"
                                            ? "Sunucu IP / Host ve Port *"
                                            : "Supabase URL *"}
                                </label>
                                <input
                                    type={formData.type === "website" ? "url" : "text"}
                                    required
                                    placeholder={
                                        formData.type === "website"
                                            ? "https://kuyucu.dev"
                                            : formData.type === "tcp"
                                                ? "203.0.113.10:22 veya server.alanadin.com:443"
                                                : formData.type === "udp"
                                                    ? "server.kuyucu.dev:5520 veya 1.1.1.1:53"
                                                    : "https://xxxxxxxx.supabase.co"
                                    }
                                    value={formData.supabase_url}
                                    onChange={(e) =>
                                        setFormData({ ...formData, supabase_url: e.target.value })
                                    }
                                    className="w-full px-4 py-3 rounded-xl bg-md-surface-container-high border border-md-outline-variant/50 focus:outline-none focus:ring-2 focus:ring-md-primary text-sm font-mono transition-all"
                                />
                            </div>

                            {formData.type === "supabase" ? (
                                <div className="space-y-1.5">
                                    <label className="text-xs font-bold uppercase tracking-wider text-md-on-surface-variant">
                                        Supabase Key (Anon / Publishable) *
                                    </label>
                                    <input
                                        type="text"
                                        required
                                        placeholder="sb_publishable_... veya anon JWT"
                                        value={formData.supabase_key}
                                        onChange={(e) =>
                                            setFormData({ ...formData, supabase_key: e.target.value })
                                        }
                                        className="w-full px-4 py-3 rounded-xl bg-md-surface-container-high border border-md-outline-variant/50 focus:outline-none focus:ring-2 focus:ring-md-primary text-sm font-mono transition-all"
                                    />
                                </div>
                            ) : formData.type === "udp" ? (
                                <div className="space-y-2">
                                    <div className="p-3 bg-md-warning/10 border border-md-warning/20 rounded-xl text-xs text-md-warning flex items-center gap-2.5">
                                        <FaNetworkWired size="1em" className="shrink-0 text-sm" />
                                        <span>
                                            UDP paket sorgusu ile gecikme (ms) ölçülür. QUIC/Hytale (5520), DNS (53), NTP (123) ve Bedrock (19132) otomatik algılanır.
                                        </span>
                                    </div>
                                    <div className="space-y-1">
                                        <label className="text-xs font-semibold text-md-on-surface-variant flex items-center justify-between">
                                            <span>Özel Paket / Payload (İsteğe Bağlı)</span>
                                            <span className="text-[11px] text-md-on-surface-variant font-normal">
                                                Metin veya Hex (0x...)
                                            </span>
                                        </label>
                                        <input
                                            type="text"
                                            placeholder="Boş bırakılırsa porta uygun standart paket gönderilir"
                                            value={formData.supabase_key}
                                            onChange={(e) =>
                                                setFormData({ ...formData, supabase_key: e.target.value })
                                            }
                                            className="w-full px-4 py-2.5 rounded-xl bg-md-surface-container-high border border-md-outline-variant/50 focus:outline-none focus:ring-2 focus:ring-md-primary text-xs font-mono transition-all"
                                        />
                                    </div>
                                </div>
                            ) : formData.type === "tcp" ? (
                                <div className="p-3 bg-md-success/10 border border-md-success/20 rounded-xl text-xs text-md-success flex items-center gap-2.5">
                                    <FaServer size="1em" className="shrink-0 text-sm" />
                                    <span>
                                        TCP soket pingi ile port erişilebilirliği ve gecikme süresi (ms) ölçülür (SSH 22, Web 443, Minecraft 25565 vb.).
                                    </span>
                                </div>
                            ) : (
                                <div className="p-3 bg-md-info/10 border border-md-info/20 rounded-xl text-xs text-md-info flex items-center gap-2.5">
                                    <FaGlobe size="1em" className="shrink-0 text-sm" />
                                    <span>
                                        Web siteleri ve HTTP servisleri için durum kodu ve yanıt süresi (ping) ölçülür.
                                    </span>
                                </div>
                            )}

                            {/* Enabled Switch */}
                            <div className="flex items-center justify-between p-3.5 bg-md-surface-container-low rounded-xl border border-md-outline-variant/40">
                                <div>
                                    <p className="text-sm font-bold text-md-on-surface ">
                                        İzleme Durumu
                                    </p>
                                    <p className="text-xs text-md-on-surface-variant">
                                        Aktif hedefler periyodik olarak kontrol edilir ve kesintide e-posta gönderilir
                                    </p>
                                </div>
                                <button
                                    type="button"
                                    onClick={() =>
                                        setFormData({ ...formData, enabled: !formData.enabled })
                                    }
                                    className={`relative inline-flex h-6 w-11 items-center rounded-full transition-colors ${formData.enabled ? "bg-md-success" : "bg-md-surface-container-highest bg-md-surface-container-highest"
                                        }`}
                                >
                                    <span
                                        className={`inline-block h-4 w-4 transform rounded-full bg-white transition-transform ${formData.enabled ? "translate-x-6" : "translate-x-1"
                                            }`}
                                    />
                                </button>
                            </div>

                            {/* Connection Test before Save */}
                            <div className="flex items-center justify-between gap-3 pt-1">
                                <button
                                    type="button"
                                    onClick={handleModalTest}
                                    disabled={
                                        modalTestResult.status === "testing" ||
                                        !formData.supabase_url ||
                                        (formData.type === "supabase" && !formData.supabase_key)
                                    }
                                    className="px-4 py-2 bg-md-surface-container-high hover:bg-md-surface-container-highest text-xs font-bold rounded-xl transition-all disabled:opacity-50 flex items-center gap-1.5"
                                >
                                    <FaPlay size="1em" className="text-[11px]" />
                                    <span>
                                        {modalTestResult.status === "testing"
                                            ? "Sınanıyor..."
                                            : "Bağlantıyı Sına"}
                                    </span>
                                </button>

                                {modalTestResult.status === "ok" && (
                                    <span className="text-xs text-md-success font-bold flex items-center gap-1">
                                        <FaCheckCircle size="1em" /> Yanıt Alındı ({modalTestResult.duration}ms)
                                    </span>
                                )}
                                {modalTestResult.status === "error" && (
                                    <span
                                        className="text-xs text-md-error font-bold flex items-center gap-1 truncate max-w-[200px]"
                                        title={modalTestResult.error}
                                    >
                                        <FaTimesCircle size="1em" /> {modalTestResult.error || "Hata"}
                                    </span>
                                )}
                                {modalTestResult.status === "timeout" && (
                                    <span className="text-xs text-md-warning font-bold flex items-center gap-1">
                                        <FaClock size="1em" /> Zaman aşımı
                                    </span>
                                )}
                            </div>

                            {/* Modal Actions */}
                            <div className="flex items-center justify-end gap-3 mt-2 pt-4 border-t border-md-outline-variant/30">
                                <button
                                    type="button"
                                    onClick={() => setIsModalOpen(false)}
                                    className="px-5 py-2.5 rounded-xl text-sm font-bold text-md-on-surface-variant text-md-on-surface-variant hover:bg-md-surface-container-high transition-all"
                                >
                                    Vazgeç
                                </button>
                                <button
                                    type="submit"
                                    disabled={isSubmitting}
                                    className="px-6 py-2.5 bg-md-on-surface text-md-surface rounded-full text-sm font-bold hover:scale-[1.02] active:scale-[0.98] transition-all disabled:opacity-50 flex items-center gap-2 hover:opacity-90"
                                >
                                    {isSubmitting ? (
                                        <>
                                            <FaSync size="1em" className="animate-spin text-xs" />
                                            <span>Kaydediliyor...</span>
                                        </>
                                    ) : (
                                        <>
                                            <FaCheck size="1em" />
                                            <span>{editingProject ? "Güncelle" : "Kaydet"}</span>
                                        </>
                                    )}
                                </button>
                            </div>
                        </form>
                    </div>
                </div>
            )}

            {/* Delete Confirmation Modal */}
            {deletingProject && (
                <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-md animate-fade-in">
                    <div className="w-full max-w-md bg-md-surface-container rounded-3xl border border-md-outline-variant/30 shadow-2xl p-6 md:p-8 flex flex-col items-center text-center gap-5">
                        <div className="w-16 h-16 rounded-2xl bg-md-error/10 text-md-error flex items-center justify-center text-2xl">
                            <FaExclamationTriangle size="1em" />
                        </div>
                        <div>
                            <h3 className="text-xl font-bold text-md-on-surface">
                                Hedefi Silmek İstiyor musunuz?
                            </h3>
                            <p className="text-sm text-md-on-surface-variant mt-2">
                                <span className="font-bold text-md-on-surface">
                                    "{deletingProject.name}"
                                </span>{" "}
                                tablodan kalıcı olarak silinecek ve artık sağlık kontrolü ile
                                ping izlemesi yapılmayacaktır.
                            </p>
                        </div>
                        <div className="flex items-center gap-3 w-full mt-2">
                            <button
                                onClick={() => setDeletingProject(null)}
                                disabled={isDeleting}
                                className="flex-1 py-3 bg-md-surface-container-high hover:bg-md-surface-container-highest text-md-on-surface font-bold rounded-xl text-sm transition-all"
                            >
                                Vazgeç
                            </button>
                            <button
                                onClick={handleDeleteProject}
                                disabled={isDeleting}
                                className="flex-1 py-3 bg-md-error hover:bg-md-error/90 text-md-on-error font-bold rounded-xl text-sm transition-all shadow-lg flex items-center justify-center gap-2"
                            >
                                {isDeleting ? (
                                    <>
                                        <FaSync size="1em" className="animate-spin text-xs" />
                                        <span>Siliniyor...</span>
                                    </>
                                ) : (
                                    <>
                                        <FaTrash size="1em" />
                                        <span>Evet, Sil</span>
                                    </>
                                )}
                            </button>
                        </div>
                    </div>
                </div>
            )}
        </div>
    );
}