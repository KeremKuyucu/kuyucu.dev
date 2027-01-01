"use client";

import React, { useLayoutEffect, useMemo, useRef, useState } from "react";
import Image from "next/image";
import Link from "next/link";
import {
  ArrowRight,
  Check,
  ExternalLink,
  GitFork,
  Lock,
  Star,
} from "lucide-react";
import { SiGoogleplay } from "react-icons/si";
import { getCategoryInfo, getProjectsByCategory } from "@/app/data/projects";
import { Project, ProjectPlatform } from "@/app/types";
import { translations, Language } from "@/app/data/translations";
import { useGithubRepos, type GithubRepoMeta } from "@/lib/use-github-repos";

interface ProjectsSectionProps {
  lang?: Language;
}

type PlatformFilter = "all" | ProjectPlatform;

const fallbackImage = "/imgs/errorimage.webp";

const extractRepoName = (githubLink: string): string | null => {
  const match = githubLink.match(/github\.com\/([^/]+\/[^/]+)/);
  return match ? match[1] : null;
};

interface ExpressiveProjectCardProps {
  project: Project;
  categorySlug: string;
  ghData?: GithubRepoMeta;
  lang: Language;
  layout: "large" | "medium" | "wide";
}

const ExpressiveProjectCard: React.FC<ExpressiveProjectCardProps> = ({
  project,
  categorySlug,
  ghData,
  lang,
  layout,
}) => {
  const [imageError, setImageError] = useState(false);
  const t = translations[lang].projects;
  const detailHref =
    lang === "tr" ? `/tr/projects/${categorySlug}` : `/projects/${categorySlug}`;
  const isPrivate = project.isPrivate || ghData?.isPrivate;

  const isWide = layout === "wide";
  const imageSizes =
    layout === "medium"
      ? "(min-width: 1320px) 400px, (min-width: 768px) 30vw, 90vw"
      : "(min-width: 1320px) 610px, (min-width: 768px) 45vw, 90vw";
  const stageAspect =
    layout === "large"
      ? "aspect-[16/10]"
      : layout === "wide"
      ? "aspect-[16/10] lg:aspect-auto lg:h-full"
      : "aspect-[16/11]";

  const secondaryAction = project.viewLink
    ? { href: project.viewLink, label: t.live }
    : project.githubLink && !isPrivate
    ? { href: project.githubLink, label: t.github }
    : null;

  const extraGithub =
    project.viewLink && project.githubLink && !isPrivate
      ? project.githubLink
      : null;

  return (
    <article
      className={`group h-full rounded-[28px] bg-md-surface-container hover:bg-md-surface-container-highest transition-colors duration-200 overflow-hidden flex ${
        isWide ? "flex-col lg:grid lg:grid-cols-12" : "flex-col"
      }`}
    >
      {/* High-contrast full-bleed pastel showcase top (exact m3.material.io anatomy) */}
      <Link
        href={detailHref}
        className={`relative block bg-md-showcase rounded-[24px] overflow-hidden p-4 sm:p-5 ${
          isWide ? "lg:col-span-6" : ""
        }`}
      >
        {(project.isNew || project.isDeveloping) && (
          <div className="absolute top-3.5 left-3.5 z-10 flex gap-1.5">
            {project.isNew && (
              <span className="px-3 py-1 rounded-full text-[11px] font-bold bg-md-showcase-pill-active text-md-showcase-pill-active-on">
                {t.badges.new}
              </span>
            )}
            {project.isDeveloping && (
              <span className="px-3 py-1 rounded-full text-[11px] font-bold bg-md-showcase-pill text-md-showcase-pill-on">
                {t.badges.developing}
              </span>
            )}
          </div>
        )}

        <span className="absolute top-3.5 right-3.5 z-10 px-3 py-1 rounded-full text-[11px] font-bold bg-md-showcase-pill text-md-showcase-pill-on">
          {t.filters[project.platform]}
        </span>

        <div
          className={`relative w-full ${stageAspect} rounded-[16px] overflow-hidden bg-md-showcase-card shadow-sm`}
        >
          <Image
            src={imageError ? fallbackImage : project.imageUrl}
            alt={project.altText}
            fill
            sizes={imageSizes}
            className="object-cover object-top transition-transform duration-300 ease-out group-hover:scale-[1.02]"
            onError={() => setImageError(true)}
          />
        </div>
      </Link>

      {/* Borderless dark/tonal card body */}
      <div
        className={`p-6 flex-1 flex flex-col ${
          isWide ? "lg:col-span-6 lg:p-8 justify-center" : ""
        }`}
      >
        <Link href={detailHref} className="inline-block">
          <h3 className="text-xl font-bold text-md-on-surface group-hover:text-md-primary transition-colors leading-snug">
            {project.title}
          </h3>
        </Link>

        {project.description && (
          <p className="mt-2 text-sm text-md-on-surface-variant leading-relaxed">
            {project.description}
          </p>
        )}

        {isWide && project.features.length > 0 && (
          <ul className="mt-4 flex flex-wrap gap-2">
            {project.features.slice(0, 3).map((feat) => (
              <li
                key={feat}
                className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-md-surface-container-high text-xs font-medium text-md-on-surface"
              >
                <Check className="w-3.5 h-3.5 text-md-primary" aria-hidden="true" />
                <span>{feat}</span>
              </li>
            ))}
          </ul>
        )}

        {project.techStack && project.techStack.length > 0 && (
          <div className="mt-4 flex flex-wrap gap-1.5">
            {project.techStack.map((tech) => (
              <span
                key={tech}
                className="px-2.5 py-1 rounded-full text-xs font-medium bg-md-surface-container-high text-md-on-surface-variant"
              >
                {tech}
              </span>
            ))}
          </div>
        )}

        {ghData && (ghData.stars > 0 || ghData.forks > 0 || ghData.pushedAt) && (
          <div className="mt-4 flex flex-wrap items-center gap-3 text-xs text-md-on-surface-variant">
            {ghData.stars > 0 && (
              <span className="inline-flex items-center gap-1">
                <Star className="w-3.5 h-3.5" aria-hidden="true" />
                {ghData.stars}
              </span>
            )}
            {ghData.forks > 0 && (
              <span className="inline-flex items-center gap-1">
                <GitFork className="w-3.5 h-3.5" aria-hidden="true" />
                {ghData.forks}
              </span>
            )}
            {ghData.pushedAt && (
              <span>
                {t.lastCommit}: {ghData.lastCommit}
              </span>
            )}
          </div>
        )}

        {/* M3 Expressive Split Button Action Row */}
        <div className="mt-auto pt-5 flex flex-wrap items-center justify-between gap-2">
          <div className="inline-flex items-center gap-[2px]">
            <Link
              href={detailHref}
              className={`inline-flex items-center gap-1.5 h-10 pl-4 pr-3.5 m3-shape-transition press bg-md-primary-container text-md-on-primary-container hover:opacity-92 text-xs sm:text-sm font-medium ${
                secondaryAction
                  ? "rounded-l-full rounded-r-[6px] hover:rounded-full"
                  : "rounded-full pr-4"
              }`}
            >
              <span>{t.details}</span>
              <ArrowRight className="w-3.5 h-3.5" aria-hidden="true" />
            </Link>

            {secondaryAction && (
              <a
                href={secondaryAction.href}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-1.5 h-10 pl-3.5 pr-4 rounded-l-[6px] rounded-r-full hover:rounded-full m3-shape-transition press bg-md-primary-container text-md-on-primary-container hover:opacity-92 text-xs sm:text-sm font-medium"
              >
                <span>{secondaryAction.label}</span>
                <ExternalLink className="w-3.5 h-3.5" aria-hidden="true" />
              </a>
            )}
          </div>

          <div className="flex flex-wrap items-center gap-1.5">
            {project.playStoreLink && !project.isClosedBeta && (
              <a
                href={project.playStoreLink}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-1.5 h-9 px-3.5 rounded-full bg-md-secondary-container text-md-on-secondary-container hover:opacity-90 text-xs font-medium press"
              >
                <SiGoogleplay className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
                <span>Google Play</span>
              </a>
            )}

            {extraGithub && (
              <a
                href={extraGithub}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center h-9 px-3.5 rounded-full bg-md-surface-container-high hover:bg-md-secondary-container text-md-on-surface text-xs font-medium press"
              >
                {t.github}
              </a>
            )}

            {project.isClosedBeta && (
              <span className="inline-flex items-center h-9 px-3 rounded-full bg-md-secondary-container text-xs font-medium text-md-on-secondary-container">
                {t.badges.closedBeta}
              </span>
            )}

            {isPrivate && (
              <span className="inline-flex items-center gap-1 h-9 px-3 rounded-full bg-md-surface-container-high text-xs font-medium text-md-on-surface-variant">
                <Lock className="w-3 h-3" aria-hidden="true" />
                <span>{t.privateRepo}</span>
              </span>
            )}
          </div>
        </div>
      </div>
    </article>
  );
};

const FeaturedProject: React.FC<Omit<ExpressiveProjectCardProps, "layout">> = ({
  project,
  categorySlug,
  ghData,
  lang,
}) => {
  const [imageError, setImageError] = useState(false);
  const t = translations[lang].projects;
  const detailHref =
    lang === "tr" ? `/tr/projects/${categorySlug}` : `/projects/${categorySlug}`;
  const quietButton =
    "inline-flex items-center gap-2 h-12 px-5 rounded-full border border-current text-sm font-semibold hover:rounded-[14px] m3-shape-transition press";

  return (
    <article className="mb-4 rounded-[32px] overflow-hidden bg-md-primary text-md-on-primary grid grid-cols-1 lg:grid-cols-12">
      <Link
        href={detailHref}
        tabIndex={-1}
        aria-hidden="true"
        className="block lg:col-span-7 xl:col-span-8 aspect-[16/10] lg:aspect-auto lg:min-h-[500px] relative"
      >
        <Image
          src={imageError ? fallbackImage : project.imageUrl}
          alt=""
          fill
          sizes="(min-width: 1320px) 890px, (min-width: 1024px) 65vw, 100vw"
          className="object-cover object-left-top"
          onError={() => setImageError(true)}
        />
      </Link>

      <div className="lg:col-span-5 xl:col-span-4 p-6 sm:p-9 flex flex-col">
        <h3 className="text-5xl sm:text-6xl lg:text-5xl xl:text-6xl font-extrabold tracking-[-0.05em] leading-none">
          <Link href={detailHref}>{project.title}</Link>
        </h3>
        <p className="mt-5 text-base sm:text-lg leading-relaxed">{project.description}</p>

        <ul className="mt-6 space-y-2.5 text-sm sm:text-base font-medium">
          {project.features.map((feature) => (
            <li key={feature} className="flex items-start gap-2.5">
              <Check className="w-5 h-5 shrink-0 mt-0.5" aria-hidden="true" />
              <span>{feature}</span>
            </li>
          ))}
        </ul>

        <div className="mt-auto pt-8">
          {ghData?.lastCommit && (
            <p className="mb-4 flex items-center gap-3 text-sm">
              {ghData.stars > 0 && (
                <span className="inline-flex items-center gap-1">
                  <Star className="w-4 h-4" aria-hidden="true" />
                  {ghData.stars}
                </span>
              )}
              <span>
                {t.lastCommit}: {ghData.lastCommit}
              </span>
            </p>
          )}
          <div className="flex flex-wrap gap-2">
            {project.viewLink && (
              <a
                href={project.viewLink}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-2 h-12 px-6 rounded-full bg-md-on-primary text-md-primary text-sm font-bold hover:rounded-[14px] m3-shape-transition press"
              >
                <span>{t.viewProject}</span>
                <ExternalLink className="w-4 h-4" aria-hidden="true" />
              </a>
            )}
            {project.playStoreLink && !project.isClosedBeta && (
              <a
                href={project.playStoreLink}
                target="_blank"
                rel="noopener noreferrer"
                className={quietButton}
              >
                <SiGoogleplay className="w-4 h-4 shrink-0" aria-hidden="true" />
                <span>Google Play</span>
              </a>
            )}
            <Link href={detailHref} className={quietButton}>
              {t.details}
            </Link>
          </div>
        </div>
      </div>
    </article>
  );
};

/** Shown large above the grid while no platform filter is active. */
const FEATURED_SLUG = "geogame";

const ProjectsSection: React.FC<ProjectsSectionProps> = ({ lang = "en" }) => {
  const [filter, setFilter] = useState<PlatformFilter>("all");
  const githubData = useGithubRepos(lang);
  const listRef = useRef<HTMLDivElement>(null);
  const shownFilter = useRef(filter);

  // Cards change size and place with the filter: fade the new set in as a whole
  useLayoutEffect(() => {
    if (shownFilter.current === filter) return;
    shownFilter.current = filter;
    listRef.current?.animate([{ opacity: 0 }, { opacity: 1 }], {
      duration: 180,
      easing: "cubic-bezier(0.2, 0, 0, 1)",
    });
  }, [filter]);

  const t = translations[lang].projects;
  const projectsByCategory = useMemo(() => getProjectsByCategory(lang), [lang]);
  const categoryInfo = useMemo(() => getCategoryInfo(lang), [lang]);

  const allProjects = useMemo(
    () =>
      Object.entries(projectsByCategory).flatMap(([categoryKey, items]) =>
        items.map((project) => ({
          project,
          categorySlug: categoryInfo[categoryKey]?.slug || categoryKey.toLowerCase(),
        }))
      ),
    [projectsByCategory, categoryInfo]
  );

  const featured =
    filter === "all"
      ? allProjects.find(({ categorySlug }) => categorySlug === FEATURED_SLUG)
      : undefined;
  const displayedProjects =
    filter === "all"
      ? allProjects.filter((entry) => entry !== featured)
      : allProjects.filter(({ project }) => project.platform === filter);

  const getGhData = (project: Project) => {
    const repoName = project.githubLink ? extractRepoName(project.githubLink) : null;
    return repoName ? githubData[repoName] : undefined;
  };

  const filterOptions: PlatformFilter[] = ["all", "mobile", "desktop", "web", "hardware"];

  const getBentoConfig = (
    index: number,
    total: number
  ): { spanClass: string; layout: "large" | "medium" | "wide" } => {
    if (total === 5) {
      return index < 2
        ? { spanClass: "md:col-span-3", layout: "large" }
        : { spanClass: "md:col-span-2", layout: "medium" };
    }
    if (total === 7) {
      return index < 4
        ? { spanClass: "md:col-span-3", layout: "large" }
        : { spanClass: "md:col-span-2", layout: "medium" };
    }
    if (total === 1) return { spanClass: "md:col-span-6", layout: "wide" };
    if (total === 2) return { spanClass: "md:col-span-3", layout: "large" };
    return { spanClass: "md:col-span-2", layout: "medium" };
  };

  return (
    <section id="projects" className="px-4 sm:px-6 lg:px-8 py-6 sm:py-8">
      <div className="max-w-[1320px] mx-auto">
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 mb-6">
          <div>
            <h2 className="text-3xl sm:text-4xl font-bold tracking-tight text-md-on-surface">
              {t.sectionTitle}
            </h2>
            <p className="mt-1.5 text-sm sm:text-base text-md-on-surface-variant">
              {t.sectionSubtitle}
            </p>
          </div>

          {/* M3 Expressive Shape-Shifting Connected Button Group (Day | Week | Month style) */}
          <div
            role="group"
            aria-label={t.sectionTitle}
            className="inline-flex max-w-full shrink-0 items-center gap-[3px] overflow-x-auto self-start md:self-auto"
          >
            {filterOptions.map((option, idx) => {
              const selected = filter === option;
              const isFirst = idx === 0;
              const isLast = idx === filterOptions.length - 1;
              const shapeClass = selected
                ? "rounded-full"
                : isFirst
                ? "rounded-l-full rounded-r-[10px]"
                : isLast
                ? "rounded-l-[10px] rounded-r-full"
                : "rounded-[10px]";

              return (
                <button
                  key={option}
                  type="button"
                  onClick={() => setFilter(option)}
                  aria-pressed={selected}
                  className={`inline-flex items-center gap-1.5 h-10 px-3 sm:px-5 text-[13px] sm:text-sm font-medium whitespace-nowrap m3-shape-transition press cursor-pointer ${shapeClass} ${
                    selected
                      ? "bg-md-showcase-pill-active text-md-showcase-pill-active-on"
                      : "bg-md-showcase-pill text-md-showcase-pill-on hover:opacity-90"
                  }`}
                >
                  {selected && <Check className="hidden sm:block w-4 h-4" aria-hidden="true" />}
                  <span>{t.filters[option]}</span>
                </button>
              );
            })}
          </div>
        </div>

        <div ref={listRef}>
          {featured && (
            <FeaturedProject
              project={featured.project}
              categorySlug={featured.categorySlug}
              ghData={getGhData(featured.project)}
              lang={lang}
            />
          )}

          {/* Bento grid: 2 + 3 for five cards, 2 + 2 + 3 for seven, 3 per row otherwise */}
          <div className="grid grid-cols-1 md:grid-cols-6 gap-4">
            {displayedProjects.map(({ project, categorySlug }, index) => {
              const { spanClass, layout } = getBentoConfig(
                index,
                displayedProjects.length
              );

              return (
                <div key={`${categorySlug}-${project.title}`} className={spanClass}>
                  <ExpressiveProjectCard
                    project={project}
                    categorySlug={categorySlug}
                    ghData={getGhData(project)}
                    lang={lang}
                    layout={layout}
                  />
                </div>
              );
            })}
          </div>
        </div>
      </div>
    </section>
  );
};

export default ProjectsSection;
