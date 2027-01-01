"use client";

import React, { useMemo, useState } from "react";
import Link from "next/link";
import {
  ArrowDown,
  ArrowUpRight,
  GitCommitHorizontal,
  Globe,
  Mail,
  Monitor,
  Smartphone,
} from "lucide-react";
import { translations, Language } from "@/app/data/translations";
import { useGithubRepos } from "@/lib/use-github-repos";
import CircuitTraces from "@/app/components/home/CircuitTraces";
import KKMark from "@/app/components/layout/KKMark";

interface HeroSectionProps {
  lang?: Language;
}

type FocusTrack = "mobile" | "desktop" | "web";

interface FocusDetail {
  id: FocusTrack;
  icon: typeof Smartphone;
  label: string;
  headline: string;
  detail: string;
  stack: string[];
  slug: string;
  projectLabel: string;
}

const HeroSection: React.FC<HeroSectionProps> = ({ lang = "en" }) => {
  const [activeTrack, setActiveTrack] = useState<FocusTrack>("mobile");
  const repos = useGithubRepos(lang);
  const t = translations[lang].hero;
  const isTr = lang === "tr";

  const tracks: FocusDetail[] = isTr
    ? [
        {
          id: "mobile",
          icon: Smartphone,
          label: "Mobil",
          headline: "Flutter & Dart Uygulamaları",
          detail:
            "GeoGame ve Okey Defteri gibi çevrimdışı destekli, çok platformlu mobil uygulamalar.",
          stack: ["Flutter", "Dart", "Supabase"],
          slug: "geogame",
          projectLabel: "GeoGame",
        },
        {
          id: "desktop",
          icon: Monitor,
          label: "Masaüstü",
          headline: "C++20 & Win32 Araçları",
          detail:
            "Düşük seviyeli Windows hook mimarisi, tek binary sistem araçları ve ekran üstü OSD göstergeleri.",
          stack: ["C++20", "Win32 API", "Windows"],
          slug: "copilot-button",
          projectLabel: "Copilot Button",
        },
        {
          id: "web",
          icon: Globe,
          label: "Web",
          headline: "Next.js & Supabase Sistemleri",
          detail:
            "Rol tabanlı yetkilendirme, telemetri, kısa link ve durumsuz dosya paylaşım arayüzleri.",
          stack: ["Next.js", "TypeScript", "PostgreSQL"],
          slug: "eglyillik",
          projectLabel: "EGL Yıllık",
        },
      ]
    : [
        {
          id: "mobile",
          icon: Smartphone,
          label: "Mobile",
          headline: "Flutter & Dart Apps",
          detail:
            "Offline-capable, cross-platform mobile software including GeoGame and Okey Defteri.",
          stack: ["Flutter", "Dart", "Supabase"],
          slug: "geogame",
          projectLabel: "GeoGame",
        },
        {
          id: "desktop",
          icon: Monitor,
          label: "Desktop",
          headline: "C++20 & Win32 Utilities",
          detail:
            "Single-binary Windows background tools with low-level hooks and native OSD overlays.",
          stack: ["C++20", "Win32 API", "Windows"],
          slug: "copilot-button",
          projectLabel: "Copilot Button",
        },
        {
          id: "web",
          icon: Globe,
          label: "Web",
          headline: "Next.js & Supabase Apps",
          detail:
            "Role-based web applications, telemetry panels, short links, and stateless sharing tools.",
          stack: ["Next.js", "TypeScript", "PostgreSQL"],
          slug: "eglyillik",
          projectLabel: "EGL Yıllık",
        },
      ];

  const currentTrack =
    tracks.find((item) => item.id === activeTrack) || tracks[0];

  const latestRepo = useMemo(() => {
    const [latest] = Object.entries(repos)
      .filter(([, info]) => info.pushedAt)
      .sort(([, a], [, b]) => b.pushedAt!.localeCompare(a.pushedAt!));
    return latest
      ? { repo: latest[0].split("/")[1], lastCommit: latest[1].lastCommit }
      : null;
  }, [repos]);

  const projectHref = isTr
    ? `/tr/projects/${currentTrack.slug}`
    : `/projects/${currentTrack.slug}`;

  const activeIndex = tracks.indexOf(currentTrack);

  return (
    <section id="top" className="px-4 sm:px-6 lg:px-8 pt-4 sm:pt-6 pb-4">
      {/* The hero is a circuit board: name in silkscreen, one chip, three outputs */}
      <div className="on-board relative max-w-[1320px] mx-auto rounded-[32px] bg-md-board text-md-board-on p-6 sm:p-10 lg:p-14 grid grid-cols-1 lg:grid-cols-2 gap-12 lg:gap-14">
        <MountingHole className="top-4 left-4" />
        <MountingHole className="top-4 right-4" />
        <MountingHole className="bottom-4 left-4" />
        <MountingHole className="bottom-4 right-4" />

        <div className="flex flex-col justify-center">
          <h1 className="text-[clamp(3.5rem,8.2vw,7rem)] font-extrabold tracking-[-0.055em] leading-[0.9]">
            {t.name.split(" ").map((word) => (
              <span key={word} className="block">
                {word}{" "}
              </span>
            ))}
          </h1>

          <p className="mt-9 text-lg sm:text-xl font-semibold text-md-board-live text-balance">
            {t.role}
          </p>

          <p className="mt-3 text-base sm:text-lg text-md-board-muted leading-relaxed max-w-xl">
            {t.summary}
          </p>

          <div className="mt-8 flex flex-wrap items-center gap-3">
            <a
              href="#projects"
              className="inline-flex items-center gap-2 h-12 px-6 rounded-full hover:rounded-[14px] m3-shape-transition press bg-md-board-live text-md-board-live-on text-sm font-bold"
            >
              <span>{t.primaryCta}</span>
              <ArrowDown className="w-4 h-4" aria-hidden="true" />
            </a>
            <a
              href="#contact"
              className="inline-flex items-center gap-2 h-12 px-6 rounded-full hover:rounded-[14px] m3-shape-transition press bg-md-board-raised text-md-board-on text-sm font-semibold"
            >
              <Mail className="w-4 h-4" aria-hidden="true" />
              <span>{t.contactCta}</span>
            </a>
          </div>
        </div>

        <div className="flex flex-col justify-center gap-6 min-w-0">
          <div className="flex items-center">
            <div
              aria-hidden="true"
              className="relative z-10 shrink-0 w-[84px] h-[108px] sm:w-[116px] sm:h-[124px] rounded-[14px] bg-md-board-on text-md-board flex items-center justify-center"
            >
              <span className="absolute top-2.5 left-2.5 w-2 h-2 rounded-full bg-md-board" />
              <KKMark className="w-14 sm:w-20 h-auto" />
            </div>

            <CircuitTraces active={activeIndex} />

            <div
              role="group"
              aria-label={isTr ? "Çalışma alanları" : "Focus areas"}
              className="shrink-0"
            >
              {tracks.map((track) => {
                const Icon = track.icon;
                const selected = track.id === activeTrack;
                return (
                  <div key={track.id} className="h-20 flex items-center">
                    <button
                      type="button"
                      aria-pressed={selected}
                      onClick={() => setActiveTrack(track.id)}
                      className={`inline-flex items-center gap-2 h-14 w-[124px] sm:w-[148px] px-4 sm:px-5 text-sm sm:text-base font-semibold m3-shape-transition press cursor-pointer ${
                        selected
                          ? "rounded-full bg-md-board-live text-md-board-live-on"
                          : "rounded-[14px] bg-md-board-raised text-md-board-on hover:rounded-full"
                      }`}
                    >
                      <Icon className="w-[18px] h-[18px] shrink-0" aria-hidden="true" />
                      <span>{track.label}</span>
                    </button>
                  </div>
                );
              })}
            </div>
          </div>

          <div className="rounded-[24px] bg-md-board-raised p-5 sm:p-6">
            <div aria-live="polite" className="sm:min-h-[104px]">
              <h2 className="text-xl font-bold leading-snug">{currentTrack.headline}</h2>
              <p className="mt-1.5 text-sm sm:text-base text-md-board-muted leading-relaxed">
                {currentTrack.detail}
              </p>
            </div>
            <div className="mt-4 flex flex-wrap items-center justify-between gap-3">
              <p className="text-sm font-medium text-md-board-muted">
                {currentTrack.stack.join(", ")}
              </p>
              <Link
                href={projectHref}
                className="inline-flex items-center gap-1.5 h-10 px-4 rounded-full bg-md-board-on text-md-board text-sm font-bold press"
              >
                <span>{currentTrack.projectLabel}</span>
                <ArrowUpRight className="w-4 h-4" aria-hidden="true" />
              </Link>
            </div>
          </div>

          <a
            href="https://github.com/KeremKuyucu"
            target="_blank"
            rel="noopener noreferrer"
            className="self-start inline-flex items-center gap-2 text-sm font-medium text-md-board-muted hover:text-md-board-on transition-colors"
          >
            <GitCommitHorizontal className="w-4 h-4 shrink-0" aria-hidden="true" />
            <span>
              {latestRepo
                ? isTr
                  ? `GitHub'da son güncelleme: ${latestRepo.repo}, ${latestRepo.lastCommit}`
                  : `Last pushed on GitHub: ${latestRepo.repo}, ${latestRepo.lastCommit}`
                : "github.com/KeremKuyucu"}
            </span>
          </a>
        </div>
      </div>
    </section>
  );
};

const MountingHole = ({ className }: { className: string }) => (
  <span
    aria-hidden="true"
    className={`hidden sm:block absolute w-5 h-5 rounded-full border-[5px] border-md-board-live bg-md-surface ${className}`}
  />
);

export default HeroSection;
