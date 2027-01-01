"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { ArrowUp, Code2 } from "lucide-react";
import { translations, Language } from "@/app/data/translations";

export const CONTACT_EMAIL = "contact@kuyucu.dev";

export const socialLinks = [
  {
    id: "email",
    href: `mailto:${CONTACT_EMAIL}`,
    label: "Email",
    handle: CONTACT_EMAIL,
    isMailto: true,
  },
  {
    id: "github",
    href: "https://github.com/KeremKuyucu",
    label: "GitHub",
    handle: "@KeremKuyucu",
  },
  {
    id: "linkedin",
    href: "https://www.linkedin.com/in/kerem-kuyucu/",
    label: "LinkedIn",
    handle: "in/kerem-kuyucu",
  },
  {
    id: "discord",
    href: "https://discord.com/users/483678328646270996",
    label: "Discord",
    handle: "keremkuyucu",
  },
  {
    id: "signal",
    href: "https://signal.me/#eu/ARcpLe2E-_qPXnH6-I26hgbYj_Qco2bpvsoBu7Be67wvl5fAzPxLWIMrJulQBptb",
    label: "Signal",
    handle: "signal.me",
  },
] as const;

const FooterComponent: React.FC = () => {
  const pathname = usePathname() || "/";
  const isTr = pathname === "/tr" || pathname.startsWith("/tr/");
  const lang: Language = isTr ? "tr" : "en";
  const t = translations[lang].footer;
  // Start from the year in the static HTML; reading the clock while rendering
  // breaks hydration once the year changes after a build.
  const [currentYear, setCurrentYear] = useState(process.env.BUILD_YEAR);

  useEffect(() => {
    setCurrentYear(String(new Date().getFullYear()));
  }, []);

  const scrollToTop = () => {
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  return (
    <footer className="px-4 sm:px-6 lg:px-8 pt-4 pb-24 md:pb-8">
      <div className="max-w-[1320px] mx-auto rounded-[28px] bg-md-surface-container px-6 py-5 flex flex-col sm:flex-row items-center justify-between gap-4 text-sm text-md-on-surface-variant">
        <p className="font-medium">© {currentYear} Kerem Kuyucu</p>

        <div className="flex flex-wrap items-center justify-center gap-2">
          <Link
            href={`/auth/${lang}/privacy`}
            className="inline-flex items-center h-10 px-4 rounded-full bg-md-surface-container-high hover:bg-md-surface-container-highest text-md-on-surface text-xs sm:text-sm font-medium press"
          >
            {t.privacy}
          </Link>

          <a
            href="https://github.com/KeremKuyucu/kuyucu.dev"
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center gap-2 h-10 px-4 rounded-full bg-md-surface-container-high hover:bg-md-surface-container-highest text-md-on-surface text-xs sm:text-sm font-medium press"
          >
            <Code2 className="w-4 h-4" aria-hidden="true" />
            <span>{t.sourceCode}</span>
          </a>

          <button
            type="button"
            onClick={scrollToTop}
            aria-label={t.backToTop}
            className="inline-flex items-center gap-1.5 h-10 px-4 rounded-full bg-md-secondary-container text-md-on-secondary-container hover:opacity-90 text-xs sm:text-sm font-medium press cursor-pointer"
          >
            <ArrowUp className="w-4 h-4" aria-hidden="true" />
            <span>{t.backToTop}</span>
          </button>
        </div>
      </div>
    </footer>
  );
};

export default FooterComponent;
