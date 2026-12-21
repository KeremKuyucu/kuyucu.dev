"use client";

import { useState, useEffect, useCallback, Suspense } from "react";
import dynamic from "next/dynamic";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { useTheme } from "next-themes";
import {
    BarChart3,
    Bug,
    ChevronLeft,
    ChevronRight,
    CreditCard,
    ExternalLink,
    LayoutGrid,
    Link2,
    Lock,
    LogOut,
    Mail,
    Megaphone,
    Menu,
    Moon,
    Palette,
    RefreshCw,
    Server,
    ShieldCheck,
    StickyNote,
    Sun,
    Wallet,
    X,
} from "lucide-react";
import { FcGoogle } from "react-icons/fc";
import { createClient } from "@/lib/supabase/client";
import { getAuthHeaders } from "@/lib/auth-headers";
import { Toaster } from "@/components/ui/sonner";
import { toast } from "sonner";
import { ConfirmProvider } from "@/app/components/admin/ConfirmDialog";

type M3Seed = "lavender" | "sage" | "ocean" | "terracotta";

const SEEDS: { id: M3Seed; label: string; swatch: string }[] = [
    { id: "lavender", label: "Lavender", swatch: "#9A82DB" },
    { id: "sage", label: "Sage", swatch: "#6AA873" },
    { id: "ocean", label: "Ocean", swatch: "#6B9BF2" },
    { id: "terracotta", label: "Terracotta", swatch: "#DC8267" },
];

// --- Props interface for all admin module components ---
interface AdminModuleProps {
    authToken: string;
    onNavigate?: (moduleId: string) => void;
}

// --- Module Loading Skeleton Loader ---
function ModuleLoadingSkeleton() {
    return (
        <div className="w-full space-y-6 animate-pulse">
            {/* Header skeleton */}
            <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 pb-6 border-b border-md-outline-variant/40">
                <div className="space-y-2">
                    <div className="h-8 w-48 bg-md-surface-container-high rounded-2xl" />
                    <div className="h-4 w-72 bg-md-surface-container rounded-xl" />
                </div>
                <div className="flex items-center gap-2">
                    <div className="h-10 w-24 bg-md-surface-container-high rounded-full" />
                    <div className="h-10 w-32 bg-md-surface-container-high rounded-full" />
                </div>
            </div>

            {/* Quick stats grid skeleton */}
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
                {[1, 2, 3, 4].map((i) => (
                    <div
                        key={i}
                        className="h-28 bg-md-surface-container rounded-[24px] p-5 flex flex-col justify-between"
                    >
                        <div className="flex justify-between items-center">
                            <div className="h-4 w-20 bg-md-surface-container-high rounded-lg" />
                            <div className="w-8 h-8 rounded-xl bg-md-surface-container-high" />
                        </div>
                        <div className="h-7 w-28 bg-md-surface-container-high rounded-xl" />
                    </div>
                ))}
            </div>

            {/* Main content table/chart skeleton */}
            <div className="h-96 bg-md-surface-container rounded-[28px] p-6 flex flex-col justify-between">
                <div className="flex justify-between items-center">
                    <div className="h-5 w-36 bg-md-surface-container-high rounded-xl" />
                    <div className="h-8 w-44 bg-md-surface-container-high rounded-full" />
                </div>
                <div className="space-y-3 my-auto">
                    <div className="h-4 bg-md-surface-container-high rounded-full w-full" />
                    <div className="h-4 bg-md-surface-container-high rounded-full w-5/6" />
                    <div className="h-4 bg-md-surface-container-high rounded-full w-4/6" />
                    <div className="h-4 bg-md-surface-container-high rounded-full w-3/6" />
                </div>
                <div className="h-4 w-32 bg-md-surface-container-high rounded-full" />
            </div>
        </div>
    );
}

// --- Lazy-Loaded Dynamic Module Components ---
const OverviewDashboard = dynamic<AdminModuleProps>(
    () => import("@/app/components/admin/OverviewDashboard"),
    { loading: () => <ModuleLoadingSkeleton />, ssr: false }
);

const NotesManager = dynamic<AdminModuleProps>(
    () => import("@/app/components/admin/NotesManager"),
    { loading: () => <ModuleLoadingSkeleton />, ssr: false }
);

const MessagesManager = dynamic<AdminModuleProps>(
    () => import("@/app/components/admin/MessagesManager"),
    { loading: () => <ModuleLoadingSkeleton />, ssr: false }
);

const AnalyticsManager = dynamic<AdminModuleProps>(
    () => import("@/app/components/admin/AnalyticsManager"),
    { loading: () => <ModuleLoadingSkeleton />, ssr: false }
);

const ErrorLogsManager = dynamic<AdminModuleProps>(
    () => import("@/app/components/admin/ErrorLogsManager"),
    { loading: () => <ModuleLoadingSkeleton />, ssr: false }
);

const ExpenseTracker = dynamic<AdminModuleProps>(
    () => import("@/app/components/admin/ExpenseTracker"),
    { loading: () => <ModuleLoadingSkeleton />, ssr: false }
);

const SubscriptionManager = dynamic<AdminModuleProps>(
    () => import("@/app/components/admin/SubscriptionManager"),
    { loading: () => <ModuleLoadingSkeleton />, ssr: false }
);

const LinkManager = dynamic<AdminModuleProps>(
    () => import("@/app/components/admin/LinkManager"),
    { loading: () => <ModuleLoadingSkeleton />, ssr: false }
);

const MonitorManager = dynamic<AdminModuleProps>(
    () => import("@/app/components/admin/MonitorManager"),
    { loading: () => <ModuleLoadingSkeleton />, ssr: false }
);

const BseuAnnouncementsManager = dynamic<AdminModuleProps>(
    () => import("@/app/components/admin/BseuAnnouncementsManager"),
    { loading: () => <ModuleLoadingSkeleton />, ssr: false }
);

// --- Admin Modules Configuration ---
interface AdminModule {
    id: string;
    label: string;
    icon: React.ElementType;
    component: React.ComponentType<AdminModuleProps>;
}

const MODULES: AdminModule[] = [
    {
        id: "overview",
        label: "Genel Bakış",
        icon: LayoutGrid,
        component: OverviewDashboard,
    },
    {
        id: "notes",
        label: "Notlar",
        icon: StickyNote,
        component: NotesManager,
    },
    {
        id: "messages",
        label: "Mesajlar",
        icon: Mail,
        component: MessagesManager,
    },
    {
        id: "analytics",
        label: "Analiz",
        icon: BarChart3,
        component: AnalyticsManager,
    },
    {
        id: "error-logs",
        label: "Hata Analizi",
        icon: Bug,
        component: ErrorLogsManager,
    },
    {
        id: "expenses",
        label: "Harcamalar",
        icon: Wallet,
        component: ExpenseTracker,
    },
    {
        id: "subscriptions",
        label: "Abonelikler",
        icon: CreditCard,
        component: SubscriptionManager,
    },
    {
        id: "links",
        label: "Kısa Linkler",
        icon: Link2,
        component: LinkManager,
    },
    {
        id: "monitor",
        label: "Monitör",
        icon: Server,
        component: MonitorManager,
    },
    {
        id: "bseu-announcements",
        label: "BŞEÜ Duyuru",
        icon: Megaphone,
        component: BseuAnnouncementsManager,
    },
];

function AdminDashboardContent() {
    const searchParams = useSearchParams();
    const { resolvedTheme, setTheme } = useTheme();
    const [mounted, setMounted] = useState(false);
    const [seed, setSeed] = useState<M3Seed>("lavender");
    const [paletteOpen, setPaletteOpen] = useState(false);

    const [isAuthenticated, setIsAuthenticated] = useState(false);
    const [checkingAuth, setCheckingAuth] = useState(true);
    const [authToken, setAuthToken] = useState<string | null>(null);
    const [userEmail, setUserEmail] = useState<string | null>(null);
    const [isLoading, setIsLoading] = useState(false);
    const [errorMessage, setErrorMessage] = useState("");

    // Active Tab & Navigation - initialized from URL query param if present
    const [activeTab, setActiveTab] = useState<string>(() => {
        if (typeof window !== "undefined") {
            const params = new URLSearchParams(window.location.search);
            const tabParam = params.get("tab");
            if (tabParam && MODULES.some((m) => m.id === tabParam)) {
                return tabParam;
            }
        }
        return MODULES[0].id;
    });

    // Keep-alive cache of visited tabs so switching modules doesn't refetch or lose state
    const [visitedTabs, setVisitedTabs] = useState<string[]>([activeTab]);

    useEffect(() => {
        setVisitedTabs((prev) => (prev.includes(activeTab) ? prev : [...prev, activeTab]));
    }, [activeTab]);

    // Sidebar States
    const [isSidebarCollapsed, setIsSidebarCollapsed] = useState(false);
    const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);
    const [badgeCounts, setBadgeCounts] = useState<Record<string, number>>({});
    const [badgeRefreshTick, setBadgeRefreshTick] = useState(0);
    const [moduleRefreshKeys, setModuleRefreshKeys] = useState<Record<string, number>>({});

    const handleGlobalRefresh = useCallback(() => {
        const current = MODULES.find((m) => m.id === activeTab) || MODULES[0];
        setBadgeRefreshTick((prev) => prev + 1);
        setModuleRefreshKeys((prev) => ({
            ...prev,
            [current.id]: (prev[current.id] ?? 0) + 1,
        }));
        toast.info(`${current.label} ve rozetler yenileniyor...`);
    }, [activeTab]);

    // Fetch lightweight sidebar badge counts once authenticated or refreshed
    useEffect(() => {
        if (!isAuthenticated || !authToken) return;

        let cancelled = false;
        const headers = getAuthHeaders(authToken);

        const loadBadgeCounts = async () => {
            const [messagesRes, errorsRes, subsRes] = await Promise.allSettled([
                fetch("/api/admin/messages", { headers }).then((r) => (r.ok ? r.json() : null)),
                fetch("/api/admin/error-logs?limit=10", { headers }).then((r) => (r.ok ? r.json() : null)),
                fetch("/api/admin/subscriptions", { headers }).then((r) => (r.ok ? r.json() : null)),
            ]);

            if (cancelled) return;

            const next: Record<string, number> = {};

            if (messagesRes.status === "fulfilled" && Array.isArray(messagesRes.value?.messages)) {
                next.messages = messagesRes.value.messages.length;
            }

            if (errorsRes.status === "fulfilled" && typeof errorsRes.value?.total_count === "number") {
                next["error-logs"] = errorsRes.value.total_count;
            }

            if (subsRes.status === "fulfilled" && Array.isArray(subsRes.value?.subscriptions)) {
                const now = new Date();
                now.setHours(0, 0, 0, 0);
                const limit = new Date(now);
                limit.setDate(limit.getDate() + 14);

                next.subscriptions = subsRes.value.subscriptions.filter(
                    (s: { status?: string; renewal_date?: string }) => {
                        if (s.status && s.status !== "active") return false;
                        if (!s.renewal_date) return false;
                        const d = new Date(s.renewal_date);
                        if (Number.isNaN(d.getTime())) return false;
                        d.setHours(0, 0, 0, 0);
                        return d >= now && d <= limit;
                    }
                ).length;
            }

            setBadgeCounts(next);
        };

        loadBadgeCounts();
        return () => {
            cancelled = true;
        };
    }, [isAuthenticated, authToken, badgeRefreshTick]);

    // Restore M3 seed from localStorage
    useEffect(() => {
        setMounted(true);
        try {
            const saved = localStorage.getItem("m3-seed") as M3Seed | null;
            if (saved && SEEDS.some((s) => s.id === saved)) {
                setSeed(saved);
                if (saved === "lavender") {
                    document.documentElement.removeAttribute("data-m3-seed");
                } else {
                    document.documentElement.setAttribute("data-m3-seed", saved);
                }
            }
        } catch {
            // Ignore storage errors
        }
    }, []);

    const applySeed = (nextSeed: M3Seed) => {
        setSeed(nextSeed);
        setPaletteOpen(false);
        if (nextSeed === "lavender") {
            document.documentElement.removeAttribute("data-m3-seed");
        } else {
            document.documentElement.setAttribute("data-m3-seed", nextSeed);
        }
        try {
            localStorage.setItem("m3-seed", nextSeed);
        } catch {
            // Ignore storage errors
        }
    };

    const toggleTheme = () => {
        setTheme(resolvedTheme === "dark" ? "light" : "dark");
    };

    // Tab change handler that updates both React state and browser URL query param
    const handleTabChange = useCallback((moduleId: string) => {
        const targetModule = MODULES.find((m) => m.id === moduleId);
        const validId = targetModule ? targetModule.id : MODULES[0].id;
        setActiveTab(validId);

        if (typeof window !== "undefined") {
            const url = new URL(window.location.href);
            if (validId === MODULES[0].id) {
                url.searchParams.delete("tab");
            } else {
                url.searchParams.set("tab", validId);
            }
            window.history.pushState(null, "", url.toString());
        }
    }, []);

    // Listen for browser forward/backward navigation (popstate)
    useEffect(() => {
        const handlePopState = () => {
            const params = new URLSearchParams(window.location.search);
            const tab = params.get("tab");
            if (tab && MODULES.some((m) => m.id === tab)) {
                setActiveTab(tab);
            } else {
                setActiveTab(MODULES[0].id);
            }
        };

        window.addEventListener("popstate", handlePopState);
        return () => window.removeEventListener("popstate", handlePopState);
    }, []);

    // Also sync if searchParams change externally
    useEffect(() => {
        const tabFromUrl = searchParams.get("tab");
        if (tabFromUrl && MODULES.some((m) => m.id === tabFromUrl)) {
            setActiveTab(tabFromUrl);
        }
    }, [searchParams]);

    // Verify user authorization from admin_users table
    const verifyUser = async (supabase: ReturnType<typeof createClient>, uid: string): Promise<boolean> => {
        try {
            const { data } = await supabase
                .from("admin_users")
                .select("role")
                .eq("user_id", uid)
                .maybeSingle();
            return !!data;
        } catch {
            return false;
        }
    };

    // Check URL parameters and current session on mount
    useEffect(() => {
        const supabase = createClient();

        if (typeof window !== "undefined") {
            const params = new URLSearchParams(window.location.search);
            const err = params.get("error");
            if (err === "unauthorized") {
                setErrorMessage("Yetkisiz Erişim: Bu Google hesabı yönetici yetkisine sahip değil.");
            } else if (err === "auth_failed") {
                setErrorMessage("Giriş işlemi tamamlanamadı veya iptal edildi.");
            }
        }

        const checkSession = async () => {
            try {
                const { data: { session } } = await supabase.auth.getSession();
                if (session?.user) {
                    const isAllowed = await verifyUser(supabase, session.user.id);
                    if (isAllowed) {
                        setAuthToken(session.access_token);
                        setUserEmail(session.user.email ?? null);
                        setIsAuthenticated(true);
                    } else {
                        await supabase.auth.signOut();
                        setIsAuthenticated(false);
                        setErrorMessage("Yetkisiz Erişim: Bu Google hesabı yönetici yetkisine sahip değil.");
                    }
                }
            } catch (err) {
                console.error("Auth check failed:", err);
            } finally {
                setCheckingAuth(false);
            }
        };

        checkSession();

        const { data: { subscription } } = supabase.auth.onAuthStateChange(async (event, session) => {
            if ((event === "SIGNED_IN" || event === "TOKEN_REFRESHED") && session?.user) {
                const isAllowed = await verifyUser(supabase, session.user.id);
                if (isAllowed) {
                    setAuthToken(session.access_token);
                    setUserEmail(session.user.email ?? null);
                    setIsAuthenticated(true);
                    setErrorMessage("");
                } else {
                    await supabase.auth.signOut();
                    setIsAuthenticated(false);
                    setErrorMessage("Yetkisiz Erişim: Bu Google hesabı yönetici yetkisine sahip değil.");
                }
            } else if (event === "SIGNED_OUT") {
                setIsAuthenticated(false);
                setAuthToken(null);
                setUserEmail(null);
            }
        });

        return () => {
            subscription.unsubscribe();
        };
    }, []);

    const handleGoogleLogin = async () => {
        setIsLoading(true);
        setErrorMessage("");

        try {
            const supabase = createClient();
            const { error } = await supabase.auth.signInWithOAuth({
                provider: "google",
                options: {
                    redirectTo: `${window.location.origin}/api/auth/callback?next=/admin`,
                },
            });

            if (error) {
                setErrorMessage(error.message);
                setIsLoading(false);
            }
        } catch {
            setErrorMessage("Google ile giriş başlatılamadı.");
            setIsLoading(false);
        }
    };

    const handleLogout = async () => {
        const supabase = createClient();
        await supabase.auth.signOut();
        setAuthToken(null);
        setUserEmail(null);
        setIsAuthenticated(false);
        setVisitedTabs([MODULES[0].id]);
        handleTabChange(MODULES[0].id);
    };

    // --- Loading State ---
    if (checkingAuth) {
        return (
            <div className="min-h-screen flex items-center justify-center p-4 bg-md-surface text-md-on-surface relative overflow-hidden">
                <div className="absolute top-[-20%] right-[-10%] w-[520px] h-[520px] rounded-full bg-md-primary-container/35 blur-[110px]" />
                <div className="absolute bottom-[-20%] left-[-10%] w-[520px] h-[520px] rounded-full bg-md-tertiary-container/35 blur-[110px]" />
                <div className="flex flex-col items-center gap-4 relative z-10">
                    <div className="w-16 h-16 rounded-[22px] bg-md-primary-container text-md-on-primary-container flex items-center justify-center animate-pulse">
                        <ShieldCheck className="w-7 h-7" />
                    </div>
                    <p className="text-sm font-medium text-md-on-surface-variant animate-pulse">
                        Yönetici oturumu kontrol ediliyor...
                    </p>
                </div>
            </div>
        );
    }

    // --- Render Login Screen ---
    if (!isAuthenticated) {
        return (
            <div className="min-h-screen flex items-center justify-center p-4 bg-md-surface text-md-on-surface relative overflow-hidden">
                {/* Subtle M3 Tonal Blobs */}
                <div className="absolute top-[-20%] right-[-10%] w-[560px] h-[560px] rounded-full bg-md-primary-container/35 blur-[110px]" />
                <div className="absolute bottom-[-20%] left-[-10%] w-[560px] h-[560px] rounded-full bg-md-tertiary-container/35 blur-[110px]" />

                <div className="w-full max-w-md bg-md-surface-container p-8 sm:p-10 rounded-[32px] flex flex-col items-center gap-6 relative z-10">
                    <div className="w-18 h-18 rounded-[22px] bg-md-primary-container text-md-on-primary-container flex items-center justify-center">
                        <ShieldCheck className="w-8 h-8" />
                    </div>

                    <div className="text-center">
                        <h1 className="text-2xl sm:text-3xl font-bold text-md-on-surface tracking-tight mb-2">
                            Yönetim Paneli
                        </h1>
                        <p className="text-md-on-surface-variant text-sm leading-relaxed">
                            Panele erişmek için yetkili Google hesabınız ile oturum açın.
                        </p>
                    </div>

                    <div className="w-full space-y-3">
                        <button
                            type="button"
                            onClick={handleGoogleLogin}
                            disabled={isLoading}
                            className="w-full h-13 px-6 rounded-full bg-md-surface-container-highest hover:bg-md-secondary-container text-md-on-surface hover:text-md-on-secondary-container font-bold text-sm sm:text-base m3-shape-transition active:scale-[0.98] disabled:opacity-50 flex items-center justify-center gap-3 cursor-pointer group"
                        >
                            <FcGoogle className="text-2xl group-hover:scale-110 transition-transform shrink-0" />
                            <span>{isLoading ? "Yönlendiriliyor..." : "Google ile Giriş Yap"}</span>
                        </button>
                    </div>

                    {errorMessage && (
                        <div className="w-full py-3 px-4 bg-md-error-container text-md-on-error-container text-sm font-medium rounded-[16px] text-center">
                            {errorMessage}
                        </div>
                    )}

                    <div className="w-full pt-2 flex items-center justify-between text-xs text-md-on-surface-variant">
                        <span className="inline-flex items-center gap-1.5">
                            <Lock className="w-3.5 h-3.5" />
                            <span>Yalnızca yetkili hesaplar</span>
                        </span>
                        <Link
                            href="/"
                            className="inline-flex items-center gap-1 font-medium text-md-primary hover:underline"
                        >
                            <span>Siteye dön</span>
                            <ExternalLink className="w-3 h-3" />
                        </Link>
                    </div>
                </div>
            </div>
        );
    }

    const currentModule = MODULES.find((m) => m.id === activeTab) || MODULES[0];

    // --- Render M3 Expressive Dashboard Layout ---
    return (
        <div className="min-h-screen bg-md-surface font-sans text-md-on-surface flex flex-col md:flex-row antialiased">
            {/* Desktop Left Navigation Drawer / Rail */}
            <aside
                className={`hidden md:flex flex-col justify-between sticky top-0 h-screen transition-all duration-300 ease-in-out z-30 bg-md-surface-container-low ${
                    isSidebarCollapsed ? "w-[88px]" : "w-64"
                }`}
            >
                {/* Sidebar Header */}
                <div>
                    <div className={`p-4 flex items-center ${isSidebarCollapsed ? "justify-center flex-col gap-3" : "justify-between"} border-b border-md-outline-variant/30`}>
                        <div className="flex items-center gap-3 overflow-hidden">
                            <div className="w-11 h-11 rounded-[16px] hover:rounded-full m3-shape-transition bg-md-primary-container text-md-on-primary-container flex items-center justify-center font-bold shrink-0">
                                KK
                            </div>
                            {!isSidebarCollapsed && (
                                <div className="truncate">
                                    <h2 className="text-sm font-bold tracking-tight text-md-on-surface leading-tight">
                                        Kerem KK
                                    </h2>
                                    <div className="flex items-center gap-1.5 text-[11px] text-md-on-surface-variant mt-0.5">
                                        <span className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse shrink-0" />
                                        <span className="truncate max-w-[130px]" title={userEmail ?? undefined}>
                                            {userEmail ?? "Yönetici"}
                                        </span>
                                    </div>
                                </div>
                            )}
                        </div>

                        {/* Collapse Toggle Button */}
                        <button
                            type="button"
                            onClick={() => setIsSidebarCollapsed(!isSidebarCollapsed)}
                            className="w-8 h-8 rounded-full text-md-on-surface-variant hover:text-md-on-surface hover:bg-md-surface-container-high flex items-center justify-center transition-colors cursor-pointer shrink-0"
                            title={isSidebarCollapsed ? "Genişlet" : "Daralt"}
                        >
                            {isSidebarCollapsed ? <ChevronRight className="w-4 h-4" /> : <ChevronLeft className="w-4 h-4" />}
                        </button>
                    </div>

                    {/* Navigation Items */}
                    <nav className="p-3 space-y-1">
                        {!isSidebarCollapsed && (
                            <div className="px-3 py-2 text-[11px] font-bold uppercase tracking-wider text-md-on-surface-variant">
                                Modüller
                            </div>
                        )}
                        {MODULES.map((module) => {
                            const isActive = activeTab === module.id;
                            const Icon = module.icon;
                            const count = badgeCounts[module.id] ?? 0;
                            const isAlert = module.id === "error-logs" || module.id === "subscriptions";
                            return (
                                <button
                                    key={module.id}
                                    type="button"
                                    onClick={() => handleTabChange(module.id)}
                                    title={isSidebarCollapsed ? (count > 0 ? `${module.label} (${count})` : module.label) : undefined}
                                    className={`relative w-full flex items-center gap-3 px-3.5 py-2.5 rounded-full text-sm m3-shape-transition group cursor-pointer ${
                                        isActive
                                            ? "bg-md-secondary-container text-md-on-secondary-container font-bold"
                                            : "text-md-on-surface-variant hover:text-md-on-surface hover:bg-md-surface-container-high font-medium"
                                    } ${isSidebarCollapsed ? "justify-center px-0" : ""}`}
                                >
                                    <Icon className={`w-[18px] h-[18px] shrink-0 transition-transform ${isActive ? "scale-105" : "group-hover:scale-105"}`} />
                                    {!isSidebarCollapsed && (
                                        <>
                                            <span className="truncate flex-1 text-left">{module.label}</span>
                                            {count > 0 && (
                                                <span
                                                    className={`px-2 py-0.5 rounded-full text-[11px] font-bold leading-none shrink-0 ${
                                                        isAlert
                                                            ? "bg-md-error-container text-md-on-error-container"
                                                            : "bg-md-primary text-md-on-primary"
                                                    }`}
                                                >
                                                    {count > 99 ? "99+" : count}
                                                </span>
                                            )}
                                        </>
                                    )}
                                    {isSidebarCollapsed && count > 0 && (
                                        <span
                                            className={`absolute top-1.5 right-2.5 w-2 h-2 rounded-full ${
                                                isAlert ? "bg-md-error" : "bg-md-primary"
                                            }`}
                                        />
                                    )}
                                </button>
                            );
                        })}
                    </nav>
                </div>

                {/* Sidebar Footer */}
                <div className="p-3 border-t border-md-outline-variant/30 space-y-1.5 relative">
                    {/* Theme & Seed Controls */}
                    <div className={`flex items-center gap-1.5 ${isSidebarCollapsed ? "flex-col" : "px-1 pb-1"}`}>
                        <button
                            type="button"
                            onClick={() => setPaletteOpen((prev) => !prev)}
                            title="Material You renk paleti"
                            aria-label="Renk paleti"
                            className="w-9 h-9 rounded-full bg-md-surface-container hover:bg-md-surface-container-highest text-md-on-surface flex items-center justify-center transition-colors cursor-pointer"
                        >
                            <Palette className="w-4 h-4" />
                        </button>

                        <button
                            type="button"
                            onClick={toggleTheme}
                            title="Açık / Koyu tema"
                            aria-label="Temayı değiştir"
                            className="w-9 h-9 rounded-full bg-md-surface-container hover:bg-md-surface-container-highest text-md-on-surface flex items-center justify-center transition-colors cursor-pointer"
                        >
                            {mounted && resolvedTheme === "dark" ? (
                                <Sun className="w-4 h-4" />
                            ) : (
                                <Moon className="w-4 h-4" />
                            )}
                        </button>
                    </div>

                    {paletteOpen && (
                        <div className="absolute left-full ml-2 bottom-24 p-2.5 rounded-[20px] bg-md-surface-container-high flex items-center gap-2 shadow-lg z-50">
                            {SEEDS.map((s) => (
                                <button
                                    key={s.id}
                                    type="button"
                                    onClick={() => applySeed(s.id)}
                                    title={s.label}
                                    aria-label={s.label}
                                    className={`w-7 h-7 rounded-full cursor-pointer transition-transform hover:scale-110 ${
                                        seed === s.id
                                            ? "ring-2 ring-md-on-surface ring-offset-2 ring-offset-md-surface-container-high"
                                            : ""
                                    }`}
                                    style={{ backgroundColor: s.swatch }}
                                />
                            ))}
                        </div>
                    )}

                    <a
                        href="/"
                        target="_blank"
                        rel="noreferrer"
                        title={isSidebarCollapsed ? "Siteyi Aç" : undefined}
                        className={`w-full flex items-center gap-3 px-3.5 py-2.5 rounded-full text-sm font-medium text-md-on-surface-variant hover:text-md-on-surface hover:bg-md-surface-container-high transition-colors ${
                            isSidebarCollapsed ? "justify-center px-0" : ""
                        }`}
                    >
                        <ExternalLink className="w-4 h-4 shrink-0" />
                        {!isSidebarCollapsed && <span>Siteyi Aç</span>}
                    </a>

                    <button
                        type="button"
                        onClick={handleLogout}
                        title={isSidebarCollapsed ? "Çıkış Yap" : undefined}
                        className={`w-full flex items-center gap-3 px-3.5 py-2.5 rounded-full text-sm font-medium text-md-error hover:bg-md-error-container/50 transition-colors cursor-pointer ${
                            isSidebarCollapsed ? "justify-center px-0" : ""
                        }`}
                    >
                        <LogOut className="w-4 h-4 shrink-0" />
                        {!isSidebarCollapsed && <span>Çıkış Yap</span>}
                    </button>
                </div>
            </aside>

            {/* Mobile Header Bar */}
            <header className="md:hidden sticky top-0 z-40 h-16 px-4 flex items-center justify-between bg-md-surface/95 backdrop-blur-sm border-b border-md-outline-variant/30">
                <div className="flex items-center gap-3">
                    <button
                        type="button"
                        onClick={() => setIsMobileMenuOpen(true)}
                        className="w-10 h-10 rounded-full bg-md-surface-container text-md-on-surface flex items-center justify-center cursor-pointer"
                        aria-label="Menüyü aç"
                    >
                        <Menu className="w-5 h-5" />
                    </button>
                    <div className="flex items-center gap-2">
                        <currentModule.icon className="w-4 h-4 text-md-primary" />
                        <span className="font-bold text-sm text-md-on-surface">{currentModule.label}</span>
                    </div>
                </div>

                <div className="relative flex items-center gap-1.5">
                    <button
                        type="button"
                        onClick={() => setPaletteOpen((prev) => !prev)}
                        aria-label="Renk paleti"
                        className="w-9 h-9 rounded-full bg-md-surface-container text-md-on-surface inline-flex items-center justify-center cursor-pointer"
                    >
                        <Palette className="w-4 h-4" />
                    </button>

                    {paletteOpen && (
                        <div className="absolute right-0 top-12 p-2.5 rounded-[20px] bg-md-surface-container-high flex items-center gap-2 shadow-lg z-50">
                            {SEEDS.map((s) => (
                                <button
                                    key={s.id}
                                    type="button"
                                    onClick={() => applySeed(s.id)}
                                    title={s.label}
                                    aria-label={s.label}
                                    className={`w-7 h-7 rounded-full cursor-pointer ${
                                        seed === s.id
                                            ? "ring-2 ring-md-on-surface ring-offset-2 ring-offset-md-surface-container-high"
                                            : ""
                                    }`}
                                    style={{ backgroundColor: s.swatch }}
                                />
                            ))}
                        </div>
                    )}

                    <button
                        type="button"
                        onClick={toggleTheme}
                        aria-label="Temayı değiştir"
                        className="w-9 h-9 rounded-full bg-md-surface-container text-md-on-surface inline-flex items-center justify-center cursor-pointer"
                    >
                        {mounted && resolvedTheme === "dark" ? (
                            <Sun className="w-4 h-4" />
                        ) : (
                            <Moon className="w-4 h-4" />
                        )}
                    </button>

                    <button
                        type="button"
                        onClick={handleLogout}
                        className="w-9 h-9 rounded-full text-md-error hover:bg-md-error-container/50 inline-flex items-center justify-center cursor-pointer"
                        title="Çıkış"
                    >
                        <LogOut className="w-4 h-4" />
                    </button>
                </div>
            </header>

            {/* Mobile Drawer Overlay */}
            {isMobileMenuOpen && (
                <div className="md:hidden fixed inset-0 z-50 flex">
                    {/* Backdrop */}
                    <div
                        onClick={() => setIsMobileMenuOpen(false)}
                        className="fixed inset-0 bg-black/50 backdrop-blur-sm transition-opacity"
                    />

                    {/* Drawer Content */}
                    <div className="relative w-72 max-w-[82vw] bg-md-surface-container-low h-full p-4 rounded-r-[28px] flex flex-col justify-between z-10 shadow-2xl">
                        <div>
                            <div className="flex items-center justify-between pb-4 border-b border-md-outline-variant/30 mb-4">
                                <div className="flex items-center gap-3">
                                    <div className="w-10 h-10 rounded-[14px] bg-md-primary-container text-md-on-primary-container flex items-center justify-center font-bold">
                                        KK
                                    </div>
                                    <div>
                                        <div className="text-sm font-bold text-md-on-surface">Kerem KK</div>
                                        <div className="text-xs text-md-on-surface-variant truncate max-w-[150px]" title={userEmail ?? undefined}>
                                            {userEmail ?? "Oturum Açık"}
                                        </div>
                                    </div>
                                </div>
                                <button
                                    type="button"
                                    onClick={() => setIsMobileMenuOpen(false)}
                                    className="w-9 h-9 rounded-full text-md-on-surface-variant hover:bg-md-surface-container-high flex items-center justify-center"
                                >
                                    <X className="w-4 h-4" />
                                </button>
                            </div>

                            <nav className="space-y-1">
                                {MODULES.map((module) => {
                                    const isActive = activeTab === module.id;
                                    const Icon = module.icon;
                                    const count = badgeCounts[module.id] ?? 0;
                                    const isAlert = module.id === "error-logs" || module.id === "subscriptions";
                                    return (
                                        <button
                                            key={module.id}
                                            type="button"
                                            onClick={() => {
                                                handleTabChange(module.id);
                                                setIsMobileMenuOpen(false);
                                            }}
                                            className={`w-full flex items-center gap-3 px-4 py-2.5 rounded-full text-sm transition-colors ${
                                                isActive
                                                    ? "bg-md-secondary-container text-md-on-secondary-container font-bold"
                                                    : "text-md-on-surface-variant hover:bg-md-surface-container-high font-medium"
                                            }`}
                                        >
                                            <Icon className="w-[18px] h-[18px] shrink-0" />
                                            <span className="flex-1 text-left truncate">{module.label}</span>
                                            {count > 0 && (
                                                <span
                                                    className={`px-2 py-0.5 rounded-full text-[11px] font-bold leading-none shrink-0 ${
                                                        isAlert
                                                            ? "bg-md-error-container text-md-on-error-container"
                                                            : "bg-md-primary text-md-on-primary"
                                                    }`}
                                                >
                                                    {count > 99 ? "99+" : count}
                                                </span>
                                            )}
                                        </button>
                                    );
                                })}
                            </nav>
                        </div>

                        <div className="pt-4 border-t border-md-outline-variant/30 space-y-1">
                            <a
                                href="/"
                                target="_blank"
                                rel="noreferrer"
                                className="w-full flex items-center gap-3 px-4 py-2.5 rounded-full text-sm font-medium text-md-on-surface-variant hover:bg-md-surface-container-high"
                            >
                                <ExternalLink className="w-4 h-4 shrink-0" />
                                <span>Siteyi Aç</span>
                            </a>
                            <button
                                type="button"
                                onClick={handleLogout}
                                className="w-full flex items-center gap-3 px-4 py-2.5 rounded-full text-sm font-medium text-md-error hover:bg-md-error-container/50"
                            >
                                <LogOut className="w-4 h-4 shrink-0" />
                                <span>Çıkış Yap</span>
                            </button>
                        </div>
                    </div>
                </div>
            )}

            {/* Main Content Area */}
            <main className="flex-1 flex flex-col min-w-0 overflow-y-auto">
                {/* Desktop Top App Bar */}
                <div className="hidden md:flex justify-between items-center px-8 py-4 bg-md-surface/90 backdrop-blur-md border-b border-md-outline-variant/30 sticky top-0 z-20">
                    <div className="flex items-center gap-3">
                        <div className="w-9 h-9 rounded-[12px] bg-md-primary-container text-md-on-primary-container flex items-center justify-center">
                            <currentModule.icon className="w-[18px] h-[18px]" />
                        </div>
                        <div className="flex items-center gap-1.5 text-sm">
                            <span className="text-md-on-surface-variant">Yönetim Paneli</span>
                            <span className="text-md-outline">/</span>
                            <span className="font-bold text-md-on-surface">{currentModule.label}</span>
                        </div>
                    </div>

                    <div className="flex items-center gap-2 text-xs">
                        <button
                            type="button"
                            onClick={handleGlobalRefresh}
                            title="Aktif modülü ve sidebar rozetlerini yenile"
                            className="px-3.5 py-1.5 rounded-full bg-md-surface-container-high hover:bg-md-secondary-container text-md-on-surface hover:text-md-on-secondary-container font-bold inline-flex items-center gap-1.5 m3-shape-transition cursor-pointer"
                        >
                            <RefreshCw className="w-3.5 h-3.5" />
                            <span>Yenile</span>
                        </button>
                        <span className="px-3 py-1.5 rounded-full bg-md-secondary-container text-md-on-secondary-container font-bold inline-flex items-center gap-2">
                            <span className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse" />
                            Canlı Bağlantı
                        </span>
                    </div>
                </div>

                {/* Module Dynamic Content (Keep-Alive Cached) */}
                <div className="p-4 md:p-8 flex-1">
                    <div className="max-w-7xl mx-auto w-full">
                        {MODULES.map((module) => {
                            if (!visitedTabs.includes(module.id)) return null;
                            const ModuleComponent = module.component;
                            return (
                                <div
                                    key={module.id}
                                    className={activeTab === module.id ? "block" : "hidden"}
                                >
                                    <ModuleComponent
                                        key={`${module.id}-${moduleRefreshKeys[module.id] ?? 0}`}
                                        authToken={authToken!}
                                        onNavigate={handleTabChange}
                                    />
                                </div>
                            );
                        })}
                    </div>
                </div>
            </main>
        </div>
    );
}

// Global page loading fallback for Next.js Suspense boundary
function AdminPageLoadingFallback() {
    return (
        <div className="min-h-screen flex items-center justify-center p-4 bg-md-surface text-md-on-surface relative overflow-hidden">
            <div className="absolute top-[-20%] right-[-10%] w-[520px] h-[520px] rounded-full bg-md-primary-container/35 blur-[110px]" />
            <div className="absolute bottom-[-20%] left-[-10%] w-[520px] h-[520px] rounded-full bg-md-tertiary-container/35 blur-[110px]" />
            <div className="flex flex-col items-center gap-4 relative z-10">
                <div className="w-16 h-16 rounded-[22px] bg-md-primary-container text-md-on-primary-container flex items-center justify-center animate-pulse">
                    <ShieldCheck className="w-7 h-7" />
                </div>
                <p className="text-sm font-medium text-md-on-surface-variant animate-pulse">
                    Yönetici paneli yükleniyor...
                </p>
            </div>
        </div>
    );
}

export default function AdminPage() {
    return (
        <ConfirmProvider>
            <Suspense fallback={<AdminPageLoadingFallback />}>
                <AdminDashboardContent />
            </Suspense>
            <Toaster position="bottom-right" />
        </ConfirmProvider>
    );
}
