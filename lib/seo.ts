import type { Metadata } from "next";
import type { AuthLang, AuthPageSlug } from "@/app/data/auth-content";

export const SITE_URL = "https://kuyucu.dev";

export const DEFAULT_OG_IMAGE: {
  url: string;
  width: number;
  height: number;
  alt: string;
} = {
  url: "/imgs/logo.png",
  width: 512,
  height: 512,
  alt: "Kerem Kuyucu",
};

export const CANONICAL_AUTH_LANGS: readonly AuthLang[] = [
  "en",
  "tr",
  "de",
  "es",
  "fr",
  "pt",
  "ru",
];

export const AUTH_PAGE_SLUGS: readonly AuthPageSlug[] = [
  "privacy",
  "tos",
  "delete-account",
];

export const AUTH_LANG_TO_HREFLANG: Record<AuthLang, string> = {
  en: "en",
  tr: "tr",
  de: "de",
  es: "es",
  fr: "fr",
  pt: "pt",
  ru: "ru",
};

const AUTH_LANG_TO_OG_LOCALE: Record<AuthLang, string> = {
  en: "en_US",
  tr: "tr_TR",
  de: "de_DE",
  es: "es_ES",
  fr: "fr_FR",
  pt: "pt_PT",
  ru: "ru_RU",
};

const AUTH_SEGMENT_TO_BCP47: Record<string, string> = {
  eng: "en",
  en: "en",
  tur: "tr",
  tr: "tr",
  deu: "de",
  de: "de",
  spa: "es",
  es: "es",
  fra: "fr",
  fr: "fr",
  por: "pt",
  pt: "pt",
  rus: "ru",
  ru: "ru",
};

export function toAbsoluteUrl(path: string): string {
  if (path === "/" || path === "") {
    return SITE_URL;
  }
  const normalized = path.startsWith("/") ? path : `/${path}`;
  return `${SITE_URL}${normalized}`;
}

export function buildEnTrLanguageAlternates(
  enPath: string,
  trPath: string
): { en: string; tr: string; "x-default": string } {
  const enUrl = toAbsoluteUrl(enPath);
  const trUrl = toAbsoluteUrl(trPath);
  return {
    en: enUrl,
    tr: trUrl,
    "x-default": enUrl,
  };
}

export interface LocalizedPageMetadataOptions {
  title: string;
  description: string;
  lang: "en" | "tr";
  enPath: string;
  trPath: string;
  type?: "website" | "profile";
  image?: {
    url: string;
    width: number;
    height: number;
    alt: string;
  };
}

export function buildLocalizedPageMetadata({
  title,
  description,
  lang,
  enPath,
  trPath,
  type = "website",
  image,
}: LocalizedPageMetadataOptions): Metadata {
  const canonicalPath = lang === "tr" ? trPath : enPath;
  const canonicalUrl = toAbsoluteUrl(canonicalPath);

  return {
    title,
    description,
    alternates: {
      canonical: canonicalUrl,
      languages: buildEnTrLanguageAlternates(enPath, trPath),
    },
    openGraph: {
      title,
      description,
      url: canonicalUrl,
      siteName: "Kerem Kuyucu",
      locale: lang === "tr" ? "tr_TR" : "en_US",
      alternateLocale: [lang === "tr" ? "en_US" : "tr_TR"],
      type,
      ...(image ? { images: [image] } : {}),
    },
    twitter: {
      card: "summary_large_image",
      title,
      description,
      ...(image ? { images: [image.url] } : {}),
    },
  };
}

export function buildAuthLanguageAlternates(pageSlug: AuthPageSlug): {
  en: string;
  tr: string;
  de: string;
  es: string;
  fr: string;
  pt: string;
  ru: string;
  "x-default": string;
} {
  return {
    en: toAbsoluteUrl(`/auth/en/${pageSlug}`),
    tr: toAbsoluteUrl(`/auth/tr/${pageSlug}`),
    de: toAbsoluteUrl(`/auth/de/${pageSlug}`),
    es: toAbsoluteUrl(`/auth/es/${pageSlug}`),
    fr: toAbsoluteUrl(`/auth/fr/${pageSlug}`),
    pt: toAbsoluteUrl(`/auth/pt/${pageSlug}`),
    ru: toAbsoluteUrl(`/auth/ru/${pageSlug}`),
    "x-default": toAbsoluteUrl(`/auth/en/${pageSlug}`),
  };
}

export function buildAuthDocMetadata(
  lang: AuthLang,
  pageSlug: AuthPageSlug,
  title: string,
  description: string
): Metadata {
  const canonicalUrl = toAbsoluteUrl(`/auth/${lang}/${pageSlug}`);

  return {
    title,
    description,
    alternates: {
      canonical: canonicalUrl,
      languages: buildAuthLanguageAlternates(pageSlug),
    },
    openGraph: {
      title,
      description,
      url: canonicalUrl,
      siteName: "Kerem Kuyucu",
      locale: AUTH_LANG_TO_OG_LOCALE[lang],
      type: "website",
      images: [DEFAULT_OG_IMAGE],
    },
    twitter: {
      card: "summary_large_image",
      title,
      description,
      images: [DEFAULT_OG_IMAGE.url],
    },
  };
}

/**
 * Resolves the appropriate BCP-47 `lang` attribute for `<html>` given a route pathname.
 */
export function getHtmlLangForPath(pathname: string | null): string {
  if (!pathname) return "en";

  if (pathname === "/tr" || pathname.startsWith("/tr/")) {
    return "tr";
  }

  if (pathname === "/admin" || pathname.startsWith("/admin/")) {
    return "tr";
  }

  if (pathname.startsWith("/auth/")) {
    const segments = pathname.split("/").filter(Boolean);
    // segments[0] === "auth"
    if (segments.length === 2) {
      // Single-segment auth policy aliases (/auth/privacy, /auth/tos, /auth/delete-account) default to English
      const doc = segments[1].toLowerCase();
      if (doc === "privacy" || doc === "tos" || doc === "delete-account") {
        return "en";
      }
    } else if (segments.length >= 3) {
      const mapped = AUTH_SEGMENT_TO_BCP47[segments[1].toLowerCase()];
      if (mapped) {
        return mapped;
      }
    }
  }

  return "en";
}
