"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import KKMark from "@/app/components/layout/KKMark";
import { useTheme } from "next-themes";
import {
  FolderKanban,
  Home,
  Mail,
  Moon,
  Palette,
  Sun,
  User,
} from "lucide-react";
import { translations, Language } from "@/app/data/translations";
import { DEFAULT_SEED, SEEDS, readStoredSeed, storeSeed, type M3Seed } from "@/lib/theme-seed";

interface NavbarProps {
  showLangSwitcher?: boolean;
}

const Navbar: React.FC<NavbarProps> = ({ showLangSwitcher = true }) => {
  const pathname = usePathname() || "/";
  const isTr = pathname === "/tr" || pathname.startsWith("/tr/");
  const lang: Language = isTr ? "tr" : "en";
  const t = translations[lang].nav;

  const { resolvedTheme, setTheme } = useTheme();
  const [mounted, setMounted] = useState(false);
  const [activeSection, setActiveSection] = useState<string>("top");
  const [seed, setSeed] = useState<M3Seed>(DEFAULT_SEED);
  const [paletteOpen, setPaletteOpen] = useState(false);

  const homePath = isTr ? "/tr" : "/";
  const isHomePage = pathname === "/" || pathname === "/tr";
  const isProjectDetail = pathname.includes("/projects/");

  useEffect(() => {
    setMounted(true);
    setSeed(readStoredSeed());
  }, []);

  useEffect(() => {
    if (!isHomePage) return;

    const sectionIds = ["top", "projects", "about", "contact"];
    const handleScroll = () => {
      const scrollY = window.scrollY + 220;
      let current = "top";
      for (const id of sectionIds) {
        const el = document.getElementById(id);
        if (el && el.offsetTop <= scrollY) {
          current = id;
        }
      }
      setActiveSection(current);
    };

    handleScroll();
    window.addEventListener("scroll", handleScroll, { passive: true });
    return () => window.removeEventListener("scroll", handleScroll);
  }, [isHomePage]);

  const applySeed = (nextSeed: M3Seed) => {
    setSeed(nextSeed);
    setPaletteOpen(false);
    storeSeed(nextSeed);
  };

  const toggleTheme = () => {
    setTheme(resolvedTheme === "dark" ? "light" : "dark");
  };

  const getLanguageHref = (targetLang: "en" | "tr") => {
    if (targetLang === "tr") {
      if (pathname.startsWith("/tr")) return pathname;
      return pathname === "/" ? "/tr" : `/tr${pathname}`;
    }
    if (!pathname.startsWith("/tr")) return pathname;
    const stripped = pathname.replace(/^\/tr(\/|$)/, "/");
    return stripped || "/";
  };

  const toggleLangHref = getLanguageHref(isTr ? "en" : "tr");

  const destinations = [
    {
      id: "top",
      href: isHomePage ? "#top" : homePath,
      label: t.home,
      icon: Home,
    },
    {
      id: "projects",
      href: isHomePage ? "#projects" : `${homePath}#projects`,
      label: t.projects,
      icon: FolderKanban,
    },
    {
      id: "about",
      href: isHomePage ? "#about" : `${homePath}#about`,
      label: t.about,
      icon: User,
    },
    {
      id: "contact",
      href: isHomePage ? "#contact" : `${homePath}#contact`,
      label: t.contact,
      icon: Mail,
    },
  ];

  const isDestActive = (id: string) => {
    if (isProjectDetail) return id === "projects";
    if (isHomePage) return activeSection === id;
    return false;
  };

  return (
    <>
      {/* Desktop: M3 Navigation Rail (m3.material.io left rail) */}
      <aside
        aria-label={isTr ? "Ana gezinme" : "Primary navigation"}
        className="hidden md:flex fixed inset-y-0 left-0 z-40 w-[88px] flex-col items-center justify-between py-5 bg-md-surface-container-low"
      >
        {/* Top Brand / Expressive FAB */}
        <Link
          href={homePath}
          aria-label="Kerem Kuyucu"
          className="w-14 h-14 rounded-[18px] hover:rounded-pill m3-shape-transition press bg-md-primary-container text-md-on-primary-container flex items-center justify-center"
        >
          <KKMark className="w-9 h-auto" />
        </Link>

        {/* Center Navigation Destinations */}
        <nav className="flex flex-col items-center gap-3 w-full px-2">
          {destinations.map(({ id, href, label, icon: Icon }) => {
            const active = isDestActive(id);
            return (
              <Link
                key={id}
                href={href}
                aria-current={active ? "page" : undefined}
                className="group flex flex-col items-center gap-1 w-full py-0.5 focus:outline-none"
              >
                <span
                  className={`w-14 h-8 rounded-full flex items-center justify-center m3-shape-transition ${
                    active
                      ? "bg-md-secondary-container text-md-on-secondary-container"
                      : "text-md-on-surface-variant group-hover:bg-md-surface-container-high group-hover:text-md-on-surface"
                  }`}
                >
                  <Icon className="w-[18px] h-[18px]" aria-hidden="true" />
                </span>
                <span
                  className={`text-[11px] leading-tight text-center transition-colors ${
                    active
                      ? "font-bold text-md-on-surface"
                      : "font-medium text-md-on-surface-variant group-hover:text-md-on-surface"
                  }`}
                >
                  {label}
                </span>
              </Link>
            );
          })}
        </nav>

        {/* Bottom Controls: Language, Dynamic Color Seed, Dark/Light */}
        <div className="relative flex flex-col items-center gap-2">
          {showLangSwitcher && (
            <Link
              href={toggleLangHref}
              title={isTr ? "Switch to English" : "Türkçeye geç"}
              className="w-10 h-10 rounded-full bg-md-surface-container hover:bg-md-surface-container-highest text-md-on-surface text-xs font-bold flex items-center justify-center press"
            >
              {isTr ? "EN" : "TR"}
            </Link>
          )}

          <button
            type="button"
            onClick={() => setPaletteOpen((prev) => !prev)}
            aria-label={isTr ? "Renk paleti" : "Color palette"}
            aria-expanded={paletteOpen}
            title={isTr ? "Material You renk paleti" : "Material You color seed"}
            className="w-10 h-10 rounded-full bg-md-surface-container hover:bg-md-surface-container-highest text-md-on-surface flex items-center justify-center press cursor-pointer"
          >
            <Palette className="w-[18px] h-[18px]" aria-hidden="true" />
          </button>

          <div
            data-open={paletteOpen || undefined}
            className="reveal palette-popover origin-left absolute left-[76px] bottom-12 p-2.5 rounded-[20px] bg-md-surface-container-high flex items-center gap-2 shadow-lg"
          >
            {SEEDS.map((s) => (
              <button
                key={s.id}
                type="button"
                onClick={() => applySeed(s.id)}
                title={s.label}
                aria-label={s.label}
                className={`w-7 h-7 rounded-full cursor-pointer press hover:scale-110 ${
                  seed === s.id
                    ? "ring-2 ring-md-on-surface ring-offset-2 ring-offset-md-surface-container-high"
                    : ""
                }`}
                style={{ backgroundColor: s.swatch }}
              />
            ))}
          </div>

          <button
            type="button"
            onClick={toggleTheme}
            aria-label={isTr ? "Temayı değiştir" : "Toggle theme"}
            title={isTr ? "Açık / Koyu tema" : "Light / Dark theme"}
            className="w-10 h-10 rounded-full bg-md-surface-container hover:bg-md-surface-container-highest text-md-on-surface flex items-center justify-center press cursor-pointer"
          >
            {mounted && resolvedTheme === "dark" ? (
              <Sun className="w-[18px] h-[18px]" aria-hidden="true" />
            ) : (
              <Moon className="w-[18px] h-[18px]" aria-hidden="true" />
            )}
          </button>
        </div>
      </aside>

      {/* Mobile: Compact Top App Bar */}
      <header className="md:hidden sticky top-0 z-40 h-16 px-4 bg-md-surface/95 backdrop-blur-sm flex items-center justify-between">
        <Link
          href={homePath}
          className="inline-flex items-center gap-2.5 text-base font-bold text-md-on-surface"
        >
          <span className="w-9 h-9 rounded-xl bg-md-primary-container text-md-on-primary-container flex items-center justify-center">
            <KKMark className="w-6 h-auto" />
          </span>
          <span>Kerem Kuyucu</span>
        </Link>

        <div className="relative flex items-center gap-1.5">
          {showLangSwitcher && (
            <Link
              href={toggleLangHref}
              className="h-9 px-3 rounded-full bg-md-surface-container text-md-on-surface text-xs font-bold inline-flex items-center justify-center press"
            >
              {isTr ? "EN" : "TR"}
            </Link>
          )}

          <button
            type="button"
            onClick={() => setPaletteOpen((prev) => !prev)}
            aria-label={isTr ? "Renk paleti" : "Color palette"}
            className="w-9 h-9 rounded-full bg-md-surface-container text-md-on-surface inline-flex items-center justify-center press cursor-pointer"
          >
            <Palette className="w-4 h-4" aria-hidden="true" />
          </button>

          <div
            data-open={paletteOpen || undefined}
            className="reveal palette-popover origin-[calc(100%-60px)_0] absolute right-0 top-12 p-2.5 rounded-[20px] bg-md-surface-container-high flex items-center gap-2 shadow-lg"
          >
            {SEEDS.map((s) => (
              <button
                key={s.id}
                type="button"
                onClick={() => applySeed(s.id)}
                title={s.label}
                aria-label={s.label}
                className={`w-7 h-7 rounded-full cursor-pointer press ${
                  seed === s.id
                    ? "ring-2 ring-md-on-surface ring-offset-2 ring-offset-md-surface-container-high"
                    : ""
                }`}
                style={{ backgroundColor: s.swatch }}
              />
            ))}
          </div>

          <button
            type="button"
            onClick={toggleTheme}
            aria-label={isTr ? "Temayı değiştir" : "Toggle theme"}
            className="w-9 h-9 rounded-full bg-md-surface-container text-md-on-surface inline-flex items-center justify-center press cursor-pointer"
          >
            {mounted && resolvedTheme === "dark" ? (
              <Sun className="w-4 h-4" aria-hidden="true" />
            ) : (
              <Moon className="w-4 h-4" aria-hidden="true" />
            )}
          </button>
        </div>
      </header>

      {/* Mobile: M3 Bottom Navigation Bar */}
      <nav
        aria-label={isTr ? "Mobil gezinme" : "Mobile navigation"}
        className="md:hidden fixed bottom-0 inset-x-0 z-40 h-[76px] px-2 bg-md-surface-container flex items-center justify-around"
      >
        {destinations.map(({ id, href, label, icon: Icon }) => {
          const active = isDestActive(id);
          return (
            <Link
              key={id}
              href={href}
              aria-current={active ? "page" : undefined}
              className="flex flex-col items-center justify-center gap-1 flex-1 py-1"
            >
              <span
                className={`w-14 h-8 rounded-full flex items-center justify-center m3-shape-transition ${
                  active
                    ? "bg-md-secondary-container text-md-on-secondary-container"
                    : "text-md-on-surface-variant"
                }`}
              >
                <Icon className="w-[18px] h-[18px]" aria-hidden="true" />
              </span>
              <span
                className={`text-[11px] leading-tight ${
                  active
                    ? "font-bold text-md-on-surface"
                    : "font-medium text-md-on-surface-variant"
                }`}
              >
                {label}
              </span>
            </Link>
          );
        })}
      </nav>
    </>
  );
};

export default Navbar;
