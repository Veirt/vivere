import { useSuspenseQuery } from "@tanstack/react-query";
import { createFileRoute, type ErrorComponentProps } from "@tanstack/react-router";
import type * as React from "react";

import { CharacterBrowser } from "#/components/character-browser.tsx";
import { StorybookLayout } from "#/components/site-header.tsx";
import { Skeleton } from "#/components/ui/skeleton.tsx";
import {
  type CharacterIndexSearch,
  type Language,
  charactersQueryOptions,
  validateCharacterIndexSearch,
} from "#/lib/characters.ts";

const PENDING_PORTRAITS = Array.from(
  { length: 12 },
  (_, position) => "pending-portrait-" + (position + 1),
);

export const Route = createFileRoute("/")({
  validateSearch: validateCharacterIndexSearch,
  loaderDeps: ({ search }) => ({ lang: search.lang }),
  loader: ({ context, deps }) =>
    context.queryClient.ensureQueryData(charactersQueryOptions(deps.lang)),
  pendingComponent: IndexPending,
  errorComponent: IndexError,
  component: RouteComponent,
});

function RouteComponent() {
  const search = Route.useSearch();
  const { data: characters } = useSuspenseQuery(charactersQueryOptions(search.lang));
  const navigate = Route.useNavigate();

  const updateSearch = (nextSearch: Partial<CharacterIndexSearch>) => {
    void navigate({
      search: (previous) => ({ ...previous, ...nextSearch }),
      replace: true,
    });
  };

  return (
    <IndexScaffold
      language={search.lang}
      query={search.q}
      sort={search.sort}
      onLanguageChange={(language) => updateSearch({ lang: language })}
    >
      <CharacterBrowser
        characters={characters}
        language={search.lang}
        query={search.q}
        sort={search.sort}
        onQueryChange={(query) => updateSearch({ q: query })}
        onSortChange={(sort) => updateSearch({ sort })}
      />
    </IndexScaffold>
  );
}

function IndexPending() {
  const search = Route.useSearch();
  const navigate = Route.useNavigate();

  return (
    <IndexScaffold
      language={search.lang}
      query={search.q}
      sort={search.sort}
      onLanguageChange={(language) => {
        void navigate({ search: (previous) => ({ ...previous, lang: language }), replace: true });
      }}
    >
      <section className="grid gap-8" aria-label="Loading characters" role="status">
        <div className="grid gap-5 border-b border-border pb-6 md:grid-cols-[minmax(0,1fr)_minmax(20rem,1fr)] md:items-end">
          <div className="grid gap-3">
            <Skeleton className="h-12 w-64" aria-hidden="true" />
            <Skeleton className="h-5 w-full max-w-md" aria-hidden="true" />
          </div>
          <Skeleton className="h-12 w-full" aria-hidden="true" />
        </div>
        <div className="grid grid-cols-2 gap-x-4 gap-y-7 sm:grid-cols-3 lg:grid-cols-4 xl:grid-cols-5">
          {PENDING_PORTRAITS.map((key) => (
            <div key={key} className="grid gap-3">
              <Skeleton className="aspect-[4/5] w-full" aria-hidden="true" />
              <Skeleton className="h-6 w-3/4" aria-hidden="true" />
              <Skeleton className="h-4 w-1/2" aria-hidden="true" />
            </div>
          ))}
        </div>
      </section>
    </IndexScaffold>
  );
}

function IndexError({ error }: ErrorComponentProps) {
  const search = Route.useSearch();
  const navigate = Route.useNavigate();
  const message = error instanceof Error ? error.message : "Failed to load characters";

  return (
    <IndexScaffold
      language={search.lang}
      query={search.q}
      sort={search.sort}
      onLanguageChange={(language) => {
        void navigate({ search: (previous) => ({ ...previous, lang: language }), replace: true });
      }}
    >
      <section className="border-y border-border py-10" role="alert">
        <h1 className="font-display text-3xl font-medium">Could not load characters</h1>
        <p className="mt-3 max-w-prose text-sm leading-7 text-muted-foreground">{message}</p>
      </section>
    </IndexScaffold>
  );
}

type IndexScaffoldProps = {
  children: React.ReactNode;
  language: Language;
  query: string;
  sort: CharacterIndexSearch["sort"];
  onLanguageChange: (language: Language) => void;
};

function IndexScaffold({ children, language, query, sort, onLanguageChange }: IndexScaffoldProps) {
  return (
    <StorybookLayout
      language={language}
      homeSearch={{ lang: language, q: query, sort }}
      onLanguageChange={onLanguageChange}
    >
      {children}
    </StorybookLayout>
  );
}
