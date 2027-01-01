"use client";

import React, { useState } from "react";
import Link from "next/link";
import {
  AlertCircle,
  ArrowUpRight,
  Check,
  CheckCircle2,
  Clock,
  Copy,
  Loader2,
  Mail,
  Send,
} from "lucide-react";
import { CONTACT_EMAIL, socialLinks } from "@/app/components/layout/Footer";
import { translations, Language } from "@/app/data/translations";

interface ContactSectionProps {
  lang?: Language;
}

const ContactSection: React.FC<ContactSectionProps> = ({ lang = "en" }) => {
  const [formData, setFormData] = useState({
    name: "",
    email: "",
    subject: "",
    message: "",
    website_url: "",
  });
  const [status, setStatus] = useState<"idle" | "loading" | "success" | "error">(
    "idle"
  );
  const [errorMessage, setErrorMessage] = useState("");
  const [copied, setCopied] = useState(false);

  const t = translations[lang].contact;

  const handleCopyEmail = async () => {
    try {
      await navigator.clipboard.writeText(CONTACT_EMAIL);
    } catch {
      const textarea = document.createElement("textarea");
      textarea.value = CONTACT_EMAIL;
      textarea.style.position = "fixed";
      textarea.style.opacity = "0";
      document.body.appendChild(textarea);
      textarea.select();
      document.execCommand("copy");
      document.body.removeChild(textarea);
    }
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  const handleChange = (
    e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>
  ) => {
    setFormData((prev) => ({ ...prev, [e.target.name]: e.target.value }));
    if (status === "error") setStatus("idle");
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setStatus("loading");
    setErrorMessage("");

    if (
      !formData.name.trim() ||
      !formData.email.trim() ||
      !formData.subject.trim() ||
      !formData.message.trim()
    ) {
      setStatus("error");
      setErrorMessage(t.fillAllFields);
      return;
    }

    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!emailRegex.test(formData.email)) {
      setStatus("error");
      setErrorMessage(t.invalidEmail);
      return;
    }

    try {
      const res = await fetch("/api/contact", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          ...formData,
          userAgent: navigator.userAgent,
        }),
      });

      if (res.ok) {
        setStatus("success");
        setFormData({
          name: "",
          email: "",
          subject: "",
          message: "",
          website_url: "",
        });
      } else {
        const data = await res.json();
        setStatus("error");
        setErrorMessage(data.error || t.sendError);
      }
    } catch {
      setStatus("error");
      setErrorMessage(t.connectionError);
    }
  };

  // True Material Design 3 Outlined Text Field classes (floating notch label)
  const fieldInputClass =
    "peer w-full px-4 pt-4 pb-3.5 rounded-[14px] bg-transparent border border-md-outline text-sm text-md-on-surface placeholder-transparent focus:outline-none focus:border-2 focus:border-md-primary transition-colors";
  const fieldLabelClass =
    "pointer-events-none absolute left-3 -top-2.5 px-1.5 bg-md-surface-container text-xs font-medium text-md-on-surface-variant transition-all peer-placeholder-shown:top-3.5 peer-placeholder-shown:text-sm peer-placeholder-shown:text-md-on-surface-variant/80 peer-focus:-top-2.5 peer-focus:text-xs peer-focus:text-md-primary";

  const otherLinks = socialLinks.filter(
    (link) => !("isMailto" in link && link.isMailto)
  );

  return (
    <section id="contact" className="px-4 sm:px-6 lg:px-8 py-6 sm:py-8">
      <div className="max-w-[1320px] mx-auto">
        <div className="mb-6">
          <h2 className="text-3xl sm:text-4xl font-bold tracking-tight text-md-on-surface">
            {t.sectionTitle}
          </h2>
          <p className="mt-1.5 text-sm sm:text-base text-md-on-surface-variant">
            {t.sectionSubtitle}
          </p>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-4">
          {/* Left: M3 Floating-Label Form Card */}
          <div className="lg:col-span-7 rounded-[28px] bg-md-surface-container p-6 sm:p-8">
            {status === "success" ? (
              <div className="sent-in py-12 text-center">
                <div className="sent-in-icon inline-flex items-center justify-center w-14 h-14 rounded-full bg-md-primary-container text-md-on-primary-container mb-4">
                  <CheckCircle2 className="w-7 h-7" aria-hidden="true" />
                </div>
                <h3 className="text-xl font-bold text-md-on-surface">
                  {t.successTitle}
                </h3>
                <p className="mt-2 text-sm text-md-on-surface-variant">
                  {t.successSubtitle}
                </p>
                <button
                  type="button"
                  onClick={() => setStatus("idle")}
                  className="mt-6 inline-flex items-center justify-center h-11 px-6 rounded-full bg-md-secondary-container text-md-on-secondary-container text-sm font-medium hover:opacity-90 press cursor-pointer"
                >
                  {t.sendNewMessage}
                </button>
              </div>
            ) : (
              <form onSubmit={handleSubmit} className="space-y-5">
                <h3 className="text-lg font-bold text-md-on-surface">
                  {t.formTitle}
                </h3>

                {/* Honeypot */}
                <div className="hidden" aria-hidden="true">
                  <input
                    type="text"
                    name="website_url"
                    value={formData.website_url}
                    onChange={handleChange}
                    tabIndex={-1}
                    autoComplete="off"
                  />
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div className="relative">
                    <input
                      id="contact-name"
                      type="text"
                      name="name"
                      placeholder=" "
                      value={formData.name}
                      onChange={handleChange}
                      className={fieldInputClass}
                      required
                    />
                    <label htmlFor="contact-name" className={fieldLabelClass}>
                      {t.nameLabel}
                    </label>
                  </div>

                  <div className="relative">
                    <input
                      id="contact-email"
                      type="email"
                      name="email"
                      placeholder=" "
                      value={formData.email}
                      onChange={handleChange}
                      className={fieldInputClass}
                      required
                    />
                    <label htmlFor="contact-email" className={fieldLabelClass}>
                      {t.emailLabel}
                    </label>
                  </div>
                </div>

                <div className="relative">
                  <input
                    id="contact-subject"
                    type="text"
                    name="subject"
                    placeholder=" "
                    value={formData.subject}
                    onChange={handleChange}
                    className={fieldInputClass}
                    required
                  />
                  <label htmlFor="contact-subject" className={fieldLabelClass}>
                    {t.subjectLabel}
                  </label>
                </div>

                <div className="relative">
                  <textarea
                    id="contact-message"
                    name="message"
                    placeholder=" "
                    value={formData.message}
                    onChange={handleChange}
                    rows={4}
                    className={`${fieldInputClass} resize-none`}
                    required
                  />
                  <label htmlFor="contact-message" className={fieldLabelClass}>
                    {t.messageLabel}
                  </label>
                </div>

                {status === "error" && (
                  <div className="flex items-center gap-2 px-4 py-3 rounded-[16px] bg-md-error-container text-md-on-error-container text-sm font-medium">
                    <AlertCircle className="w-4 h-4 shrink-0" aria-hidden="true" />
                    <span>{errorMessage}</span>
                  </div>
                )}

                <p className="text-xs text-md-on-surface-variant">
                  {t.privacyNotice}{" "}
                  <Link
                    href={`/auth/${lang}/privacy#kuyucu-dev`}
                    className="font-medium text-md-primary hover:underline"
                  >
                    {t.privacyLink}
                  </Link>
                </p>

                <button
                  type="submit"
                  disabled={status === "loading"}
                  className="inline-flex items-center justify-center gap-2 h-12 px-7 rounded-full bg-md-primary text-md-on-primary text-sm font-medium hover:opacity-92 disabled:opacity-50 press cursor-pointer"
                >
                  {status === "loading" ? (
                    <>
                      <Loader2 className="w-4 h-4 animate-spin" aria-hidden="true" />
                      <span>{t.submittingButton}</span>
                    </>
                  ) : (
                    <>
                      <Send className="w-4 h-4" aria-hidden="true" />
                      <span>{t.submitButton}</span>
                    </>
                  )}
                </button>
              </form>
            )}
          </div>

          {/* Right: Direct Links & Email Split Button */}
          <div className="lg:col-span-5 rounded-[28px] bg-md-surface-container p-6 sm:p-8 flex flex-col justify-between gap-5">
            <div>
              <h3 className="text-lg font-bold text-md-on-surface mb-4">
                {t.channelsTitle}
              </h3>

              {/* Email M3 Split Button */}
              <div className="flex items-center gap-[2px] mb-4">
                <a
                  href={`mailto:${CONTACT_EMAIL}`}
                  className="flex-1 min-w-0 inline-flex items-center gap-2.5 h-12 px-4 rounded-l-pill rounded-r-[8px] hover:rounded-pill m3-shape-transition press bg-md-primary-container text-md-on-primary-container text-sm font-medium"
                >
                  <Mail className="w-4 h-4 shrink-0" aria-hidden="true" />
                  <span className="truncate">{CONTACT_EMAIL}</span>
                </a>
                <button
                  type="button"
                  onClick={handleCopyEmail}
                  aria-label={t.copyEmail}
                  className="shrink-0 inline-flex items-center gap-1.5 h-12 px-4 rounded-l-[8px] rounded-r-pill hover:rounded-pill m3-shape-transition press bg-md-primary-container text-md-on-primary-container text-xs sm:text-sm font-medium cursor-pointer"
                >
                  {copied ? (
                    <>
                      <Check className="w-4 h-4" aria-hidden="true" />
                      <span>{t.copied}</span>
                    </>
                  ) : (
                    <>
                      <Copy className="w-4 h-4" aria-hidden="true" />
                      <span>{t.copyEmail}</span>
                    </>
                  )}
                </button>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-1 gap-2.5">
                {otherLinks.map((link) => {
                  const subtitle =
                    link.id === "discord"
                      ? t.directMessage
                      : link.id === "signal"
                      ? t.encryptedMessaging
                      : link.handle;

                  return (
                    <a
                      key={link.id}
                      href={link.href}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="group rounded-[20px] bg-md-surface-container-high hover:bg-md-surface-container-highest px-4 py-3.5 flex items-center justify-between gap-3 transition-colors"
                    >
                      <div className="min-w-0">
                        <p className="text-sm font-bold text-md-on-surface group-hover:text-md-primary transition-colors">
                          {link.label}
                        </p>
                        <p className="text-xs text-md-on-surface-variant truncate">
                          {subtitle}
                        </p>
                      </div>
                      <ArrowUpRight
                        className="w-4 h-4 text-md-on-surface-variant group-hover:text-md-primary shrink-0 transition-colors"
                        aria-hidden="true"
                      />
                    </a>
                  );
                })}
              </div>
            </div>

            <div className="rounded-[20px] bg-md-surface-container-high px-4 py-3 flex items-center gap-2.5 text-xs text-md-on-surface-variant">
              <Clock className="w-4 h-4 text-md-primary shrink-0" aria-hidden="true" />
              <span>{t.timezoneNote}</span>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
};

export default ContactSection;
