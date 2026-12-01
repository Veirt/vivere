import { Link } from "@tanstack/react-router";

import { Select, SelectContent, SelectItem, SelectTrigger } from "#/components/ui/select.tsx";
import { isLanguage, languages, type Language } from "#/lib/characters.ts";

type SiteHeaderProps = {
  language: Language;
  onLanguageChange: (language: Language) => void;
};

export function SiteHeader({ language, onLanguageChange }: SiteHeaderProps) {
  const selectedLanguage =
    languages.find((option) => option.value === language)?.label ?? "English";

  return (
    <header className="relative z-20 flex min-h-16 items-center gap-4 border-b border-border/75 bg-card/72 px-5 py-3 text-foreground backdrop-blur-sm sm:gap-8 sm:px-9">
      <Link
        className="font-display text-4xl font-medium leading-none text-primary transition-colors hover:text-foreground"
        to="/"
        search={{ lang: language, q: "", sort: "id" }}
        aria-label="Vivere home"
      >
        Vivere
      </Link>

      <nav
        className="hidden items-center font-display text-lg text-muted-foreground sm:flex"
        aria-label="Collection sections"
      >
        <Link
          className="archive-nav-active pb-2 text-primary"
          to="/"
          search={{ lang: language, q: "", sort: "id" }}
        >
          Characters
        </Link>
      </nav>

      <div className="ml-auto">
        <span id="site-language-label" className="sr-only">
          Language
        </span>
        <Select
          value={language}
          onValueChange={(value) => {
            if (isLanguage(value)) {
              onLanguageChange(value);
            }
          }}
        >
          <SelectTrigger
            size="sm"
            className="w-[8.5rem] rounded-[0.65rem] border-border/75 bg-background/42 font-display text-foreground shadow-none"
            aria-labelledby="site-language-label"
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
    </header>
  );
}
