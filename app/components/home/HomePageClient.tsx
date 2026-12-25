import React from "react";
import Navbar from "@/app/components/layout/Navbar";
import FooterComponent from "@/app/components/layout/Footer";
import HeroSection from "@/app/components/home/HeroSection";
import ProjectsSection from "@/app/components/home/ProjectsSection";
import AboutSection from "@/app/components/home/AboutSection";
import ContactSection from "@/app/components/home/ContactSection";
import { WavyDivider } from "@/app/components/layout/M3Shapes";
import { Language } from "@/app/data/translations";

interface HomePageClientProps {
  lang?: Language;
}

export default function HomePageClient({ lang = "en" }: HomePageClientProps) {
  return (
    <div className="min-h-screen bg-md-surface text-md-on-surface">
      <Navbar />
      <div className="md:pl-[88px] flex flex-col min-h-screen">
        <main className="flex-1">
          <HeroSection lang={lang} />
          <ProjectsSection lang={lang} />
          <AboutSection lang={lang} />
          <div className="max-w-[1320px] mx-auto px-4 sm:px-6 lg:px-8">
            <WavyDivider />
          </div>
          <ContactSection lang={lang} />
        </main>
        <FooterComponent />
      </div>
    </div>
  );
}
