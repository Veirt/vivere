import * as React from "react";

import { CharacterCard } from "#/components/character-card.tsx";
import { Button } from "#/components/ui/button.tsx";
import { Input } from "#/components/ui/input.tsx";
import { Select, SelectContent, SelectItem, SelectTrigger } from "#/components/ui/select.tsx";
import {
  filterCharacters,
  isSortKey,
  sortCharacters,
  sortOptions,
  type Character,
  type Language,
  type SortKey,
} from "#/lib/characters.ts";

const defaultSort: SortKey = "id";
const sortLabels: Record<SortKey, string> = {
  id: "Character ID",
  name: "Name",
  rarity: "Rarity",
  element: "Element",
};

type CharacterBrowserProps = {
  characters: ReadonlyArray<Character>;
  language: Language;
  query: string;
  sort: SortKey;
  onQueryChange: (query: string) => void;
  onSortChange: (sort: SortKey) => void;
};

export function CharacterBrowser({
  characters,
  language,
  query,
  sort,
  onQueryChange,
  onSortChange,
}: CharacterBrowserProps) {
  const deferredQuery = React.useDeferredValue(query);
  const visibleCharacters = React.useMemo(
    () => sortCharacters(filterCharacters(characters, deferredQuery), sort),
    [characters, deferredQuery, sort],
  );
  const trimmedQuery = query.trim();
  const hasCustomView = trimmedQuery.length > 0 || sort !== defaultSort;
  const status = trimmedQuery
    ? visibleCharacters.length + " matches"
    : visibleCharacters.length + " characters";

  return (
    <section className="grid gap-6" id="characters" aria-labelledby="characters-title">
      <div className="grid gap-6 border-b border-border pb-6 md:grid-cols-[minmax(0,1fr)_minmax(20rem,1fr)] md:items-end">
        <div className="min-w-0">
          <h1
            id="characters-title"
            className="font-display text-5xl font-normal leading-none tracking-[-0.04em] text-foreground sm:text-6xl"
          >
            Characters
          </h1>
          <p className="mt-3 max-w-[48ch] text-sm leading-7 text-muted-foreground">
            Browse the illustrated cast and open a character to explore their story and details.
          </p>
        </div>

        <div className="grid gap-4 sm:grid-cols-[minmax(0,1fr)_auto] sm:items-end">
          <div className="grid gap-2">
            <label htmlFor="character-search" className="text-sm text-foreground">
              Search characters
            </label>
            <Input
              id="character-search"
              value={query}
              onChange={(event) => onQueryChange(event.target.value)}
              placeholder="Name, title, skill, or story"
              className="h-11 rounded-none border-0 border-b border-input bg-transparent px-0 shadow-none focus-visible:border-ring focus-visible:ring-2 focus-visible:ring-ring/40"
            />
            {trimmedQuery ? (
              <Button
                type="button"
                variant="link"
                className="h-auto w-fit justify-self-start p-0 text-sm text-muted-foreground"
                onClick={() => onQueryChange("")}
              >
                Clear search
              </Button>
            ) : null}
          </div>

          <div className="grid gap-2 sm:min-w-40">
            <label id="character-sort-label" className="text-sm text-foreground">
              Sort by
            </label>
            <Select
              value={sort}
              onValueChange={(value) => {
                if (isSortKey(value)) {
                  onSortChange(value);
                }
              }}
            >
              <SelectTrigger
                className="h-11 w-full rounded-none border-0 border-b border-input bg-transparent px-0 font-sans text-sm shadow-none focus-visible:ring-2 focus-visible:ring-ring/50"
                aria-labelledby="character-sort-label"
              >
                <span>{sortLabels[sort]}</span>
              </SelectTrigger>
              <SelectContent>
                {sortOptions.map((option) => (
                  <SelectItem key={option.value} value={option.value}>
                    {sortLabels[option.value]}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>
        </div>
      </div>

      <div className="flex flex-wrap items-center justify-between gap-3 border-b border-border pb-4 text-sm text-muted-foreground">
        <p role="status" aria-live="polite">
          {status}
        </p>
        {hasCustomView ? (
          <Button
            type="button"
            variant="link"
            className="h-auto p-0 text-sm text-muted-foreground"
            onClick={() => {
              onQueryChange("");
              onSortChange(defaultSort);
            }}
          >
            Reset view
          </Button>
        ) : null}
      </div>

      {visibleCharacters.length > 0 ? (
        <ul className="grid grid-cols-2 gap-x-4 gap-y-7 sm:grid-cols-3 sm:gap-x-6 lg:grid-cols-4 xl:grid-cols-5">
          {visibleCharacters.map((character) => (
            <CharacterCard key={character.id} character={character} language={language} />
          ))}
        </ul>
      ) : (
        <section className="border-y border-border py-10" role="status">
          {characters.length === 0 ? (
            <>
              <h2 className="font-display text-3xl font-medium text-foreground">
                No characters to show
              </h2>
              <p className="mt-3 max-w-prose text-sm leading-7 text-muted-foreground">
                No character records are available in this language yet.
              </p>
            </>
          ) : (
            <>
              <h2 className="font-display text-3xl font-medium text-foreground">
                No characters match this search
              </h2>
              <p className="mt-3 max-w-prose text-sm leading-7 text-muted-foreground">
                Try a different name, title, skill, or story phrase.
              </p>
              <Button
                type="button"
                variant="link"
                className="mt-4 h-auto p-0 text-sm text-primary"
                onClick={() => onQueryChange("")}
              >
                Clear search
              </Button>
            </>
          )}
        </section>
      )}
    </section>
  );
}
