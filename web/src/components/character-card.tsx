import * as React from "react";
import { Link } from "@tanstack/react-router";

import {
  displayName,
  formatElement,
  formatJob,
  type Character,
  type Language,
} from "#/lib/characters.ts";

type CharacterCardProps = {
  character: Character;
  language: Language;
};

type PortraitProps = {
  character: Character;
  className?: string;
  src?: string;
};

export function CharacterPortrait({ character, className = "", src }: PortraitProps) {
  const imageSrc = src || character.iconPath;
  const [failedSrc, setFailedSrc] = React.useState<string | null>(null);
  const hasImageError = failedSrc === imageSrc;

  if (!imageSrc || hasImageError) {
    return (
      <div
        className={
          className +
          " flex items-center justify-center bg-secondary px-3 text-center text-sm text-muted-foreground"
        }
        role="img"
        aria-label={"Artwork unavailable for " + displayName(character)}
      >
        Artwork unavailable
      </div>
    );
  }

  return (
    <img
      className={className}
      src={imageSrc}
      alt={"Portrait of " + displayName(character)}
      loading="lazy"
      decoding="async"
      onError={() => setFailedSrc(imageSrc)}
    />
  );
}

export function CharacterCard({ character, language }: CharacterCardProps) {
  const name = displayName(character);
  const title = character.title.trim();
  const portrait = character.assets.iconLarge || character.assets.iconMedium || character.iconPath;

  return (
    <li className="min-w-0 border-b border-border/70 pb-4">
      <Link
        to="/characters/$characterId"
        params={{ characterId: String(character.id) }}
        search={{ lang: language }}
        className="group block rounded-sm outline-none focus-visible:ring-2 focus-visible:ring-ring/60 focus-visible:ring-offset-4 focus-visible:ring-offset-background"
        aria-label={
          name +
          (title ? ", " + title : "") +
          ", ID " +
          character.id +
          ", " +
          formatElement(character.elementType) +
          ", " +
          formatJob(character.jobFlags)
        }
      >
        <CharacterPortrait
          key={portrait}
          character={character}
          src={portrait}
          className="block aspect-[4/5] w-full bg-secondary object-cover object-top"
        />
        <div className="pt-3">
          <div className="flex items-baseline justify-between gap-3">
            <h2
              className="min-w-0 truncate font-display text-xl font-medium leading-tight text-foreground group-hover:text-primary sm:text-2xl"
              title={name}
            >
              {name}
            </h2>
            <span className="shrink-0 text-sm tabular-nums text-muted-foreground">
              ID {character.id}
            </span>
          </div>
          {title ? (
            <p className="mt-1 line-clamp-2 font-display text-base italic leading-6 text-muted-foreground">
              {title}
            </p>
          ) : null}
          <p className="mt-2 text-sm leading-6 text-muted-foreground">
            {formatElement(character.elementType)} <span aria-hidden="true">·</span>{" "}
            {formatJob(character.jobFlags)}
          </p>
        </div>
      </Link>
    </li>
  );
}
