import Link from "next/link";
import type { Metadata } from "next";
import { ArrowLeft } from "lucide-react";
import Navbar from "@/app/components/layout/Navbar";
import FooterComponent from "@/app/components/layout/Footer";
import { ScallopedBadge } from "@/app/components/layout/M3Shapes";

export const metadata: Metadata = {
  title: "404 — Page Not Found | Kerem Kuyucu",
  description: "The page you are looking for does not exist or has been moved.",
  robots: {
    index: false,
    follow: true,
  },
};

export default function NotFound() {
  return (
    <div className="min-h-screen bg-md-surface text-md-on-surface">
      <Navbar />

      <div className="md:pl-[88px] flex flex-col min-h-screen">
        <main className="flex-1 flex items-center justify-center px-4 sm:px-6 py-20">
          <div className="max-w-md w-full rounded-[32px] bg-md-surface-container p-8 sm:p-10 text-center">
            <ScallopedBadge className="w-20 h-20 text-md-primary-container mx-auto mb-5">
              <span className="text-xl font-bold text-md-on-primary-container">
                404
              </span>
            </ScallopedBadge>

            <h1 className="text-2xl sm:text-3xl font-bold text-md-on-surface">
              Page not found
            </h1>
            <p className="mt-2.5 text-sm text-md-on-surface-variant leading-relaxed">
              The page you requested does not exist or was moved. / Aradığınız sayfa
              bulunamadı veya taşındı.
            </p>

            <div className="mt-7 inline-flex items-center gap-[2px]">
              <Link
                href="/"
                className="inline-flex items-center gap-2 h-11 pl-5 pr-4 rounded-l-full rounded-r-[8px] hover:rounded-full m3-shape-transition press bg-md-primary text-md-on-primary text-sm font-medium"
              >
                <ArrowLeft className="w-4 h-4" aria-hidden="true" />
                <span>Home</span>
              </Link>

              <Link
                href="/tr"
                className="inline-flex items-center gap-2 h-11 pl-4 pr-5 rounded-l-[8px] rounded-r-full hover:rounded-full m3-shape-transition press bg-md-primary text-md-on-primary text-sm font-medium"
              >
                <span>Ana Sayfa</span>
              </Link>
            </div>
          </div>
        </main>

        <FooterComponent />
      </div>
    </div>
  );
}
