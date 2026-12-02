import { useSuspenseQuery } from "@tanstack/react-query";
import { Link, createFileRoute, type ErrorComponentProps } from "@tanstack/react-router";
import type * as React from "react";

import {
  CharacterArtwork,
  CharacterIdentity,
  CharacterProfilePanel,
  CharacterSongPreviews,
} from "#/components/character-profile.tsx";
import {
  CharacterLamentPanel,
  CharacterStatsPanel,
  CharacterUniqueWeaponPanel,
  CharacterVoicesPanel,
} from "#/components/character-reference-panels.tsx";
import { CharacterMemoriesPanel } from "#/components/character-memories.tsx";
import { CharacterSkillsPanel } from "#/components/character-skills-panel.tsx";
import { StorybookLayout } from "#/components/site-header.tsx";
import { Skeleton } from "#/components/ui/skeleton.tsx";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "#/components/ui/tabs.tsx";
import { preferredAutoplayAudio } from "#/lib/character-media.ts";
import {
  characterQueryOptions,
  displayName,
  validateCharacterDetailSearch,
  type Character,
  type Language,
} from "#/lib/characters.ts";

export const Route = createFileRoute("/characters/$characterId")({
  validateSearch: validateCharacterDetailSearch,
  loaderDeps: ({ search }) => ({ lang: search.lang }),
  loader: ({ context, params, deps }) => {
    const characterId = Number(params.characterId);

    if (!Number.isInteger(characterId)) {
      return Promise.reject(new Error("Invalid character id"));
    }

    return context.queryClient.ensureQueryData(characterQueryOptions(characterId, deps.lang));
  },
  pendingComponent: CharacterDetailPending,
  errorComponent: CharacterDetailError,
  component: CharacterDetailRoute,
});

function CharacterDetailRoute() {
  const { lang } = Route.useSearch();
  const { characterId } = Route.useParams();
  const { data: character } = useSuspenseQuery(characterQueryOptions(Number(characterId), lang));
  const navigate = Route.useNavigate();

  return (
    <CharacterDetailScaffold
      language={lang}
      onLanguageChange={(nextLanguage) => {
        void navigate({ search: (previous) => ({ ...previous, lang: nextLanguage }) });
      }}
    >
      {character === null ? (
        <CharacterDetailMessage
          title="Character not found"
          description="Try another character from the list."
        />
      ) : (
        <CharacterDetail character={character} language={lang} />
      )}
    </CharacterDetailScaffold>
  );
}

function CharacterDetailPending() {
  const { lang } = Route.useSearch();
  const navigate = Route.useNavigate();

  return (
    <CharacterDetailScaffold
      language={lang}
      onLanguageChange={(nextLanguage) => {
        void navigate({ search: (previous) => ({ ...previous, lang: nextLanguage }) });
      }}
    >
      <CharacterDetailSkeleton />
    </CharacterDetailScaffold>
  );
}

function CharacterDetailError({ error }: ErrorComponentProps) {
  const { lang } = Route.useSearch();
  const navigate = Route.useNavigate();
  const message = error instanceof Error ? error.message : "Failed to load character";

  return (
    <CharacterDetailScaffold
      language={lang}
      onLanguageChange={(nextLanguage) => {
        void navigate({ search: (previous) => ({ ...previous, lang: nextLanguage }) });
      }}
    >
      <CharacterDetailMessage title="Could not load character" description={message} />
    </CharacterDetailScaffold>
  );
}

type CharacterDetailScaffoldProps = {
  children: React.ReactNode;
  language: Language;
  onLanguageChange: (language: Language) => void;
};

function CharacterDetailScaffold({
  children,
  language,
  onLanguageChange,
}: CharacterDetailScaffoldProps) {
  return (
    <StorybookLayout language={language} onLanguageChange={onLanguageChange}>
      <Link
        to="/"
        search={{ lang: language, q: "", sort: "id" }}
        className="inline-flex min-h-9 items-center gap-2 text-sm text-primary underline-offset-4 hover:underline focus-visible:outline-2 focus-visible:outline-offset-4"
      >
        <span aria-hidden="true">←</span> All characters
      </Link>
      {children}
    </StorybookLayout>
  );
}

const detailTabs = [
  ["overview", "Overview"],
  ["skills", "Skills"],
  ["weapon", "Unique weapon"],
  ["lament", "Lament"],
  ["memories", "Memories"],
  ["voices", "Voicelines"],
  ["stats", "Stats"],
] as const;

export function CharacterDetail({
  character,
  language = "TextResourceEnUsMB",
}: {
  character: Character;
  language?: Language;
}) {
  const name = displayName(character);
  const autoplayAudio = preferredAutoplayAudio(character);

  return (
    <article className="mt-4 grid items-start gap-x-10 gap-y-6 lg:grid-cols-[minmax(15rem,1fr)_minmax(0,2.8fr)] lg:grid-rows-[auto_1fr] lg:gap-y-8">
      <div className="lg:col-start-2 lg:row-start-1 lg:self-center">
        <CharacterIdentity character={character} />
      </div>
      <div className="w-full max-w-xs lg:col-start-1 lg:row-start-1 lg:max-w-none">
        <CharacterArtwork character={character} />
      </div>

      <Tabs
        defaultValue="overview"
        className="@container min-w-0 gap-0 lg:col-start-2 lg:row-start-2"
      >
        <TabsList
          aria-label="Character detail sections"
          className="w-full flex-wrap gap-x-3 gap-y-0 overflow-visible rounded-none border-0 border-b border-border/75 bg-transparent p-0 sm:w-full sm:gap-x-6"
        >
          {detailTabs.map(([value, label]) => (
            <TabsTrigger
              key={value}
              value={value}
              className="min-h-11 rounded-none border-b-2 border-transparent px-0 py-2 data-[state=active]:border-primary data-[state=active]:bg-transparent data-[state=active]:text-primary data-[state=active]:shadow-none"
            >
              {label}
            </TabsTrigger>
          ))}
        </TabsList>
        <TabsContent value="overview">
          <CharacterProfilePanel character={character} />
        </TabsContent>
        <TabsContent value="skills">
          <CharacterSkillsPanel skills={character.skills} />
        </TabsContent>
        <TabsContent value="weapon">
          <CharacterUniqueWeaponPanel character={character} />
        </TabsContent>
        <TabsContent value="lament">
          <CharacterLamentPanel character={character} />
        </TabsContent>
        <TabsContent value="memories">
          <CharacterMemoriesPanel
            stories={character.stories}
            characterName={name}
            language={language}
          />
        </TabsContent>
        <TabsContent value="voices">
          <CharacterVoicesPanel voices={character.voices} characterName={name} />
        </TabsContent>
        <TabsContent value="stats">
          <CharacterStatsPanel character={character} />
        </TabsContent>
      </Tabs>

      <aside className="min-w-0 border-t border-border/75 pt-5 lg:col-start-1 lg:row-start-2">
        <CharacterSongPreviews character={character} autoplayAudio={autoplayAudio} />
      </aside>
    </article>
  );
}

function CharacterDetailSkeleton() {
  return (
    <section
      className="mt-5 grid items-center gap-8 lg:grid-cols-[minmax(15rem,1fr)_minmax(0,2.8fr)]"
      aria-label="Loading character detail"
      role="status"
    >
      <Skeleton className="aspect-square w-full max-w-xs rounded-lg" aria-hidden="true" />
      <div className="grid gap-4">
        <Skeleton className="h-12 w-2/3" aria-hidden="true" />
        <Skeleton className="h-5 w-4/5" aria-hidden="true" />
        <Skeleton className="h-5 w-1/2" aria-hidden="true" />
      </div>
    </section>
  );
}

function CharacterDetailMessage({ title, description }: { title: string; description: string }) {
  return (
    <section className="mt-8 border-t border-border/75 pt-6" role="alert">
      <h1 className="font-display text-3xl font-semibold">{title}</h1>
      <p className="mt-2 text-sm text-muted-foreground">{description}</p>
    </section>
  );
}
