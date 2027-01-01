import Image from "next/image";
import Link from "next/link";
import { ArrowRight, ShieldCheck } from "lucide-react";
import Navbar from "@/app/components/layout/Navbar";
import FooterComponent from "@/app/components/layout/Footer";
import AuthAppCards from "@/app/components/auth/AuthAppCards";
import { WavyDivider } from "@/app/components/layout/M3Shapes";
import type { Metadata } from "next";
import { SITE_URL, AUTH_OG_IMAGE } from "@/lib/seo";

const AUTH_HOME_URL = `${SITE_URL}/auth`;
const AUTH_HOME_TITLE = "Kuyucu Auth – Sign-in for Kerem Kuyucu's Apps";
const AUTH_HOME_DESCRIPTION =
  "Kuyucu Auth is the shared sign-in service for the applications developed by Kerem Kuyucu.";

export const metadata: Metadata = {
  title: AUTH_HOME_TITLE,
  description: AUTH_HOME_DESCRIPTION,
  alternates: {
    canonical: AUTH_HOME_URL,
  },
  openGraph: {
    title: AUTH_HOME_TITLE,
    description: AUTH_HOME_DESCRIPTION,
    url: AUTH_HOME_URL,
    siteName: "Kerem Kuyucu",
    locale: "en_US",
    type: "website",
    images: [AUTH_OG_IMAGE],
  },
  twitter: {
    card: "summary_large_image",
    title: AUTH_HOME_TITLE,
    description: AUTH_HOME_DESCRIPTION,
    images: [AUTH_OG_IMAGE.url],
  },
};

export default function AuthHomePage() {
  return (
    <div className="min-h-screen bg-md-surface text-md-on-surface">
      <Navbar showLangSwitcher={false} />

      <div className="md:pl-[88px] flex flex-col min-h-screen">
        <main className="flex-1">
          {/* Hero */}
          <section className="px-4 sm:px-6 lg:px-8 pt-8 sm:pt-12 pb-6">
            <div className="max-w-4xl mx-auto rounded-[32px] bg-md-showcase text-md-showcase-on p-8 sm:p-12 text-center">
              <Image
                src="/imgs/kuyucu-auth.png"
                alt=""
                width={96}
                height={96}
                priority
                className="w-20 h-20 sm:w-24 sm:h-24 rounded-[24px] mx-auto mb-6"
              />

              <div className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full bg-md-showcase-pill text-md-showcase-pill-on text-xs sm:text-sm font-bold mb-6">
                <ShieldCheck className="w-4 h-4 shrink-0" aria-hidden="true" />
                <span>Shared Authentication Service</span>
              </div>

              <h1 className="text-4xl sm:text-5xl md:text-6xl font-bold tracking-tight mb-5 leading-tight">
                Kuyucu{" "}
                <span className="text-md-primary">Auth</span>
              </h1>

              <p className="text-base sm:text-lg leading-relaxed opacity-90 max-w-2xl mx-auto mb-5">
                Kuyucu Auth is the single, secure sign-in system shared by all applications built by Kerem Kuyucu.
                One account gives you seamless access across all apps.
              </p>

              <p className="text-xs sm:text-sm opacity-75">
                By signing in, you agree to our shared{" "}
                <Link
                  href="/auth/en/tos"
                  className="font-bold text-md-primary hover:underline"
                >
                  Terms of Service
                </Link>{" "}
                and{" "}
                <Link
                  href="/auth/en/privacy"
                  className="font-bold text-md-primary hover:underline"
                >
                  Privacy Policy
                </Link>
                .
              </p>
            </div>
          </section>

          {/* Apps */}
          <section className="px-4 sm:px-6 lg:px-8 py-6">
            <div className="max-w-4xl mx-auto">
              <div className="mb-6">
                <h2 className="text-2xl sm:text-3xl font-bold tracking-tight text-md-on-surface mb-1.5">
                  Applications using this auth service
                </h2>
                <p className="text-sm sm:text-base text-md-on-surface-variant">
                  Click any application to launch it on Android or open the web version.
                </p>
              </div>
              <AuthAppCards />
            </div>
          </section>

          <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8">
            <WavyDivider />
          </div>

          {/* Legal Links */}
          <section className="px-4 sm:px-6 lg:px-8 pt-6 pb-12">
            <div className="max-w-4xl mx-auto rounded-[28px] bg-md-surface-container p-6 sm:p-8">
              <h2 className="text-lg sm:text-xl font-bold text-md-on-surface mb-5">
                Legal &amp; Policies
              </h2>
              <div className="flex flex-wrap gap-3">
                <Link
                  href="/auth/en/privacy"
                  className="inline-flex items-center gap-2 h-11 px-5 rounded-full bg-md-surface-container-high hover:bg-md-secondary-container text-md-on-surface hover:text-md-on-secondary-container text-sm font-medium m3-shape-transition press"
                >
                  <span>Privacy Policy</span>
                  <ArrowRight className="w-4 h-4" aria-hidden="true" />
                </Link>
                <Link
                  href="/auth/en/tos"
                  className="inline-flex items-center gap-2 h-11 px-5 rounded-full bg-md-surface-container-high hover:bg-md-secondary-container text-md-on-surface hover:text-md-on-secondary-container text-sm font-medium m3-shape-transition press"
                >
                  <span>Terms of Service</span>
                  <ArrowRight className="w-4 h-4" aria-hidden="true" />
                </Link>
                <Link
                  href="/auth/en/delete-account"
                  className="inline-flex items-center gap-2 h-11 px-5 rounded-full bg-md-surface-container-high hover:bg-md-error-container text-md-error hover:text-md-on-error-container text-sm font-medium m3-shape-transition press"
                >
                  <span>Delete Account</span>
                  <ArrowRight className="w-4 h-4" aria-hidden="true" />
                </Link>
              </div>

              <div className="mt-6 pt-5 border-t border-md-outline-variant/40">
                <p className="text-sm text-md-on-surface-variant">
                  Questions? Contact us at{" "}
                  <a
                    href="mailto:help@kuyucu.dev"
                    className="font-bold text-md-primary hover:underline"
                  >
                    help@kuyucu.dev
                  </a>
                </p>
              </div>
            </div>
          </section>
        </main>

        <FooterComponent />
      </div>
    </div>
  );
}
