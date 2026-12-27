import { readFile } from "node:fs/promises";
import path from "node:path";
import { ImageResponse } from "next/og";
import {
  getCategoryBySlug,
  getCategoryCount,
  getCategoryInfo,
  getTotalProjectCount,
  getYearsOfExperience,
} from "@/app/data/projects";
import type { Language } from "@/app/data/translations";
import type { ProjectPlatform } from "@/app/types";

export const OG_SIZE = {
  width: 1200,
  height: 630,
} as const;

export const OG_CONTENT_TYPE = "image/png";

const COLORS = {
  bg: "#0e1411",
  surfaceLow: "#141b17",
  surface: "#19211c",
  surfaceHigh: "#232d27",
  border: "#2e3932",
  borderSoft: "rgba(188, 200, 191, 0.16)",
  showcase: "#0c3b2d",
  showcaseBorder: "rgba(244, 166, 112, 0.28)",
  onSurface: "#e1e8e2",
  onSurfaceVariant: "#bcc8bf",
  outline: "#88958c",
  outlineDim: "#55625a",
  primary: "#f2a873",
  primaryContainer: "#6d3414",
  onPrimaryContainer: "#ffdcc5",
} as const;

const TECH_COLORS: Record<string, string> = {
  Flutter: "#54C5F8",
  Dart: "#0175C2",
  "C++": "#F34B7D",
  "Win32 API": "#A78BFA",
  Windows: "#00A4EF",
  "Next.js": "#E6E1E9",
  TypeScript: "#3178C6",
  "Tailwind CSS": "#38BDF8",
  Supabase: "#3ECF8E",
  Resend: "#F472B6",
};

const HOME_STACK_BAR = ["Flutter", "C++", "Next.js", "TypeScript", "Supabase"];

const MIME_BY_EXT: Record<string, string> = {
  ".png": "image/png",
  ".jpg": "image/jpeg",
  ".jpeg": "image/jpeg",
  ".webp": "image/webp",
};

type OgFont = {
  name: string;
  data: ArrayBuffer;
  weight: 400 | 700;
  style: "normal";
};

let fontsPromise: Promise<OgFont[]> | null = null;
const imageCache = new Map<string, Promise<string | null>>();

function toArrayBuffer(buffer: Buffer): ArrayBuffer {
  return buffer.buffer.slice(
    buffer.byteOffset,
    buffer.byteOffset + buffer.byteLength
  ) as ArrayBuffer;
}

async function loadOgFonts(): Promise<OgFont[]> {
  if (!fontsPromise) {
    const promise: Promise<OgFont[]> = (async (): Promise<OgFont[]> => {
      const fontsDir = path.join(process.cwd(), "lib", "og", "fonts");
      const [regularBuf, boldBuf] = await Promise.all([
        readFile(path.join(fontsDir, "PlusJakartaSans-Regular.ttf")),
        readFile(path.join(fontsDir, "PlusJakartaSans-Bold.ttf")),
      ]);

      return [
        {
          name: "Plus Jakarta Sans",
          data: toArrayBuffer(regularBuf),
          weight: 400 as const,
          style: "normal" as const,
        },
        {
          name: "Plus Jakarta Sans",
          data: toArrayBuffer(boldBuf),
          weight: 700 as const,
          style: "normal" as const,
        },
      ];
    })().catch((err) => {
      fontsPromise = null;
      throw err;
    });

    fontsPromise = promise;
    return promise;
  }

  return fontsPromise;
}

function detectImageMime(buf: Buffer, ext: string): string | null {
  if (
    buf.length >= 8 &&
    buf[0] === 0x89 &&
    buf[1] === 0x50 &&
    buf[2] === 0x4e &&
    buf[3] === 0x47
  ) {
    return "image/png";
  }
  if (buf.length >= 3 && buf[0] === 0xff && buf[1] === 0xd8 && buf[2] === 0xff) {
    return "image/jpeg";
  }
  if (
    buf.length >= 12 &&
    buf.toString("ascii", 0, 4) === "RIFF" &&
    buf.toString("ascii", 8, 12) === "WEBP"
  ) {
    return "image/webp";
  }
  return MIME_BY_EXT[ext] ?? null;
}

async function loadPublicImageDataUri(
  relativePublicPath: string
): Promise<string | null> {
  const normalized = relativePublicPath.replace(/^\/+/, "");
  const cached = imageCache.get(normalized);
  if (cached) return cached;

  const task = (async () => {
    try {
      const publicRoot = path.join(process.cwd(), "public");
      const fullPath = path.resolve(publicRoot, normalized);
      if (!fullPath.startsWith(publicRoot + path.sep)) {
        return null;
      }

      const ext = path.extname(fullPath).toLowerCase();
      const fileBuf = await readFile(fullPath);
      const mime = detectImageMime(fileBuf, ext);
      if (!mime) return null;

      return `data:${mime};base64,${fileBuf.toString("base64")}`;
    } catch {
      return null;
    }
  })();

  imageCache.set(normalized, task);
  return task;
}

function getTechColor(tech: string): string {
  return TECH_COLORS[tech] ?? COLORS.primary;
}

function truncateText(text: string, maxLength: number): string {
  const cleaned = text.replace(/\s+/g, " ").trim();
  if (cleaned.length <= maxLength) return cleaned;

  const sliced = cleaned.slice(0, maxLength - 1);
  const lastSpace = sliced.lastIndexOf(" ");
  if (lastSpace > maxLength * 0.65) {
    return `${sliced.slice(0, lastSpace).trimEnd()}…`;
  }
  return `${sliced.trimEnd()}…`;
}

function formatPlatformLabel(
  platform: ProjectPlatform,
  lang: Language
): string {
  if (lang === "tr") {
    if (platform === "mobile") return "Mobil";
    if (platform === "desktop") return "Masaüstü";
    if (platform === "hardware") return "Donanım";
    return "Web";
  }
  if (platform === "mobile") return "Mobile";
  if (platform === "desktop") return "Desktop";
  if (platform === "hardware") return "Hardware";
  return "Web";
}

function extractGithubPath(url: string | undefined): string | null {
  if (!url) return null;
  const match = url.match(/github\.com\/([^/\s]+\/[^/\s?#]+)/i);
  return match ? `github.com/${match[1]}` : null;
}

function extractHostname(url: string | undefined): string | null {
  if (!url) return null;
  try {
    return new URL(url).host.replace(/^www\./, "");
  } catch {
    return null;
  }
}

function BackgroundGlows() {
  return (
    <div
      style={{
        display: "flex",
        position: "absolute",
        top: 0,
        right: 0,
        bottom: 0,
        left: 0,
      }}
    >
      <div
        style={{
          display: "flex",
          position: "absolute",
          top: -190,
          right: -130,
          width: 640,
          height: 640,
          borderRadius: 9999,
          backgroundImage:
            "radial-gradient(circle, rgba(242, 168, 115, 0.16) 0%, rgba(242, 168, 115, 0) 68%)",
        }}
      />
      <div
        style={{
          display: "flex",
          position: "absolute",
          bottom: -220,
          left: -140,
          width: 560,
          height: 560,
          borderRadius: 9999,
          backgroundImage:
            "radial-gradient(circle, rgba(29, 102, 80, 0.16) 0%, rgba(29, 102, 80, 0) 70%)",
        }}
      />
    </div>
  );
}

function LanguageColorBar({ techs }: { techs: string[] }) {
  const segments =
    techs.length > 0
      ? techs.map((t) => getTechColor(t))
      : ["#f2a873", "#1d6650", "#38bdf8", "#3ecf8e"];

  return (
    <div
      style={{
        display: "flex",
        width: "100%",
        height: 10,
        flexShrink: 0,
      }}
    >
      {segments.map((color, idx) => (
        <div
          key={`${color}-${idx}`}
          style={{
            display: "flex",
            flex: 1,
            height: 10,
            backgroundColor: color,
          }}
        />
      ))}
    </div>
  );
}

function GitHubIcon() {
  return (
    <svg
      width="18"
      height="18"
      viewBox="0 0 24 24"
      fill="#bcc8bf"
      style={{ flexShrink: 0 }}
    >
      <path d="M12 2C6.477 2 2 6.484 2 12.017c0 4.425 2.865 8.18 6.839 9.504.5.092.682-.217.682-.483 0-.237-.008-.868-.013-1.703-2.782.605-3.369-1.343-3.369-1.343-.454-1.158-1.11-1.466-1.11-1.466-.908-.62.069-.608.069-.608 1.003.07 1.53 1.032 1.53 1.032.892 1.53 2.341 1.088 2.91.832.092-.647.35-1.088.636-1.338-2.22-.253-4.555-1.113-4.555-4.951 0-1.093.39-1.988 1.029-2.688-.103-.253-.446-1.272.098-2.65 0 0 .84-.27 2.75 1.026A9.564 9.564 0 0112 6.844c.85.004 1.705.115 2.504.337 1.909-1.296 2.747-1.027 2.747-1.027.546 1.379.202 2.398.1 2.651.64.7 1.028 1.595 1.028 2.688 0 3.848-2.339 4.695-4.566 4.943.359.309.678.92.678 1.855 0 1.338-.012 2.419-.012 2.747 0 .268.18.58.688.482A10.019 10.019 0 0022 12.017C22 6.484 17.522 2 12 2z" />
    </svg>
  );
}

function GlobeIcon() {
  return (
    <svg
      width="17"
      height="17"
      viewBox="0 0 24 24"
      fill="none"
      stroke="#f2a873"
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
      style={{ flexShrink: 0 }}
    >
      <circle cx="12" cy="12" r="10" />
      <path d="M2 12h20" />
      <path d="M12 2a15.3 15.3 0 0 1 4 10 15.3 15.3 0 0 1-4 10 15.3 15.3 0 0 1-4-10 15.3 15.3 0 0 1 4-10z" />
    </svg>
  );
}

function PlayIcon() {
  return (
    <svg
      width="16"
      height="16"
      viewBox="0 0 24 24"
      fill="#3ecf8e"
      style={{ flexShrink: 0 }}
    >
      <path d="M5 3.868v16.264c0 .88.963 1.42 1.714.962l13.2-8.132a1.12 1.12 0 0 0 0-1.924L6.714 2.906C5.963 2.448 5 2.988 5 3.868z" />
    </svg>
  );
}

export async function renderHomeOgImage(lang: Language): Promise<ImageResponse> {
  const [fonts, logoDataUri] = await Promise.all([
    loadOgFonts(),
    loadPublicImageDataUri("imgs/logo.png"),
  ]);

  const categories = Object.values(getCategoryInfo(lang)).map((c) => c.name);
  const years = getYearsOfExperience();
  const totalProjects = getTotalProjectCount();
  const categoryCount = getCategoryCount();

  const subtitle =
    lang === "tr"
      ? "Yazılım Geliştirici ve Mühendislik Öğrencisi"
      : "Software Developer & Engineering Student";
  const description =
    lang === "tr"
      ? "Flutter, C++ ve Next.js ile mobil, masaüstü ve web yazılımları geliştiriyorum."
      : "Building mobile, desktop, and web software with Flutter, C++, and Next.js.";

  const statItems =
    lang === "tr"
      ? [
          { value: `${years}+`, label: "Yıl deneyim" },
          { value: `${totalProjects}`, label: `${categoryCount} kategoride proje` },
          { value: "Flutter · C++ · Next.js", label: "Ana teknoloji yığını", compact: true },
        ]
      : [
          { value: `${years}+`, label: "Years of experience" },
          { value: `${totalProjects}`, label: `Projects across ${categoryCount} tracks` },
          { value: "Flutter · C++ · Next.js", label: "Core stack", compact: true },
        ];

  return new ImageResponse(
    (
      <div
        style={{
          display: "flex",
          flexDirection: "column",
          width: "100%",
          height: "100%",
          backgroundColor: COLORS.bg,
          position: "relative",
          overflow: "hidden",
          fontFamily: "Plus Jakarta Sans",
        }}
      >
        <BackgroundGlows />

        <div
          style={{
            display: "flex",
            flexDirection: "column",
            justifyContent: "space-between",
            flex: 1,
            padding: "46px 56px 38px 56px",
            position: "relative",
          }}
        >
          {/* Top header */}
          <div
            style={{
              display: "flex",
              alignItems: "center",
              justifyContent: "space-between",
            }}
          >
            <div style={{ display: "flex", alignItems: "center", gap: 14 }}>
              {logoDataUri ? (
                <img
                  src={logoDataUri}
                  alt="Kerem Kuyucu"
                  width={44}
                  height={44}
                  style={{
                    width: 44,
                    height: 44,
                    borderRadius: 12,
                    border: `1px solid ${COLORS.border}`,
                  }}
                />
              ) : null}
              <div
                style={{
                  display: "flex",
                  fontSize: 22,
                  fontWeight: 700,
                  color: COLORS.onSurface,
                  letterSpacing: "-0.01em",
                }}
              >
                kuyucu.dev
              </div>
            </div>

            <div
              style={{
                display: "flex",
                alignItems: "center",
                gap: 10,
              }}
            >
              <div
                style={{
                  display: "flex",
                  padding: "7px 16px",
                  borderRadius: 9999,
                  backgroundColor: COLORS.surfaceHigh,
                  border: `1px solid ${COLORS.border}`,
                  color: COLORS.onSurfaceVariant,
                  fontSize: 15,
                  fontWeight: 700,
                }}
              >
                {lang === "tr" ? "TR" : "EN"}
              </div>
            </div>
          </div>

          {/* Middle content */}
          <div
            style={{
              display: "flex",
              alignItems: "center",
              justifyContent: "space-between",
              gap: 48,
              flex: 1,
              marginTop: 24,
              marginBottom: 20,
            }}
          >
            {/* Left identity column */}
            <div
              style={{
                display: "flex",
                flexDirection: "column",
                justifyContent: "center",
                width: 680,
              }}
            >
              <div
                style={{
                  display: "flex",
                  fontSize: 66,
                  fontWeight: 700,
                  color: COLORS.onSurface,
                  lineHeight: 1.05,
                  letterSpacing: "-0.03em",
                }}
              >
                Kerem Kuyucu
              </div>
              <div
                style={{
                  display: "flex",
                  fontSize: 26,
                  fontWeight: 700,
                  color: COLORS.primary,
                  marginTop: 14,
                  lineHeight: 1.25,
                }}
              >
                {subtitle}
              </div>
              <div
                style={{
                  display: "flex",
                  fontSize: 21,
                  fontWeight: 400,
                  color: COLORS.onSurfaceVariant,
                  marginTop: 18,
                  lineHeight: 1.45,
                }}
              >
                {description}
              </div>

              {/* Project pills */}
              <div
                style={{
                  display: "flex",
                  flexWrap: "wrap",
                  gap: 10,
                  marginTop: 30,
                }}
              >
                {categories.map((name) => (
                  <div
                    key={name}
                    style={{
                      display: "flex",
                      padding: "8px 16px",
                      borderRadius: 9999,
                      backgroundColor: COLORS.surface,
                      border: `1px solid ${COLORS.border}`,
                      color: COLORS.onSurface,
                      fontSize: 15,
                      fontWeight: 700,
                    }}
                  >
                    {name}
                  </div>
                ))}
              </div>
            </div>

            {/* Right stat cards */}
            <div
              style={{
                display: "flex",
                flexDirection: "column",
                width: 344,
                gap: 14,
              }}
            >
              {statItems.map((item) => (
                <div
                  key={item.label}
                  style={{
                    display: "flex",
                    flexDirection: "column",
                    backgroundColor: COLORS.surfaceLow,
                    border: `1px solid ${COLORS.border}`,
                    borderRadius: 22,
                    padding: "20px 24px",
                  }}
                >
                  <div
                    style={{
                      display: "flex",
                      fontSize: item.compact ? 22 : 40,
                      fontWeight: 700,
                      color: item.compact ? COLORS.primary : COLORS.onSurface,
                      lineHeight: 1.15,
                      letterSpacing: "-0.02em",
                    }}
                  >
                    {item.value}
                  </div>
                  <div
                    style={{
                      display: "flex",
                      fontSize: 16,
                      fontWeight: 400,
                      color: COLORS.onSurfaceVariant,
                      marginTop: 6,
                    }}
                  >
                    {item.label}
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* Bottom bar */}
          <div
            style={{
              display: "flex",
              alignItems: "center",
              justifyContent: "space-between",
              paddingTop: 18,
              borderTop: `1px solid ${COLORS.borderSoft}`,
            }}
          >
            <div
              style={{
                display: "flex",
                alignItems: "center",
                gap: 10,
              }}
            >
              {HOME_STACK_BAR.map((tech) => (
                <div
                  key={tech}
                  style={{
                    display: "flex",
                    alignItems: "center",
                    gap: 8,
                    padding: "6px 14px",
                    borderRadius: 9999,
                    backgroundColor: COLORS.surface,
                    border: `1px solid ${COLORS.border}`,
                  }}
                >
                  <div
                    style={{
                      display: "flex",
                      width: 10,
                      height: 10,
                      borderRadius: 9999,
                      backgroundColor: getTechColor(tech),
                    }}
                  />
                  <div
                    style={{
                      display: "flex",
                      fontSize: 14,
                      fontWeight: 700,
                      color: COLORS.onSurface,
                    }}
                  >
                    {tech}
                  </div>
                </div>
              ))}
            </div>

            <div
              style={{
                display: "flex",
                fontSize: 17,
                fontWeight: 700,
                color: COLORS.outline,
              }}
            >
              github.com/KeremKuyucu
            </div>
          </div>
        </div>

        <LanguageColorBar techs={HOME_STACK_BAR} />
      </div>
    ),
    {
      ...OG_SIZE,
      fonts,
    }
  );
}

export async function renderProjectOgImage(
  slug: string,
  lang: Language
): Promise<ImageResponse> {
  const category = getCategoryBySlug(slug, lang);
  if (!category) {
    return renderHomeOgImage(lang);
  }

  const primaryProject = category.projects[0];
  const uniqueTechs = Array.from(
    new Set(category.projects.flatMap((p) => p.techStack ?? []))
  ).slice(0, 5);

  const [fonts, logoDataUri, projectImageUri] = await Promise.all([
    loadOgFonts(),
    loadPublicImageDataUri("imgs/logo.png"),
    primaryProject?.imageUrl
      ? loadPublicImageDataUri(primaryProject.imageUrl)
      : Promise.resolve(null),
  ]);

  const title = truncateText(category.info.name, 28);
  const description = truncateText(category.info.description, 145);
  const githubPath = primaryProject?.isPrivate
    ? null
    : extractGithubPath(primaryProject?.githubLink);
  const repoSegment = githubPath ? githubPath.split("/")[2] : slug;
  const liveHost = extractHostname(primaryProject?.viewLink);
  const hasPlayStore =
    Boolean(primaryProject?.playStoreLink) && !primaryProject?.isClosedBeta;
  const platformLabel = primaryProject
    ? formatPlatformLabel(primaryProject.platform, lang)
    : lang === "tr"
      ? "Proje"
      : "Project";
  const moduleCount = category.projects.length;

  return new ImageResponse(
    (
      <div
        style={{
          display: "flex",
          flexDirection: "column",
          width: "100%",
          height: "100%",
          backgroundColor: COLORS.bg,
          position: "relative",
          overflow: "hidden",
          fontFamily: "Plus Jakarta Sans",
        }}
      >
        <BackgroundGlows />

        <div
          style={{
            display: "flex",
            flexDirection: "column",
            justifyContent: "space-between",
            flex: 1,
            padding: "42px 56px 34px 56px",
            position: "relative",
          }}
        >
          {/* Top repo breadcrumb bar */}
          <div
            style={{
              display: "flex",
              alignItems: "center",
              justifyContent: "space-between",
            }}
          >
            <div style={{ display: "flex", alignItems: "center", gap: 12 }}>
              {logoDataUri ? (
                <img
                  src={logoDataUri}
                  alt="Kerem Kuyucu"
                  width={38}
                  height={38}
                  style={{
                    width: 38,
                    height: 38,
                    borderRadius: 10,
                    border: `1px solid ${COLORS.border}`,
                  }}
                />
              ) : null}
              <div
                style={{
                  display: "flex",
                  alignItems: "center",
                  gap: 8,
                  fontSize: 21,
                }}
              >
                <span style={{ color: COLORS.outline, fontWeight: 400 }}>
                  KeremKuyucu
                </span>
                <span style={{ color: COLORS.outlineDim, fontWeight: 400 }}>
                  /
                </span>
                <span style={{ color: COLORS.onSurface, fontWeight: 700 }}>
                  {repoSegment}
                </span>
              </div>
            </div>

            <div style={{ display: "flex", alignItems: "center", gap: 10 }}>
              {moduleCount > 1 ? (
                <div
                  style={{
                    display: "flex",
                    padding: "7px 15px",
                    borderRadius: 9999,
                    backgroundColor: COLORS.surfaceHigh,
                    border: `1px solid ${COLORS.border}`,
                    color: COLORS.onSurfaceVariant,
                    fontSize: 15,
                    fontWeight: 700,
                  }}
                >
                  {lang === "tr"
                    ? `${moduleCount} modül`
                    : `${moduleCount} modules`}
                </div>
              ) : null}
              <div
                style={{
                  display: "flex",
                  padding: "7px 16px",
                  borderRadius: 9999,
                  backgroundColor: COLORS.primaryContainer,
                  color: COLORS.onPrimaryContainer,
                  fontSize: 15,
                  fontWeight: 700,
                }}
              >
                {platformLabel}
              </div>
            </div>
          </div>

          {/* Main 2-column content */}
          <div
            style={{
              display: "flex",
              alignItems: "center",
              justifyContent: "space-between",
              gap: 44,
              flex: 1,
              marginTop: 26,
              marginBottom: 22,
            }}
          >
            {/* Left text column */}
            <div
              style={{
                display: "flex",
                flexDirection: "column",
                justifyContent: "center",
                width: 610,
              }}
            >
              <div
                style={{
                  display: "flex",
                  fontSize: 56,
                  fontWeight: 700,
                  color: COLORS.onSurface,
                  lineHeight: 1.08,
                  letterSpacing: "-0.025em",
                }}
              >
                {title}
              </div>

              <div
                style={{
                  display: "flex",
                  fontSize: 22,
                  fontWeight: 400,
                  color: COLORS.onSurfaceVariant,
                  lineHeight: 1.48,
                  marginTop: 18,
                }}
              >
                {description}
              </div>

              <div
                style={{
                  display: "flex",
                  flexDirection: "column",
                  gap: 11,
                  marginTop: 30,
                }}
              >
                {githubPath ? (
                  <div
                    style={{
                      display: "flex",
                      alignItems: "center",
                      gap: 10,
                      fontSize: 17,
                      fontWeight: 400,
                      color: COLORS.onSurfaceVariant,
                    }}
                  >
                    <GitHubIcon />
                    <span>{githubPath}</span>
                  </div>
                ) : null}

                {liveHost || hasPlayStore ? (
                  <div
                    style={{
                      display: "flex",
                      alignItems: "center",
                      gap: 22,
                    }}
                  >
                    {liveHost ? (
                      <div
                        style={{
                          display: "flex",
                          alignItems: "center",
                          gap: 9,
                          fontSize: 17,
                          fontWeight: 700,
                          color: COLORS.primary,
                        }}
                      >
                        <GlobeIcon />
                        <span>{liveHost}</span>
                      </div>
                    ) : null}

                    {hasPlayStore ? (
                      <div
                        style={{
                          display: "flex",
                          alignItems: "center",
                          gap: 8,
                          fontSize: 17,
                          fontWeight: 700,
                          color: "#3ecf8e",
                        }}
                      >
                        <PlayIcon />
                        <span>Google Play</span>
                      </div>
                    ) : null}
                  </div>
                ) : null}
              </div>
            </div>

            {/* Right screenshot showcase frame */}
            <div
              style={{
                display: "flex",
                alignItems: "center",
                justifyContent: "center",
                width: 446,
                height: 356,
                backgroundColor: COLORS.showcase,
                borderRadius: 24,
                border: `1px solid ${COLORS.showcaseBorder}`,
                padding: 12,
                flexShrink: 0,
              }}
            >
              {projectImageUri ? (
                <img
                  src={projectImageUri}
                  alt={category.info.name}
                  width={422}
                  height={332}
                  style={{
                    width: "100%",
                    height: "100%",
                    objectFit: "contain",
                    borderRadius: 14,
                  }}
                />
              ) : logoDataUri ? (
                <img
                  src={logoDataUri}
                  alt={category.info.name}
                  width={120}
                  height={120}
                  style={{
                    width: 120,
                    height: 120,
                    borderRadius: 28,
                  }}
                />
              ) : null}
            </div>
          </div>

          {/* Bottom meta row */}
          <div
            style={{
              display: "flex",
              alignItems: "center",
              justifyContent: "space-between",
              paddingTop: 18,
              borderTop: `1px solid ${COLORS.borderSoft}`,
            }}
          >
            <div
              style={{
                display: "flex",
                alignItems: "center",
                gap: 10,
              }}
            >
              {uniqueTechs.map((tech) => (
                <div
                  key={tech}
                  style={{
                    display: "flex",
                    alignItems: "center",
                    gap: 8,
                    padding: "6px 14px",
                    borderRadius: 9999,
                    backgroundColor: COLORS.surface,
                    border: `1px solid ${COLORS.border}`,
                  }}
                >
                  <div
                    style={{
                      display: "flex",
                      width: 10,
                      height: 10,
                      borderRadius: 9999,
                      backgroundColor: getTechColor(tech),
                    }}
                  />
                  <div
                    style={{
                      display: "flex",
                      fontSize: 15,
                      fontWeight: 700,
                      color: COLORS.onSurface,
                    }}
                  >
                    {tech}
                  </div>
                </div>
              ))}
            </div>

            <div
              style={{
                display: "flex",
                fontSize: 19,
                fontWeight: 700,
                color: COLORS.primary,
              }}
            >
              kuyucu.dev
            </div>
          </div>
        </div>

        <LanguageColorBar techs={uniqueTechs} />
      </div>
    ),
    {
      ...OG_SIZE,
      fonts,
    }
  );
}
