"use client";

import { useState } from "react";
import { ArrowRight, ExternalLink, Globe, Rocket, Smartphone, Monitor } from "lucide-react";

export interface AuthApp {
  name: string;
  description: string;
  icon: string;
  packageId: string;
  webUrl: string;
  windowsProtocol?: string;
}

export const apps: AuthApp[] = [
  {
    name: "GeoGame",
    description:
      "An educational geography app where you test your knowledge of capitals, flags, distances, and continents.",
    icon: "🌍",
    packageId: "com.keremkuyucu.geogame",
    webUrl: "https://geogame.kuyucu.dev/",
    windowsProtocol: "com.keremkuyucu.geogame://",
  },
  {
    name: "Okey Defteri",
    description:
      "A score tracking app for the classic Turkish tile game Okey — keep tallies, track rounds, and settle scores.",
    icon: "🎲",
    packageId: "com.keremkuyucu.okey_defteri",
    webUrl: "https://okey.kuyucu.dev/",
  },
];

export default function AuthAppCards() {
  const [launchingApp, setLaunchingApp] = useState<string | null>(null);

  const handleLaunch = (app: AuthApp) => {
    if (typeof window === "undefined") return;

    setLaunchingApp(app.name);
    setTimeout(() => setLaunchingApp(null), 2000);

    const isAndroid = /android/i.test(navigator.userAgent);
    const isWindows = /windows/i.test(navigator.userAgent);

    if (isAndroid) {
      // Android Intent scheme to launch installed app, falling back to webUrl
      const intentUrl = `intent:#Intent;action=android.intent.action.MAIN;category=android.intent.category.LAUNCHER;package=${app.packageId};S.browser_fallback_url=${encodeURIComponent(
        app.webUrl
      )};end`;

      const startTime = Date.now();
      window.location.href = intentUrl;

      // Fallback for Android browsers that don't automatically redirect on intent failure
      setTimeout(() => {
        if (!document.hidden && Date.now() - startTime < 3000) {
          window.location.href = app.webUrl;
        }
      }, 1500);
    } else if (isWindows && app.windowsProtocol) {
      // Windows custom URI scheme registered in Windows registry (Software\Classes\com.keremkuyucu.geogame)
      window.location.href = app.windowsProtocol;
    } else {
      // Desktop / iOS: Open web version in a new tab
      window.open(app.webUrl, "_blank", "noopener,noreferrer");
    }
  };

  return (
    <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
      {apps.map((app) => {
        const isLaunching = launchingApp === app.name;
        const displayHost = app.webUrl.replace(/^https?:\/\//, "").replace(/\/$/, "");

        return (
          <div
            key={app.name}
            role="button"
            tabIndex={0}
            onClick={() => handleLaunch(app)}
            onKeyDown={(e) => {
              if (e.key === "Enter" || e.key === " ") {
                e.preventDefault();
                handleLaunch(app);
              }
            }}
            className="group relative bg-md-surface-container hover:bg-md-surface-container-highest rounded-[28px] p-6 sm:p-7 m3-shape-transition flex flex-col justify-between cursor-pointer focus:outline-none focus:ring-2 focus:ring-md-primary/40"
          >
            <div>
              {/* Header */}
              <div className="flex items-center justify-between mb-4">
                <div className="flex items-center gap-3.5">
                  <div className="w-12 h-12 rounded-[16px] group-hover:rounded-full m3-shape-transition bg-md-primary-container text-md-on-primary-container flex items-center justify-center text-2xl shrink-0">
                    {app.icon}
                  </div>
                  <div>
                    <h3 className="text-lg font-bold text-md-on-surface group-hover:text-md-primary transition-colors">
                      {app.name}
                    </h3>
                    <p className="text-xs text-md-on-surface-variant">
                      {app.windowsProtocol ? "Android, Windows & Web" : "Mobile & Web"}
                    </p>
                  </div>
                </div>

                <div className="w-9 h-9 rounded-full bg-md-surface-container-high group-hover:bg-md-primary text-md-on-surface-variant group-hover:text-md-on-primary flex items-center justify-center m3-shape-transition shrink-0">
                  <ArrowRight className="w-4 h-4 group-hover:translate-x-0.5 transition-transform duration-200" aria-hidden="true" />
                </div>
              </div>

              {/* Description */}
              <p className="text-md-on-surface-variant text-sm leading-relaxed mb-5">
                {app.description}
              </p>

              {/* Badges / Package and Web identifiers */}
              <div className="flex flex-wrap gap-2 mb-6">
                <span
                  title={`Android Package: ${app.packageId}`}
                  className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-md-surface-container-high text-md-on-surface text-xs font-mono"
                >
                  <Smartphone className="w-3.5 h-3.5 text-md-primary shrink-0" aria-hidden="true" />
                  <span className="truncate max-w-[175px]">{app.packageId}</span>
                </span>

                {app.windowsProtocol && (
                  <span
                    title={`Windows Protocol: ${app.windowsProtocol}`}
                    className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-md-surface-container-high text-md-on-surface text-xs font-mono"
                  >
                    <Monitor className="w-3.5 h-3.5 text-md-primary shrink-0" aria-hidden="true" />
                    <span>Windows</span>
                  </span>
                )}

                <span
                  title={`Web URL: ${app.webUrl}`}
                  className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-md-secondary-container text-md-on-secondary-container text-xs font-mono"
                >
                  <Globe className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
                  <span>{displayHost}</span>
                </span>
              </div>
            </div>

            {/* Actions */}
            <div className="pt-4 border-t border-md-outline-variant/40 flex flex-wrap items-center gap-2">
              <button
                type="button"
                className="flex-1 min-w-[130px] inline-flex items-center justify-center gap-2 h-10 px-4 rounded-full bg-md-primary hover:opacity-90 text-md-on-primary text-sm font-bold m3-shape-transition active:scale-[0.98] cursor-pointer"
                onClick={(e) => {
                  e.stopPropagation();
                  handleLaunch(app);
                }}
              >
                <Rocket className={`w-3.5 h-3.5 ${isLaunching ? "animate-bounce" : ""}`} aria-hidden="true" />
                <span>{isLaunching ? "Opening..." : "Launch App"}</span>
              </button>

              {app.windowsProtocol && (
                <a
                  href={app.windowsProtocol}
                  title="Open Windows App"
                  className="inline-flex items-center justify-center gap-1.5 h-10 px-3.5 rounded-full bg-md-surface-container-high hover:bg-md-secondary-container text-md-on-surface hover:text-md-on-secondary-container text-xs font-bold m3-shape-transition"
                  onClick={(e) => e.stopPropagation()}
                >
                  <Monitor className="w-3.5 h-3.5" aria-hidden="true" />
                  <span>Windows</span>
                </a>
              )}

              <a
                href={app.webUrl}
                target="_blank"
                rel="noopener noreferrer"
                title="Open directly in browser"
                className="inline-flex items-center justify-center gap-1.5 h-10 px-3.5 rounded-full bg-md-surface-container-high hover:bg-md-secondary-container text-md-on-surface hover:text-md-on-secondary-container text-xs font-bold m3-shape-transition"
                onClick={(e) => e.stopPropagation()}
              >
                <ExternalLink className="w-3.5 h-3.5" aria-hidden="true" />
                <span>Web</span>
              </a>
            </div>
          </div>
        );
      })}
    </div>
  );
}
