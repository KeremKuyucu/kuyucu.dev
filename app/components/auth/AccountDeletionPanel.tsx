"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import Image from "next/image";
import { AlertTriangle, LogOut, Trash2 } from "lucide-react";
import { FcGoogle } from "react-icons/fc";
import type { AccountDeletionStrings } from "@/app/data/account-deletion-content";
import { apps, type AuthApp, type AuthAppId } from "@/app/data/auth-apps";
import { getAuthHeaders } from "@/lib/auth-headers";
import { createClient } from "@/lib/supabase/client";

type Session =
  | { status: "loading" }
  | { status: "signedOut" }
  | { status: "signedIn"; email: string };

type Target = { type: "app"; app: AuthApp } | { type: "account" };

interface Notice {
  kind: "success" | "error";
  text: string;
}

const dangerButton =
  "inline-flex items-center justify-center gap-2 h-10 px-5 rounded-full bg-md-error text-md-on-error text-sm font-bold transition-opacity hover:opacity-90 disabled:opacity-50 disabled:cursor-not-allowed cursor-pointer";
const neutralButton =
  "inline-flex items-center justify-center gap-2 h-10 px-5 rounded-full bg-md-surface-container-highest hover:bg-md-secondary-container text-md-on-surface hover:text-md-on-secondary-container text-sm font-medium transition-colors disabled:opacity-50 disabled:cursor-not-allowed cursor-pointer";

export default function AccountDeletionPanel({ strings: t }: { strings: AccountDeletionStrings }) {
  const [session, setSession] = useState<Session>({ status: "loading" });
  const [records, setRecords] = useState<Partial<Record<AuthAppId, number>> | null>(null);
  const [loadFailed, setLoadFailed] = useState(false);
  const [notice, setNotice] = useState<Notice | null>(null);
  const [target, setTarget] = useState<Target | null>(null);
  const noticeRef = useRef<HTMLDivElement>(null);

  // The buttons sit far below the notice on small screens, so bring it into view.
  useEffect(() => {
    if (notice && !target) {
      noticeRef.current?.scrollIntoView({ block: "center", behavior: "instant" });
    }
  }, [notice, target]);

  const signOutLocally = useCallback(async () => {
    // "local" keeps the user signed in on their other devices.
    await createClient().auth.signOut({ scope: "local" });
    setRecords(null);
    setSession({ status: "signedOut" });
  }, []);

  /** Calls the API as the signed-in user; a rejected session ends in the signed-out view. */
  const callApi = useCallback(
    async (path: string, method: "GET" | "DELETE") => {
      const { data } = await createClient().auth.getSession();
      const response = await fetch(path, {
        method,
        headers: getAuthHeaders(data.session?.access_token),
      });
      if (response.status === 401) await signOutLocally();
      return response;
    },
    [signOutLocally]
  );

  const loadRecords = useCallback(async () => {
    setLoadFailed(false);
    try {
      const response = await callApi("/api/account", "GET");
      if (response.status === 401) return;
      if (!response.ok) throw new Error(`HTTP ${response.status}`);
      setRecords((await response.json()).records);
    } catch {
      setLoadFailed(true);
    }
  }, [callApi]);

  useEffect(() => {
    const url = new URL(window.location.href);
    if (url.searchParams.has("error")) {
      setNotice({ kind: "error", text: t.authError });
      window.history.replaceState(null, "", url.pathname);
    }

    createClient()
      .auth.getSession()
      .then(({ data }) => {
        if (!data.session) {
          setSession({ status: "signedOut" });
          return;
        }
        setSession({ status: "signedIn", email: data.session.user.email ?? "" });
        void loadRecords();
      })
      .catch(() => setSession({ status: "signedOut" }));
  }, [loadRecords, t.authError]);

  const signIn = async () => {
    setNotice(null);
    const next = encodeURIComponent(window.location.pathname);
    const { error } = await createClient().auth.signInWithOAuth({
      provider: "google",
      options: {
        redirectTo: `${window.location.origin}/api/auth/callback?next=${next}`,
        queryParams: { prompt: "select_account" },
      },
    });
    if (error) setNotice({ kind: "error", text: t.authError });
  };

  const confirmDeletion = async (current: Target) => {
    setNotice(null);
    try {
      const path = current.type === "app" ? `/api/account/apps/${current.app.id}` : "/api/account";
      const response = await callApi(path, "DELETE");

      if (response.status === 401) {
        setNotice({ kind: "error", text: t.authError });
      } else if (response.status === 403) {
        setNotice({ kind: "error", text: t.adminError });
      } else if (!response.ok) {
        throw new Error(`HTTP ${response.status}`);
      } else if (current.type === "app") {
        setNotice({ kind: "success", text: t.appDeleted.replaceAll("{app}", current.app.name) });
        await loadRecords();
      } else {
        setNotice({ kind: "success", text: t.accountDeleted });
        await signOutLocally();
      }
    } catch {
      setNotice({ kind: "error", text: t.deleteError });
    } finally {
      setTarget(null);
    }
  };

  return (
    <section className="rounded-[28px] bg-md-surface-container-high p-5 sm:p-7">
      <h2 className="text-xl font-bold mb-3 text-md-on-surface">{t.title}</h2>

      <div ref={noticeRef} role="status">
        {notice && (
          <p
            className={`mb-5 rounded-[16px] px-4 py-3 text-sm font-medium ${
              notice.kind === "success"
                ? "bg-md-primary-container text-md-on-primary-container"
                : "bg-md-error-container text-md-on-error-container"
            }`}
          >
            {notice.text}
          </p>
        )}
      </div>

      {session.status === "loading" && (
        <p className="text-sm text-md-on-surface-variant">{t.loading}</p>
      )}

      {session.status === "signedOut" && (
        <>
          <p className="mb-5">{t.signedOutText}</p>
          <button
            type="button"
            onClick={signIn}
            className="inline-flex items-center justify-center gap-3 h-12 px-6 rounded-full bg-md-surface text-md-on-surface border border-md-outline-variant hover:bg-md-surface-container-highest text-sm font-bold transition-colors cursor-pointer"
          >
            <FcGoogle className="text-xl shrink-0" aria-hidden="true" />
            <span>{t.signIn}</span>
          </button>
        </>
      )}

      {session.status === "signedIn" && (
        <div className="space-y-7">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <p className="min-w-0 text-sm text-md-on-surface-variant">
              {t.signedInAs}
              <strong className="block text-base text-md-on-surface break-all">{session.email}</strong>
            </p>
            <button type="button" onClick={signOutLocally} className={neutralButton}>
              <LogOut className="w-4 h-4" aria-hidden="true" />
              <span>{t.signOut}</span>
            </button>
          </div>

          <div>
            <h3 className="text-lg font-bold text-md-on-surface mb-1">{t.appsTitle}</h3>
            <p className="text-sm text-md-on-surface-variant mb-4">{t.appsText}</p>

            {loadFailed && (
              <p className="mb-3 text-sm text-md-error">
                {t.loadError}{" "}
                <button
                  type="button"
                  onClick={loadRecords}
                  className="font-bold underline cursor-pointer"
                >
                  {t.retry}
                </button>
              </p>
            )}

            <ul className="space-y-3">
              {apps.map((app) => {
                const count = records?.[app.id];
                return (
                  <li
                    key={app.id}
                    className="flex flex-wrap items-center gap-x-4 gap-y-3 rounded-[20px] bg-md-surface-container p-4"
                  >
                    <Image
                      src={app.icon}
                      alt=""
                      width={44}
                      height={44}
                      className="w-11 h-11 rounded-[14px] shrink-0"
                    />
                    <div className="flex-1 min-w-[120px]">
                      <p className="font-bold text-md-on-surface">{app.name}</p>
                      <p className="text-xs text-md-on-surface-variant tabular-nums">
                        {t.records.replace("{count}", count === undefined ? "–" : String(count))}
                      </p>
                    </div>
                    <button
                      type="button"
                      onClick={() => setTarget({ type: "app", app })}
                      disabled={count === 0}
                      aria-label={`${app.name}: ${t.deleteApp}`}
                      className={neutralButton}
                    >
                      <Trash2 className="w-4 h-4" aria-hidden="true" />
                      <span>{t.deleteApp}</span>
                    </button>
                  </li>
                );
              })}
            </ul>
            <p className="mt-3 text-xs text-md-on-surface-variant">{t.deviceNote}</p>
          </div>

          <div className="border-t border-md-outline-variant/40 pt-6">
            <h3 className="text-lg font-bold text-md-on-surface mb-1">{t.accountTitle}</h3>
            <p className="text-sm text-md-on-surface-variant mb-4">{t.accountText}</p>
            <button
              type="button"
              onClick={() => setTarget({ type: "account" })}
              className={dangerButton}
            >
              <Trash2 className="w-4 h-4" aria-hidden="true" />
              <span>{t.deleteAccount}</span>
            </button>
          </div>
        </div>
      )}

      {target && session.status === "signedIn" && (
        <ConfirmDeletionDialog
          strings={t}
          target={target}
          email={session.email}
          onCancel={() => setTarget(null)}
          onConfirm={() => confirmDeletion(target)}
        />
      )}
    </section>
  );
}

function ConfirmDeletionDialog({
  strings: t,
  target,
  email,
  onCancel,
  onConfirm,
}: {
  strings: AccountDeletionStrings;
  target: Target;
  email: string;
  onCancel: () => void;
  onConfirm: () => Promise<void>;
}) {
  const dialogRef = useRef<HTMLDialogElement>(null);
  const [typedEmail, setTypedEmail] = useState("");
  const [isDeleting, setIsDeleting] = useState(false);

  useEffect(() => {
    dialogRef.current?.showModal();
  }, []);

  const isAccount = target.type === "account";
  const isConfirmed = !isAccount || typedEmail.trim().toLowerCase() === email.toLowerCase();
  const fillApp = (text: string) =>
    target.type === "app" ? text.replaceAll("{app}", target.app.name) : text;

  return (
    <dialog
      ref={dialogRef}
      aria-labelledby="confirm-deletion-title"
      onCancel={(event) => {
        event.preventDefault();
        if (!isDeleting) onCancel();
      }}
      className="m-auto w-[calc(100%-2rem)] max-w-md rounded-[28px] bg-md-surface-container-high text-md-on-surface p-6 sm:p-7 shadow-2xl backdrop:bg-black/50 backdrop:backdrop-blur-sm"
    >
      <form
        onSubmit={async (event) => {
          event.preventDefault();
          if (!isConfirmed || isDeleting) return;
          setIsDeleting(true);
          await onConfirm();
        }}
      >
        <div className="flex items-start gap-4">
          <div className="w-11 h-11 rounded-[16px] flex items-center justify-center shrink-0 bg-md-error-container text-md-on-error-container">
            <AlertTriangle className="w-5 h-5" aria-hidden="true" />
          </div>
          <div className="min-w-0">
            <h3 id="confirm-deletion-title" className="text-lg font-bold">
              {fillApp(isAccount ? t.confirmAccountTitle : t.confirmAppTitle)}
            </h3>
            <p className="mt-1.5 text-sm text-md-on-surface-variant leading-relaxed">
              {fillApp(isAccount ? t.confirmAccountText : t.confirmAppText)}
            </p>
          </div>
        </div>

        {isAccount && (
          <label className="block mt-5 text-sm">
            {t.typeEmail}
            <strong className="block break-all">{email}</strong>
            <input
              type="text"
              inputMode="email"
              autoComplete="off"
              autoCapitalize="none"
              spellCheck={false}
              value={typedEmail}
              onChange={(event) => setTypedEmail(event.target.value)}
              className="mt-2 w-full h-11 px-4 rounded-[14px] bg-md-surface border border-md-outline-variant text-base focus:outline-none focus:ring-2 focus:ring-md-error/50"
            />
          </label>
        )}

        <div className="mt-6 flex flex-wrap items-center justify-end gap-2">
          <button type="button" onClick={onCancel} disabled={isDeleting} className={neutralButton}>
            {t.cancel}
          </button>
          <button type="submit" disabled={!isConfirmed || isDeleting} className={dangerButton}>
            {isDeleting ? t.deleting : isAccount ? t.deleteAccount : t.deleteApp}
          </button>
        </div>
      </form>
    </dialog>
  );
}
