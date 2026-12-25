import React from "react";
import { Award, GraduationCap } from "lucide-react";
import { translations, Language } from "@/app/data/translations";
import { skills } from "@/app/data/skills";
import { ScallopedBadge } from "@/app/components/layout/M3Shapes";

interface AboutSectionProps {
  lang?: Language;
}

const AboutSection: React.FC<AboutSectionProps> = ({ lang = "en" }) => {
  const t = translations[lang].about;

  return (
    <section id="about" className="px-4 sm:px-6 lg:px-8 py-6 sm:py-8">
      <div className="max-w-[1320px] mx-auto">
        <div className="mb-6">
          <h2 className="text-3xl sm:text-4xl font-bold tracking-tight text-md-on-surface">
            {t.sectionTitle}
          </h2>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-4">
          {/* Left: Bio + Education (Borderless M3 Filled Surface) */}
          <div className="lg:col-span-7 rounded-[28px] bg-md-surface-container p-6 sm:p-8 flex flex-col justify-between">
            <p className="text-base sm:text-lg text-md-on-surface leading-relaxed">
              {t.bio}
            </p>

            <div className="mt-7">
              <div className="flex items-center gap-2 mb-4">
                <GraduationCap className="w-5 h-5 text-md-primary" aria-hidden="true" />
                <h3 className="text-base font-bold text-md-on-surface">
                  {t.educationTitle}
                </h3>
              </div>

              <div className="grid grid-cols-1 gap-3">
                {t.educationList.map((edu) => (
                  <div
                    key={edu.school}
                    className="rounded-[20px] bg-md-surface-container-high p-4 sm:p-5"
                  >
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <h4 className="font-bold text-md-on-surface text-sm sm:text-base">
                        {edu.school}
                      </h4>
                      <span className="px-2.5 py-0.5 rounded-full bg-md-surface-container text-xs font-medium text-md-on-surface-variant">
                        {edu.period}
                      </span>
                    </div>
                    <div className="mt-1.5 flex flex-wrap items-center gap-2 text-xs sm:text-sm text-md-on-surface-variant">
                      <span>{edu.department}</span>
                      {edu.current && (
                        <span className="px-2.5 py-0.5 rounded-full text-[11px] font-bold bg-md-primary-container text-md-on-primary-container">
                          {t.currentBadge}
                        </span>
                      )}
                    </div>
                    <p className="mt-1.5 text-xs sm:text-sm text-md-on-surface-variant/90 leading-relaxed">
                      {edu.description}
                    </p>
                  </div>
                ))}
              </div>
            </div>
          </div>

          {/* Right: Recognition Highlight + Icon Tech Stack */}
          <div className="lg:col-span-5 flex flex-col gap-4">
            <div className="flex-1 rounded-[28px] bg-md-board text-md-board-on p-6 sm:p-8 flex flex-col-reverse justify-between gap-8">
              <div>
                <p className="text-sm font-semibold text-md-board-live">
                  {t.achievementLabel}
                </p>
                <p className="mt-2 text-3xl sm:text-4xl font-extrabold tracking-tight leading-[1.08] text-balance">
                  {t.achievementValue}
                </p>
                <p className="mt-3 text-sm sm:text-base text-md-board-muted leading-relaxed">
                  {t.achievementDetail}
                </p>
              </div>

              <ScallopedBadge className="w-20 h-20 text-md-board-live">
                <Award className="w-9 h-9 text-md-board-live-on" aria-hidden="true" />
              </ScallopedBadge>
            </div>

            <div className="rounded-[28px] bg-md-surface-container p-6 sm:p-7">
              <h3 className="text-base font-bold text-md-on-surface mb-4">
                {t.skillsTitle}
              </h3>

              <div className="flex flex-wrap gap-2">
                {skills.map(({ name, icon: Icon }) => (
                  <span
                    key={name}
                    className="inline-flex items-center gap-2 h-10 px-4 rounded-full bg-md-surface-container-high hover:bg-md-secondary-container text-md-on-surface hover:text-md-on-secondary-container text-sm font-medium transition-colors"
                  >
                    <Icon className="w-4 h-4 text-md-primary shrink-0" aria-hidden="true" />
                    <span>{name}</span>
                  </span>
                ))}
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
};

export default AboutSection;
