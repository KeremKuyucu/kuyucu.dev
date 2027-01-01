import Link from "next/link";
import { notFound } from "next/navigation";
import type { Metadata } from "next";
import { AlertTriangle, ArrowLeft } from "lucide-react";
import Navbar from "@/app/components/layout/Navbar";
import FooterComponent from "@/app/components/layout/Footer";
import AccountDeletionPanel from "@/app/components/auth/AccountDeletionPanel";
import AuthLangDropdown from "@/app/components/auth/AuthLangDropdown";
import { accountDeletionContent } from "@/app/data/account-deletion-content";
import {
  parseAuthSlug,
  getAllAuthSlugs,
  authContent,
  AuthLang,
  PrivacyContent,
  TosContent,
  DeleteAccountContent,
} from "@/app/data/auth-content";
import { privacyApps } from "@/app/data/privacy-apps";
import { buildAuthDocMetadata } from "@/lib/seo";

interface PageProps {
  params: Promise<{ slug: string[] }>;
}

export async function generateStaticParams() {
  return getAllAuthSlugs();
}

export async function generateMetadata({ params }: PageProps): Promise<Metadata> {
  const { slug } = await params;
  const parsed = parseAuthSlug(slug);
  if (!parsed) return { title: "Page Not Found" };

  const contentMap = authContent[parsed.pageSlug];
  const doc = contentMap ? contentMap[parsed.lang] : null;
  if (!doc) return { title: "Page Not Found" };

  return buildAuthDocMetadata(
    parsed.lang,
    parsed.pageSlug,
    doc.metadata.title,
    doc.metadata.description
  );
}

export default async function DynamicAuthPage({ params }: PageProps) {
  const { slug } = await params;
  const parsed = parseAuthSlug(slug);

  if (!parsed) {
    notFound();
  }

  const { lang, pageSlug } = parsed;

  return (
    <div className="min-h-screen bg-md-surface text-md-on-surface">
      <Navbar showLangSwitcher={false} />

      <div className="md:pl-[88px] flex flex-col min-h-screen">
        <main className="flex-1">
          <section className="px-4 sm:px-6 lg:px-8 pt-8 sm:pt-12 pb-16">
            <div className="max-w-4xl mx-auto">
              <Link
                href="/auth"
                className="inline-flex items-center gap-2 h-9 px-4 mb-5 rounded-full bg-md-surface-container hover:bg-md-secondary-container text-md-on-surface-variant hover:text-md-on-secondary-container text-sm font-medium m3-shape-transition press"
              >
                <ArrowLeft className="w-4 h-4" aria-hidden="true" />
                <span>Kuyucu Auth</span>
              </Link>

              <article className="bg-md-surface-container rounded-[32px] p-6 sm:p-10 md:p-12">
                {/* Header */}
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-4">
                  <h1 className="text-3xl md:text-4xl font-bold tracking-tight text-md-on-surface">
                    {pageSlug === "privacy" && authContent.privacy[lang].title}
                    {pageSlug === "tos" && authContent.tos[lang].title}
                    {pageSlug === "delete-account" && authContent["delete-account"][lang].title}
                  </h1>

                  {/* Language Switcher */}
                  <AuthLangDropdown currentLang={lang} pageSlug={pageSlug} />
                </div>

                <p className="text-sm text-md-on-surface-variant mb-8 pb-6 border-b border-md-outline-variant/40">
                  {pageSlug === "privacy" && authContent.privacy[lang].lastUpdated}
                  {pageSlug === "tos" && authContent.tos[lang].lastUpdated}
                  {pageSlug === "delete-account" && authContent["delete-account"][lang].lastUpdated}
                </p>

                {/* Document Content */}
                <div className="space-y-8 text-md-on-surface/90 leading-relaxed">
                  {pageSlug === "privacy" && (
                    <PrivacyView content={authContent.privacy[lang]} lang={lang} />
                  )}
                  {pageSlug === "tos" && (
                    <TosView content={authContent.tos[lang]} lang={lang} />
                  )}
                  {pageSlug === "delete-account" && (
                    <DeleteAccountView content={authContent["delete-account"][lang]} lang={lang} />
                  )}
                </div>
              </article>
            </div>
          </section>
        </main>

        <FooterComponent />
      </div>
    </div>
  );
}

function PrivacyView({
  content,
  lang,
}: {
  content: PrivacyContent;
  lang: AuthLang;
}) {
  const { sections } = content;
  const { jumpLabel, intro: appsIntro, apps } = privacyApps[lang];

  return (
    <>
      {content.intro.map((p, i) => (
        <p key={i}>{p}</p>
      ))}

      <nav aria-label={jumpLabel} className="flex flex-wrap items-center gap-2">
        <span className="text-sm text-md-on-surface-variant mr-1">{jumpLabel}</span>
        {apps.map((app) => (
          <a
            key={app.id}
            href={`#${app.id}`}
            className="inline-flex items-center h-10 px-4 rounded-full bg-md-surface-container-high hover:bg-md-secondary-container text-md-on-surface hover:text-md-on-secondary-container text-sm font-medium press"
          >
            {app.title}
          </a>
        ))}
      </nav>

      {/* Section 1 */}
      <div>
        <h2 className="text-xl font-bold mb-3 text-md-on-surface">
          {sections.section1.title}
        </h2>
        <p className="mb-3">{sections.section1.intro}</p>
        <ul className="list-disc pl-6 space-y-2">
          {sections.section1.googleItems.map((item, i) => (
            <li key={i}>
              <strong className="text-md-on-surface">{item.label}</strong> {item.text}
            </li>
          ))}
        </ul>
        <p className="mt-3">{sections.section1.passwordNotice}</p>
        <p className="mt-3">{sections.section1.telemetryNotice}</p>
        <ul className="list-disc pl-6 space-y-2 mt-2">
          {sections.section1.telemetryItems.map((item, i) => (
            <li key={i}>
              <strong className="text-md-on-surface">{item.label}</strong> {item.text}
            </li>
          ))}
        </ul>
        <p className="mt-3">{sections.section1.featureNotice}</p>
        <ul className="list-disc pl-6 space-y-2 mt-2">
          {sections.section1.featureItems.map((item, i) => (
            <li key={i}>
              <strong className="text-md-on-surface">{item.label}</strong> {item.text}
            </li>
          ))}
        </ul>
        <p className="mt-3">{appsIntro}</p>
        {apps.map((app) => (
          <section key={app.id} id={app.id} className="mt-6">
            <h3 className="text-lg font-bold mb-2 text-md-on-surface">{app.title}</h3>
            <ul className="list-disc pl-6 space-y-2">
              {app.items.map((item) => (
                <li key={item.label}>
                  <strong className="text-md-on-surface">{item.label}</strong> {item.text}
                </li>
              ))}
            </ul>
          </section>
        ))}
      </div>

      {/* Section 2 */}
      <div>
        <h2 className="text-xl font-bold mb-3 text-md-on-surface">
          {sections.section2.title}
        </h2>
        <ul className="list-disc pl-6 space-y-2">
          {sections.section2.items.map((item, i) => (
            <li key={i}>
              {item.text}{" "}
              <span className="text-md-on-surface-variant text-sm">
                ({item.legalBasis})
              </span>
            </li>
          ))}
        </ul>
      </div>

      {/* Section 3 */}
      <div>
        <h2 className="text-xl font-bold mb-3 text-md-on-surface">
          {sections.section3.title}
        </h2>
        {sections.section3.paragraphs.map((p, i) => (
          <p key={i} className={i < sections.section3.paragraphs.length - 1 ? "mb-3" : ""}>
            {p}
          </p>
        ))}
      </div>

      {/* Section 4 */}
      <div>
        <h2 className="text-xl font-bold mb-3 text-md-on-surface">
          {sections.section4.title}
        </h2>
        <p className="mb-3">{sections.section4.intro}</p>
        <ul className="list-disc pl-6 space-y-2">
          {sections.section4.providers.map((prov, i) => (
            <li key={i}>
              <a
                href={prov.url}
                target="_blank"
                rel="noopener noreferrer"
                className="font-medium text-md-primary hover:underline"
              >
                {prov.name}
              </a>{" "}
              – {prov.description}{" "}
              <span className="text-md-on-surface-variant text-sm">
                ({prov.role})
              </span>
              {prov.extraNotice && (
                <>
                  {" "}
                  {prov.extraNotice.text}
                  <a
                    href={prov.extraNotice.url}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="font-medium text-md-primary hover:underline"
                  >
                    {prov.extraNotice.linkText}
                  </a>
                  {prov.extraNotice.suffix}
                </>
              )}
            </li>
          ))}
        </ul>
      </div>

      {/* Section 5 */}
      <div>
        <h2 className="text-xl font-bold mb-3 text-md-on-surface">
          {sections.section5.title}
        </h2>
        <p>{sections.section5.intro}</p>
        <ul className="list-disc pl-6 space-y-2 mt-3">
          {sections.section5.items.map((item, i) => (
            <li key={i}>{item}</li>
          ))}
        </ul>
      </div>

      {/* Section 6 */}
      <div>
        <h2 className="text-xl font-bold mb-3 text-md-on-surface">
          {sections.section6.title}
        </h2>
        <p>{sections.section6.text}</p>
      </div>

      {/* Section 7 */}
      <div>
        <h2 className="text-xl font-bold mb-3 text-md-on-surface">
          {sections.section7.title}
        </h2>
        {sections.section7.paragraphs.map((p, i) => (
          <p key={i} className="mb-3">
            {p}
          </p>
        ))}
        <p>
          {sections.section7.contact.prefix}
          <a
            href={`mailto:${sections.section7.contact.email}`}
            className="font-medium text-md-primary hover:underline"
          >
            {sections.section7.contact.email}
          </a>
          {sections.section7.contact.suffix}
        </p>
      </div>

      {/* Section 8 */}
      <div>
        <h2 className="text-xl font-bold mb-3 text-md-on-surface">
          {sections.section8.title}
        </h2>
        <p className="mb-3">{sections.section8.intro}</p>
        <ul className="list-disc pl-6 space-y-2">
          {sections.section8.rights.map((r, i) => (
            <li key={i}>
              {r.text}
              {r.link && (
                <>
                  <Link
                    href={`/auth/${lang}/delete-account`}
                    className="font-medium text-md-primary hover:underline"
                  >
                    {r.link.label}
                  </Link>
                  {r.link.suffix}
                </>
              )}
            </li>
          ))}
        </ul>
        <p className="mt-3">{sections.section8.notice}</p>
      </div>

      {/* Section 9 */}
      <div>
        <h2 className="text-xl font-bold mb-3 text-md-on-surface">
          {sections.section9.title}
        </h2>
        <p>{sections.section9.text}</p>
      </div>

      {/* Section 10 */}
      <div>
        <h2 className="text-xl font-bold mb-3 text-md-on-surface">
          {sections.section10.title}
        </h2>
        <p>
          {sections.section10.text}
          <a
            href={`mailto:${sections.section10.email}`}
            className="font-medium text-md-primary hover:underline"
          >
            {sections.section10.email}
          </a>
          .
        </p>
      </div>
    </>
  );
}

function TosView({ content, lang }: { content: TosContent; lang: AuthLang }) {
  const { sections } = content;

  return (
    <>
      <p>{content.intro}</p>

      {/* Section 1 */}
      <div>
        <h2 className="text-xl font-bold mb-3 text-md-on-surface">
          {sections.section1.title}
        </h2>
        <p>{sections.section1.text}</p>
      </div>

      {/* Section 2 */}
      <div>
        <h2 className="text-xl font-bold mb-3 text-md-on-surface">
          {sections.section2.title}
        </h2>
        <p className="mb-3">{sections.section2.intro}</p>
        <ul className="list-disc pl-6 space-y-2">
          {sections.section2.items.map((item, i) => (
            <li key={i}>
              {item.text}
              {item.emailLink && (
                <a
                  href={`mailto:${item.emailLink.email}`}
                  className="font-medium text-md-primary hover:underline"
                >
                  {item.emailLink.email}
                </a>
              )}
              {item.emailLink?.suffix}
            </li>
          ))}
        </ul>
      </div>

      {/* Section 3 */}
      <div>
        <h2 className="text-xl font-bold mb-3 text-md-on-surface">
          {sections.section3.title}
        </h2>
        <p className="mb-3">{sections.section3.intro}</p>
        <ul className="list-disc pl-6 space-y-2">
          {sections.section3.items.map((item, i) => (
            <li key={i}>{item}</li>
          ))}
        </ul>
      </div>

      {/* Section 4 */}
      <div>
        <h2 className="text-xl font-bold mb-3 text-md-on-surface">
          {sections.section4.title}
        </h2>
        <p>{sections.section4.text}</p>
      </div>

      {/* Section 5 */}
      <div>
        <h2 className="text-xl font-bold mb-3 text-md-on-surface">
          {sections.section5.title}
        </h2>
        <p className="mb-3">{sections.section5.intro}</p>
        <ul className="list-disc pl-6 space-y-2">
          {sections.section5.items.map((item, i) => (
            <li key={i}>{item}</li>
          ))}
        </ul>
      </div>

      {/* Section 6 */}
      <div>
        <h2 className="text-xl font-bold mb-3 text-md-on-surface">
          {sections.section6.title}
        </h2>
        <p className="mb-3">{sections.section6.intro}</p>
        <ul className="list-disc pl-6 space-y-2">
          {sections.section6.items.map((item, i) => (
            <li key={i}>{item}</li>
          ))}
        </ul>
      </div>

      {/* Section 7 */}
      <div>
        <h2 className="text-xl font-bold mb-3 text-md-on-surface">
          {sections.section7.title}
        </h2>
        <p>
          {sections.section7.textBeforeEmail}
          <a
            href={`mailto:${sections.section7.email}`}
            className="font-medium text-md-primary hover:underline"
          >
            {sections.section7.email}
          </a>
          {sections.section7.textBetween}
          <Link
            href={`/auth/${lang}/delete-account`}
            className="font-medium text-md-primary hover:underline"
          >
            {sections.section7.deleteLinkText}
          </Link>
          {sections.section7.textAfterDeleteLink}
        </p>
      </div>

      {/* Section 8 */}
      <div>
        <h2 className="text-xl font-bold mb-3 text-md-on-surface">
          {sections.section8.title}
        </h2>
        {sections.section8.paragraphs.map((p, i) => (
          <p
            key={i}
            className={i < sections.section8.paragraphs.length - 1 ? "mb-3" : ""}
          >
            {p}
          </p>
        ))}
      </div>

      {/* Purchases and ads */}
      <div>
        <h2 className="text-xl font-bold mb-3 text-md-on-surface">
          {sections.purchases.title}
        </h2>
        {sections.purchases.paragraphs.map((p, i) => (
          <p
            key={i}
            className={i < sections.purchases.paragraphs.length - 1 ? "mb-3" : ""}
          >
            {p}
          </p>
        ))}
      </div>

      {/* Section 9 */}
      <div>
        <h2 className="text-xl font-bold mb-3 text-md-on-surface">
          {sections.section9.title}
        </h2>
        <p className="mb-3">
          {sections.section9.textBeforeLink}
          <Link
            href={`/auth/${lang}/privacy`}
            className="font-medium text-md-primary hover:underline"
          >
            {sections.section9.privacyLinkText}
          </Link>
          {sections.section9.textAfterLink}
        </p>
        <p>{sections.section9.paragraph2}</p>
      </div>

      {/* Section 10 */}
      <div>
        <h2 className="text-xl font-bold mb-3 text-md-on-surface">
          {sections.section10.title}
        </h2>
        <p>{sections.section10.text}</p>
      </div>

      {/* Section 11 */}
      <div>
        <h2 className="text-xl font-bold mb-3 text-md-on-surface">
          {sections.section11.title}
        </h2>
        <p>{sections.section11.text}</p>
      </div>

      {/* Section 12 */}
      <div>
        <h2 className="text-xl font-bold mb-3 text-md-on-surface">
          {sections.section12.title}
        </h2>
        <p>
          {sections.section12.textBeforeEmail}
          <a
            href={`mailto:${sections.section12.email}`}
            className="font-medium text-md-primary hover:underline"
          >
            {sections.section12.email}
          </a>
          {sections.section12.textAfterEmail}
        </p>
      </div>
    </>
  );
}

function DeleteAccountView({
  content,
  lang,
}: {
  content: DeleteAccountContent;
  lang: AuthLang;
}) {
  const { howTo, whatDeleted, processingTime, contact } = content;

  return (
    <>
      <p>{content.intro}</p>

      <AccountDeletionPanel strings={accountDeletionContent[lang]} />

      {/* E-mail fallback for users who cannot sign in */}
      <div>
        <h2 className="text-xl font-bold mb-3 text-md-on-surface">
          {howTo.title}
        </h2>
        <p className="mb-4">{howTo.intro}</p>
        <div className="bg-md-primary-container text-md-on-primary-container rounded-[24px] p-6 text-center">
          <p className="text-sm opacity-80 mb-2">
            {howTo.emailBoxTitle}
          </p>
          <a
            href={`mailto:${howTo.email}?subject=${encodeURIComponent(
              howTo.emailSubject
            )}`}
            className="text-lg md:text-xl font-bold hover:underline break-all"
          >
            {howTo.email}
          </a>
        </div>
        <div className="mt-4 flex items-start gap-3 bg-md-tertiary-container text-md-on-tertiary-container rounded-[20px] p-4">
          <AlertTriangle className="w-5 h-5 shrink-0 mt-0.5" aria-hidden="true" />
          <p className="text-sm">
            <strong>{howTo.warningTitle}</strong> {howTo.warningText}
          </p>
        </div>
      </div>

      {/* What data deleted */}
      <div>
        <h2 className="text-xl font-bold mb-3 text-md-on-surface">
          {whatDeleted.title}
        </h2>
        <p className="mb-3">{whatDeleted.intro}</p>
        <ul className="list-disc pl-6 space-y-2">
          {whatDeleted.items.map((item, i) => (
            <li key={i}>{item}</li>
          ))}
        </ul>
        <p className="mt-3">{whatDeleted.notice}</p>
      </div>

      {/* Processing Time */}
      <div>
        <h2 className="text-xl font-bold mb-3 text-md-on-surface">
          {processingTime.title}
        </h2>
        <p>{processingTime.text}</p>
      </div>

      {/* Contact */}
      <div>
        <h2 className="text-xl font-bold mb-3 text-md-on-surface">
          {contact.title}
        </h2>
        <p>
          {contact.textBeforeEmail}
          <a
            href={`mailto:${contact.email}`}
            className="font-medium text-md-primary hover:underline"
          >
            {contact.email}
          </a>
          {contact.textAfterEmail}
        </p>
      </div>
    </>
  );
}
