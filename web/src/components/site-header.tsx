import { Link } from "@tanstack/react-router";
import type { ReactNode } from "react";

import { Select, SelectContent, SelectItem, SelectTrigger } from "#/components/ui/select.tsx";
import {
  isLanguage,
  languages,
  type CharacterIndexSearch,
  type Language,
} from "#/lib/characters.ts";

type SiteHeaderProps = {
  language: Language;
  onLanguageChange: (language: Language) => void;
  homeSearch?: CharacterIndexSearch;
};

export function StorybookLayout({
  children,
  ...header
}: SiteHeaderProps & { children: ReactNode }) {
  return (
    <div className="storybook-canvas min-h-dvh bg-card text-foreground">
      <SiteHeader {...header} />
      <main className="relative mx-auto w-full max-w-7xl px-4 py-5 sm:px-8 sm:py-8 lg:px-10">
        {children}
      </main>
    </div>
  );
}

function SiteHeader({
  language,
  onLanguageChange,
  homeSearch = { lang: language, q: "", sort: "id" },
}: SiteHeaderProps) {
  const selectedLanguage =
    languages.find((option) => option.value === language)?.label ?? "English";

  return (
    <header className="relative z-20 border-b border-border/75 bg-card/70 text-foreground">
      <div className="mx-auto flex min-h-16 w-full max-w-7xl items-center gap-4 px-4 sm:gap-8 sm:px-8 lg:px-10">
        <Link
          className="font-display text-4xl leading-none font-medium text-primary transition-colors hover:text-foreground focus-visible:outline-2 focus-visible:outline-offset-4"
          to="/"
          search={homeSearch}
          aria-label="Vivere home"
        >
          Vivere
        </Link>
        <nav
          className="hidden items-center font-display text-lg sm:flex"
          aria-label="Collection sections"
        >
          <Link
            className="text-primary underline-offset-4 hover:underline focus-visible:outline-2 focus-visible:outline-offset-4"
            to="/"
            search={homeSearch}
          >
            Characters
          </Link>
        </nav>
        <div className="ml-auto">
          <Select
            value={language}
            onValueChange={(value) => {
              if (isLanguage(value)) onLanguageChange(value);
            }}
          >
            <SelectTrigger
              className="w-32 border-border/75 bg-card/70 text-sm text-foreground shadow-none"
              aria-label="Language"
            >
              <span>{selectedLanguage}</span>
            </SelectTrigger>
            <SelectContent align="end">
              {languages.map((option) => (
                <SelectItem key={option.value} value={option.value}>
                  {option.label}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>
      </div>
    </header>
  );
}
