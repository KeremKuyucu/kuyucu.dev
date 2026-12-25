"use client";

import React, { createContext, useCallback, useContext, useEffect, useRef, useState } from "react";
import { AlertTriangle, X } from "lucide-react";

export interface ConfirmOptions {
    title?: string;
    message: string;
    confirmLabel?: string;
    cancelLabel?: string;
    destructive?: boolean;
}

type ConfirmFn = (options: string | ConfirmOptions) => Promise<boolean>;

const ConfirmContext = createContext<ConfirmFn | null>(null);

export function useConfirm(): ConfirmFn {
    const ctx = useContext(ConfirmContext);
    if (!ctx) {
        return async (options) => {
            const msg = typeof options === "string" ? options : options.message;
            return typeof window !== "undefined" ? window.confirm(msg) : false;
        };
    }
    return ctx;
}

export function ConfirmProvider({ children }: { children: React.ReactNode }) {
    const [state, setState] = useState<ConfirmOptions | null>(null);
    const resolverRef = useRef<((value: boolean) => void) | null>(null);

    const confirmAction = useCallback<ConfirmFn>((options) => {
        const normalized: ConfirmOptions =
            typeof options === "string"
                ? {
                      title: "İşlemi Onayla",
                      message: options,
                      confirmLabel: "Onayla",
                      cancelLabel: "Vazgeç",
                      destructive: true,
                  }
                : {
                      title: options.title ?? "İşlemi Onayla",
                      message: options.message,
                      confirmLabel: options.confirmLabel ?? "Onayla",
                      cancelLabel: options.cancelLabel ?? "Vazgeç",
                      destructive: options.destructive ?? true,
                  };

        return new Promise<boolean>((resolve) => {
            resolverRef.current = resolve;
            setState(normalized);
        });
    }, []);

    const closeWith = useCallback((result: boolean) => {
        const resolver = resolverRef.current;
        resolverRef.current = null;
        setState(null);
        resolver?.(result);
    }, []);

    useEffect(() => {
        if (!state) return;
        const onKeyDown = (e: KeyboardEvent) => {
            if (e.key === "Escape") closeWith(false);
            if (e.key === "Enter") closeWith(true);
        };
        window.addEventListener("keydown", onKeyDown);
        return () => window.removeEventListener("keydown", onKeyDown);
    }, [state, closeWith]);

    return (
        <ConfirmContext.Provider value={confirmAction}>
            {children}
            {state && (
                <div
                    className="fixed inset-0 z-[100] flex items-center justify-center p-4"
                    role="dialog"
                    aria-modal="true"
                >
                    <div
                        className="fixed inset-0 bg-black/50 backdrop-blur-sm"
                        onClick={() => closeWith(false)}
                    />
                    <div className="relative z-10 w-full max-w-md rounded-[28px] bg-md-surface-container-high p-6 sm:p-7 shadow-2xl animate-in fade-in zoom-in-95 duration-150">
                        <button
                            type="button"
                            onClick={() => closeWith(false)}
                            aria-label="Kapat"
                            className="absolute top-4 right-4 w-8 h-8 rounded-full text-md-on-surface-variant hover:bg-md-surface-container-highest flex items-center justify-center cursor-pointer transition-colors"
                        >
                            <X className="w-4 h-4" />
                        </button>

                        <div className="flex items-start gap-4">
                            <div
                                className={`w-11 h-11 rounded-[16px] flex items-center justify-center shrink-0 ${
                                    state.destructive
                                        ? "bg-md-error-container text-md-on-error-container"
                                        : "bg-md-primary-container text-md-on-primary-container"
                                }`}
                            >
                                <AlertTriangle className="w-5 h-5" />
                            </div>
                            <div className="min-w-0 pr-4">
                                <h3 className="text-lg font-bold text-md-on-surface">
                                    {state.title}
                                </h3>
                                <p className="mt-1.5 text-sm text-md-on-surface-variant leading-relaxed">
                                    {state.message}
                                </p>
                            </div>
                        </div>

                        <div className="mt-6 flex items-center justify-end gap-2">
                            <button
                                type="button"
                                onClick={() => closeWith(false)}
                                className="h-10 px-5 rounded-full bg-md-surface-container-highest hover:bg-md-secondary-container text-md-on-surface hover:text-md-on-secondary-container text-sm font-medium transition-colors cursor-pointer"
                            >
                                {state.cancelLabel}
                            </button>
                            <button
                                type="button"
                                onClick={() => closeWith(true)}
                                className={`h-10 px-5 rounded-full text-sm font-bold transition-opacity hover:opacity-90 cursor-pointer ${
                                    state.destructive
                                        ? "bg-md-error text-md-on-error"
                                        : "bg-md-primary text-md-on-primary"
                                }`}
                            >
                                {state.confirmLabel}
                            </button>
                        </div>
                    </div>
                </div>
            )}
        </ConfirmContext.Provider>
    );
}
