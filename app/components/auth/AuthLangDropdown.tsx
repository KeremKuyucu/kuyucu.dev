"use client";

import React, { useState, useRef, useEffect } from "react";
import Link from "next/link";
import { Check, ChevronDown, Globe } from "lucide-react";
import { AUTH_LANGUAGES, AuthLang, AuthPageSlug } from "@/app/data/auth-content";

interface AuthLangDropdownProps {
  currentLang: AuthLang;
  pageSlug: AuthPageSlug;
}

export default function AuthLangDropdown({
  currentLang,
  pageSlug,
}: AuthLangDropdownProps) {
  const [isOpen, setIsOpen] = useState(false);
  const dropdownRef = useRef<HTMLDivElement>(null);

  // Close dropdown when clicking outside
  useEffect(() => {
    function handleClickOutside(event: MouseEvent) {
      if (
        dropdownRef.current &&
        !dropdownRef.current.contains(event.target as Node)
      ) {
        setIsOpen(false);
      }
    }

    function handleKeyDown(event: KeyboardEvent) {
      if (event.key === "Escape") {
        setIsOpen(false);
      }
    }

    if (isOpen) {
      document.addEventListener("mousedown", handleClickOutside);
      document.addEventListener("keydown", handleKeyDown);
    }

    return () => {
      document.removeEventListener("mousedown", handleClickOutside);
      document.removeEventListener("keydown", handleKeyDown);
    };
  }, [isOpen]);

  const currentLabel = AUTH_LANGUAGES[currentLang] || "Language";

  return (
    <div className="relative self-start sm:self-auto" ref={dropdownRef}>
      <button
        type="button"
        onClick={() => setIsOpen((prev) => !prev)}
        className="inline-flex items-center gap-2 h-10 px-4 bg-md-surface-container-high hover:bg-md-secondary-container text-md-on-surface hover:text-md-on-secondary-container rounded-full text-sm font-medium m3-shape-transition press focus:outline-none focus:ring-2 focus:ring-md-primary/40 cursor-pointer"
        aria-haspopup="true"
        aria-expanded={isOpen}
      >
        <Globe className="w-4 h-4 text-md-primary" aria-hidden="true" />
        <span>{currentLabel}</span>
        <ChevronDown
          className={`w-4 h-4 text-md-on-surface-variant transition-transform duration-200 ${
            isOpen ? "rotate-180" : ""
          }`}
          aria-hidden="true"
        />
      </button>

      {isOpen && (
        <div className="absolute right-0 sm:right-0 left-0 sm:left-auto mt-2 w-48 bg-md-surface-container-high rounded-[20px] shadow-lg py-2 z-50 overflow-hidden animate-in fade-in zoom-in-95 duration-150">
          <div className="px-4 py-1.5 text-[11px] font-bold uppercase tracking-wider text-md-on-surface-variant border-b border-md-outline-variant/40 mb-1">
            Language / Dil
          </div>
          {(Object.keys(AUTH_LANGUAGES) as AuthLang[]).map((code) => {
            const isSelected = code === currentLang;
            const label = AUTH_LANGUAGES[code];

            return (
              <Link
                key={code}
                href={`/auth/${code}/${pageSlug}`}
                onClick={() => setIsOpen(false)}
                className={`flex items-center justify-between px-4 py-2 text-sm transition-colors ${
                  isSelected
                    ? "bg-md-secondary-container text-md-on-secondary-container font-bold"
                    : "text-md-on-surface hover:bg-md-surface-container-highest"
                }`}
              >
                <span>{label}</span>
                {isSelected && (
                  <Check className="w-4 h-4 shrink-0" aria-hidden="true" />
                )}
              </Link>
            );
          })}
        </div>
      )}
    </div>
  );
}
