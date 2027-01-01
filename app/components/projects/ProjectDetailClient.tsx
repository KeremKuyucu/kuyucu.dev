"use client";

import React, { useEffect, useState } from "react";
import Image from "next/image";
import Link from "next/link";
import {
  ArrowLeft,
  Check,
  Clock,
  ExternalLink,
  GitFork,
  Lock,
  Maximize2,
  Star,
  X,
} from "lucide-react";
import { SiGoogleplay } from "react-icons/si";
import Navbar from "@/app/components/layout/Navbar";
import FooterComponent from "@/app/components/layout/Footer";
import { Project, CategoryInfo } from "@/app/types";
import { getProjectImageSize } from "@/app/data/projects";
import { translations, Language } from "@/app/data/translations";
import { useGithubRepos } from "@/lib/use-github-repos";

const fallbackImage = "/imgs/errorimage.webp";

interface ProjectDetailClientProps {
  categoryKey: string;
  categoryInfo: CategoryInfo;
  projects: Project[];
  lang?: Language;
}

interface LightboxImage {
  src: string;
  alt: string;
  title: string;
}

const extractRepoName = (githubLink: string): string | null => {
  const match = githubLink.match(/github\.com\/([^/]+\/[^/]+)/);
  return match ? match[1] : null;
};

const ProjectDetailClient: React.FC<ProjectDetailClientProps> = ({
  categoryKey,
  categoryInfo: info,
  projects,
  lang = "en",
}) => {
  const githubData = useGithubRepos(lang);
  const [imageErrors, setImageErrors] = useState<Record<number, boolean>>({});
  // The image outlives closing so it can fade out
  const [lightbox, setLightbox] = useState<LightboxImage | null>(null);
  const [lightboxOpen, setLightboxOpen] = useState(false);
  const t = translations[lang].projects;
  const lightboxSize = lightbox ? getProjectImageSize(lightbox.src) : null;

  useEffect(() => {
    if (!lightboxOpen) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") setLightboxOpen(false);
    };
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    window.addEventListener("keydown", onKeyDown);
    return () => {
      document.body.style.overflow = prevOverflow;
      window.removeEventListener("keydown", onKeyDown);
    };
  }, [lightboxOpen]);

  const getGhData = (githubLink?: string) => {
    if (!githubLink) return null;
    const repo = extractRepoName(githubLink);
    return repo ? githubData[repo] || null : null;
  };

  const backHref = lang === "tr" ? "/tr#projects" : "/#projects";
  // A lone project's card already has its title and summary
  const isGroup = projects.length > 1;
  const ProjectTitle = isGroup ? "h2" : "h1";

  return (
    <div className="min-h-screen bg-md-surface text-md-on-surface">
      <Navbar />

      <div className="md:pl-[88px] flex flex-col min-h-screen">
        <main className="flex-1 px-4 sm:px-6 lg:px-8 pt-6 pb-8">
          <div className="max-w-[1320px] mx-auto">
            <Link
              href={backHref}
              className="inline-flex items-center gap-2 h-10 px-4 rounded-full bg-md-surface-container hover:bg-md-surface-container-highest text-sm font-medium text-md-on-surface press mb-6"
            >
              <ArrowLeft className="w-4 h-4" aria-hidden="true" />
              <span>{t.backToHome}</span>
            </Link>

            {isGroup && (
              <header className="rounded-[32px] bg-md-surface-container p-7 sm:p-10 mb-6">
                <h1 className="text-4xl sm:text-5xl font-bold tracking-tight text-md-on-surface">
                  {info.name}
                </h1>
                <p className="mt-3 text-base sm:text-lg text-md-on-surface-variant max-w-3xl leading-relaxed">
                  {info.description}
                </p>
              </header>
            )}

            <div className="space-y-6">
              {projects.map((project, index) => {
                const ghData = getGhData(project.githubLink);
                const isPrivate = project.isPrivate || ghData?.isPrivate;
                const resolvedSrc = imageErrors[index]
                  ? fallbackImage
                  : project.imageUrl;

                return (
                  <article
                    key={`${categoryKey}-${project.title}`}
                    className="rounded-[28px] bg-md-surface-container overflow-hidden grid grid-cols-1 lg:grid-cols-12"
                  >
                    {/* High-contrast pastel showcase stage */}
                    <div className="lg:col-span-6 lg:self-start bg-md-showcase rounded-[24px] p-5 sm:p-7">
                      <button
                        type="button"
                        onClick={() => {
                          setLightbox({
                            src: resolvedSrc,
                            alt: project.altText,
                            title: project.title,
                          });
                          setLightboxOpen(true);
                        }}
                        aria-label={`${project.title} — ${t.zoom}`}
                        className="group relative w-full cursor-zoom-in rounded-[18px] overflow-hidden bg-md-showcase-card shadow-sm focus:outline-none focus-visible:ring-2 focus-visible:ring-md-primary"
                      >
                        <Image
                          src={resolvedSrc}
                          alt={project.altText}
                          {...getProjectImageSize(resolvedSrc)}
                          sizes="(min-width: 1320px) 600px, (min-width: 1024px) 45vw, 90vw"
                          priority={index === 0}
                          className="w-full h-auto max-h-[440px] object-contain"
                          onError={() =>
                            setImageErrors((prev) => ({ ...prev, [index]: true }))
                          }
                        />
                        <span className="pointer-events-none absolute bottom-3 right-3 inline-flex items-center gap-1.5 h-8 px-3.5 rounded-full bg-md-showcase-pill-active text-md-showcase-pill-active-on text-xs font-medium">
                          <Maximize2 className="w-3.5 h-3.5" aria-hidden="true" />
                          <span>{t.zoom}</span>
                        </span>
                      </button>
                    </div>

                    {/* Content column */}
                    <div className="lg:col-span-6 p-6 sm:p-8 flex flex-col">
                      <div className="flex items-start justify-between gap-3">
                        <ProjectTitle
                          className={`font-bold text-md-on-surface ${
                            isGroup
                              ? "text-2xl sm:text-3xl"
                              : "text-4xl sm:text-5xl tracking-tight"
                          }`}
                        >
                          {project.title}
                        </ProjectTitle>
                        <div className="flex flex-wrap justify-end gap-1.5">
                          {project.isNew && (
                            <span className="px-3 py-1 rounded-full text-xs font-bold whitespace-nowrap bg-md-showcase-pill-active text-md-showcase-pill-active-on">
                              {t.badges.new}
                            </span>
                          )}
                          {project.isDeveloping && (
                            <span className="px-3 py-1 rounded-full text-xs font-bold whitespace-nowrap bg-md-showcase-pill text-md-showcase-pill-on">
                              {t.badges.developing}
                            </span>
                          )}
                          <span className="px-3 py-1 rounded-full text-xs font-bold whitespace-nowrap bg-md-secondary-container text-md-on-secondary-container">
                            {t.filters[project.platform]}
                          </span>
                        </div>
                      </div>

                      {project.description && (
                        <p className="mt-3 text-base text-md-on-surface leading-relaxed">
                          {project.description}
                        </p>
                      )}

                      {project.longDescription && (
                        <p className="mt-3 text-sm text-md-on-surface-variant leading-relaxed">
                          {project.longDescription}
                        </p>
                      )}

                      {project.techStack && project.techStack.length > 0 && (
                        <div className="mt-5 flex flex-wrap gap-2">
                          {project.techStack.map((tech) => (
                            <span
                              key={tech}
                              className="px-3 py-1 rounded-full text-xs font-medium bg-md-surface-container-high text-md-on-surface"
                            >
                              {tech}
                            </span>
                          ))}
                        </div>
                      )}

                      {project.features.length > 0 && (
                        <div className="mt-6">
                          <h3 className="text-xs font-bold uppercase tracking-wider text-md-on-surface-variant mb-3">
                            {t.featuresTitle}
                          </h3>
                          <ul className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                            {project.features.map((feature) => (
                              <li
                                key={feature}
                                className="flex items-start gap-2 rounded-[14px] bg-md-surface-container-high px-3.5 py-2.5 text-sm text-md-on-surface"
                              >
                                <Check
                                  className="w-4 h-4 text-md-primary shrink-0 mt-0.5"
                                  aria-hidden="true"
                                />
                                <span>{feature}</span>
                              </li>
                            ))}
                          </ul>
                        </div>
                      )}

                      {ghData &&
                        (ghData.stars > 0 ||
                          ghData.forks > 0 ||
                          ghData.pushedAt) && (
                          <div className="mt-6 flex flex-wrap items-center gap-4 text-xs text-md-on-surface-variant">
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
                              <span className="inline-flex items-center gap-1">
                                <Clock className="w-3.5 h-3.5" aria-hidden="true" />
                                {t.lastCommit}: {ghData.lastCommit}
                              </span>
                            )}
                          </div>
                        )}

                      <div className="mt-auto pt-6 flex flex-wrap items-center gap-2.5">
                        {project.viewLink && project.githubLink && !isPrivate ? (
                          <div className="inline-flex items-center gap-[2px]">
                            <a
                              href={project.viewLink}
                              target="_blank"
                              rel="noopener noreferrer"
                              className="inline-flex items-center gap-2 h-11 pl-6 pr-5 rounded-l-pill rounded-r-[8px] hover:rounded-pill m3-shape-transition press bg-md-primary text-md-on-primary text-sm font-medium"
                            >
                              <span>{t.viewProject}</span>
                              <ExternalLink className="w-4 h-4" aria-hidden="true" />
                            </a>
                            <a
                              href={project.githubLink}
                              target="_blank"
                              rel="noopener noreferrer"
                              className="inline-flex items-center gap-2 h-11 pl-5 pr-6 rounded-l-[8px] rounded-r-pill hover:rounded-pill m3-shape-transition press bg-md-primary text-md-on-primary text-sm font-medium"
                            >
                              <span>{t.github}</span>
                              <ExternalLink className="w-4 h-4" aria-hidden="true" />
                            </a>
                          </div>
                        ) : (
                          <>
                            {project.viewLink && (
                              <a
                                href={project.viewLink}
                                target="_blank"
                                rel="noopener noreferrer"
                                className="inline-flex items-center gap-2 h-11 px-6 rounded-full bg-md-primary text-md-on-primary text-sm font-medium hover:opacity-92 press"
                              >
                                <span>{t.viewProject}</span>
                                <ExternalLink className="w-4 h-4" aria-hidden="true" />
                              </a>
                            )}
                            {project.githubLink && !isPrivate && (
                              <a
                                href={project.githubLink}
                                target="_blank"
                                rel="noopener noreferrer"
                                className="inline-flex items-center gap-2 h-11 px-6 rounded-full bg-md-primary-container text-md-on-primary-container text-sm font-medium hover:opacity-90 press"
                              >
                                <span>{t.github}</span>
                                <ExternalLink className="w-4 h-4" aria-hidden="true" />
                              </a>
                            )}
                          </>
                        )}

                        {project.playStoreLink && !project.isClosedBeta && (
                          <a
                            href={project.playStoreLink}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="inline-flex items-center gap-2 h-11 px-5 rounded-full bg-md-secondary-container text-md-on-secondary-container hover:opacity-90 text-sm font-medium press"
                          >
                            <SiGoogleplay className="w-4 h-4 shrink-0" aria-hidden="true" />
                            <span>Google Play</span>
                            <ExternalLink className="w-3.5 h-3.5" aria-hidden="true" />
                          </a>
                        )}

                        {project.isClosedBeta && (
                          <span className="inline-flex items-center h-11 px-5 rounded-full bg-md-secondary-container text-sm font-medium text-md-on-secondary-container">
                            {t.badges.closedBeta}
                          </span>
                        )}

                        {isPrivate && (
                          <span className="inline-flex items-center gap-1.5 h-11 px-5 rounded-full bg-md-surface-container-high text-sm text-md-on-surface-variant">
                            <Lock className="w-3.5 h-3.5" aria-hidden="true" />
                            <span>{t.privateRepo}</span>
                          </span>
                        )}
                      </div>
                    </div>
                  </article>
                );
              })}
            </div>
          </div>
        </main>

        <FooterComponent />
      </div>

      {lightbox && lightboxSize && (
        <div
          role="dialog"
          aria-modal="true"
          aria-label={lightbox.title}
          data-open={lightboxOpen || undefined}
          onClick={() => setLightboxOpen(false)}
          className="reveal lightbox fixed inset-0 z-50 flex items-center justify-center p-2 sm:p-8 bg-black/80 cursor-zoom-out"
        >
          <button
            type="button"
            onClick={() => setLightboxOpen(false)}
            aria-label={t.close}
            className="fixed top-5 right-5 z-50 inline-flex items-center justify-center w-11 h-11 rounded-full bg-md-surface-container-high text-md-on-surface hover:bg-md-surface-container-highest press cursor-pointer"
          >
            <X className="w-5 h-5" aria-hidden="true" />
          </button>

          <div
            onClick={(e) => e.stopPropagation()}
            className="lightbox-stage flex flex-col items-center cursor-default"
            // As large as the screen allows, without outgrowing its height
            style={{
              width: `min(100%, 1400px, ${((82 * lightboxSize.width) / lightboxSize.height).toFixed(1)}vh)`,
            }}
          >
            <Image
              src={lightbox.src}
              alt={lightbox.alt}
              {...lightboxSize}
              sizes="(min-width: 1464px) 1400px, 100vw"
              className="w-full h-auto rounded-[16px] sm:rounded-[24px]"
            />
            <p className="mt-3 text-sm font-medium text-white">
              {lightbox.title}
            </p>
          </div>
        </div>
      )}
    </div>
  );
};

export default ProjectDetailClient;
