import type { Metadata } from "next";
import localFont from "next/font/local";
import "./globals.css";
import { Analytics } from "@vercel/analytics/next";
import WebsiteVisitorTracker from "@/app/components/analytics/WebsiteVisitorTracker";
import { ThemeProvider } from "@/app/components/providers/ThemeProvider";
import { SEED_INIT_SCRIPT } from "@/lib/theme-seed";
import HtmlLangSync from "@/app/components/layout/HtmlLangSync";

// Plus Jakarta Sans (variable, 200–800), self-hosted so dev and build work offline.
const jakarta = localFont({
  variable: "--font-jakarta",
  src: "./fonts/PlusJakartaSans-latin.woff2",
  weight: "200 800",
  display: "swap",
});

// ğ, ş, İ and friends. No Arial fallback here: it would win over the Latin file.
const jakartaExt = localFont({
  variable: "--font-jakarta-ext",
  src: "./fonts/PlusJakartaSans-latin-ext.woff2",
  weight: "200 800",
  display: "swap",
  adjustFontFallback: false,
  declarations: [
    {
      prop: "unicode-range",
      value:
        "U+0100-0130, U+0132-0151, U+0154-02BA, U+02BD-02C5, U+02C7-02CC, U+02CE-02D7, U+02DD-02FF, U+1E00-1E9F, U+1EF2-1EFF, U+20A0-20AB, U+20AD-20C4",
    },
  ],
});

export const metadata: Metadata = {
  metadataBase: new URL("https://kuyucu.dev"),
  title: "Kerem Kuyucu — Software Developer & Engineering Student",
  authors: [{ name: "Kerem Kuyucu", url: "https://kuyucu.dev" }],
  description:
    "Electrical & Electronics Engineering student building mobile, desktop, and web software with Flutter, C++, and Next.js.",
  keywords: [
    "Kerem Kuyucu",
    "Software Developer",
    "Flutter",
    "Next.js",
    "C++",
    "Electrical and Electronics Engineering",
  ],
  robots: {
    index: true,
    follow: true,
    nocache: false,
    googleBot: {
      index: true,
      follow: true,
      noimageindex: false,
      "max-snippet": -1,
    },
  },
  openGraph: {
    title: "Kerem Kuyucu — Software Developer & Engineering Student",
    description:
      "Electrical & Electronics Engineering student building mobile, desktop, and web software with Flutter, C++, and Next.js.",
    url: "https://kuyucu.dev",
    siteName: "Kerem Kuyucu",
    locale: "en_US",
    type: "website",
  },
  twitter: {
    card: "summary_large_image",
    title: "Kerem Kuyucu — Software Developer & Engineering Student",
    description:
      "Electrical & Electronics Engineering student building mobile, desktop, and web software with Flutter, C++, and Next.js.",
  },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html
      lang="en"
      className={`${jakarta.variable} ${jakartaExt.variable}`}
      suppressHydrationWarning
    >
      <body className="antialiased bg-md-surface text-md-on-surface selection:bg-md-primary-container selection:text-md-on-primary-container">
        <script dangerouslySetInnerHTML={{ __html: SEED_INIT_SCRIPT }} />
        <ThemeProvider
          attribute="class"
          defaultTheme="system"
          enableSystem
          disableTransitionOnChange
        >
          <HtmlLangSync />
          {children}
          <Analytics />
          <WebsiteVisitorTracker />
        </ThemeProvider>
      </body>
    </html>
  );
}
