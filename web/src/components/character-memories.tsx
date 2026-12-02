import { useState } from "react";

import { AudioList } from "#/components/audio-preview.tsx";
import type { AudioSource } from "#/lib/character-media.ts";
import {
  cleanGameText,
  type Character,
  type CharacterStory,
  type Language,
} from "#/lib/characters.ts";

type VoiceLanguage = "jp" | "us";

const voiceLabels: Record<VoiceLanguage, string> = {
  jp: "Japanese",
  us: "English",
};

function storyParagraphs(story: CharacterStory): ReadonlyArray<string> {
  return cleanGameText(story.text)
    .split(/\n\s*\n/)
    .map((paragraph) => paragraph.trim())
    .filter((paragraph) => paragraph.length > 0);
}

export function CharacterMemoriesPanel({
  stories,
  characterName,
  language,
}: {
  stories: Character["stories"];
  characterName: string;
  language: Language;
}) {
  const [selectedId, setSelectedId] = useState(stories[0]?.id ?? 0);
  const [requestedVoice, setRequestedVoice] = useState<VoiceLanguage>(
    language === "TextResourceEnUsMB" ? "us" : "jp",
  );

  const firstStory = stories[0];
  if (!firstStory) {
    return (
      <section
        id="memories"
        aria-labelledby="character-memories-title"
        className="scroll-mt-28 py-7 sm:py-9"
      >
        <h2
          id="character-memories-title"
          className="font-display text-3xl font-semibold text-foreground"
        >
          Memories
        </h2>
        <p className="mt-4 max-w-prose text-base leading-7 text-muted-foreground">
          No story episodes are available for {characterName}.
        </p>
      </section>
    );
  }

  const selectedIndex = Math.max(
    0,
    stories.findIndex((story) => story.id === selectedId),
  );
  const story = stories[selectedIndex] ?? firstStory;
  const jpAvailable = story.audioJp.length > 0;
  const usAvailable = story.audioUs.length > 0;
  const effectiveVoice: VoiceLanguage =
    requestedVoice === "jp" ? (jpAvailable ? "jp" : "us") : usAvailable ? "us" : "jp";
  const segments = effectiveVoice === "jp" ? story.audioJp : story.audioUs;
  const sources: ReadonlyArray<AudioSource> = segments.map((src, index) => ({
    label: `${effectiveVoice === "jp" ? "JP" : "US"} segment ${index + 1}`,
    src,
  }));
  const paragraphs = storyParagraphs(story);
  const nextStory = stories[selectedIndex + 1];

  return (
    <section
      id="memories"
      aria-labelledby="character-memories-title"
      className="scroll-mt-28 py-7 sm:py-9"
    >
      <div className="flex items-start gap-4">
        <img
          src="/archive-assets/open-book.png"
          alt=""
          aria-hidden="true"
          width={64}
          height={64}
          className="mt-1 size-16 shrink-0 object-contain opacity-90 sm:size-20"
        />
        <div className="min-w-0">
          <h2
            id="character-memories-title"
            className="font-display text-3xl font-semibold text-foreground"
          >
            Memories
          </h2>
          <p className="mt-2 max-w-prose text-sm leading-7 text-muted-foreground">
            Read {characterName}&rsquo;s story episodes, or listen to their recorded voices.
          </p>
        </div>
      </div>

      <div className="mt-6 grid gap-6 @3xl:grid-cols-[minmax(0,10rem)_minmax(0,1fr)] @3xl:gap-8">
        <nav aria-label="Memory chapters">
          <ol className="flex gap-2 overflow-x-auto pb-2 @3xl:grid @3xl:gap-1 @3xl:overflow-visible @3xl:pb-0">
            {stories.map((chapter, index) => {
              const active = chapter.id === story.id;
              return (
                <li key={chapter.id} className="shrink-0 @3xl:shrink">
                  <button
                    type="button"
                    aria-current={active ? "true" : undefined}
                    onClick={() => setSelectedId(chapter.id)}
                    className={`grid min-w-9 min-h-14 w-full place-items-center gap-0.5 rounded-md border px-3 py-2 text-left transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 ${
                      active
                        ? "border-primary/40 bg-primary/8 text-primary"
                        : "border-border/60 text-muted-foreground hover:bg-secondary/60 hover:text-foreground"
                    }`}
                  >
                    <span className="font-display text-2xl leading-none tabular-nums">
                      {String(index + 1).padStart(2, "0")}
                    </span>
                    <span className="text-xs whitespace-nowrap">
                      {chapter.title || chapter.titleKey}
                    </span>
                  </button>
                </li>
              );
            })}
          </ol>
        </nav>

        <article
          key={story.id}
          aria-labelledby="memory-chapter-title"
          className="storybook-frame relative min-w-0 px-4 py-6 @3xl:px-8 @3xl:py-8"
        >
          <header className="relative max-w-prose">
            <p className="text-sm text-muted-foreground">
              Chapter {selectedIndex + 1} of {stories.length}
            </p>
            <h3
              id="memory-chapter-title"
              className="mt-1 font-display text-3xl leading-tight font-semibold text-foreground"
            >
              {story.title || story.titleKey}
            </h3>
            <div aria-hidden="true" className="storybook-rule mt-4 h-4 w-full max-w-64" />
          </header>

          {paragraphs.length > 0 ? (
            <div className="relative mt-6 max-w-prose space-y-5">
              {paragraphs.map((paragraph, index) => (
                <p
                  key={index}
                  className={`text-base leading-loose whitespace-pre-line text-foreground/90 @3xl:text-lg ${
                    index === 0
                      ? "first-letter:float-left first-letter:mr-2 first-letter:font-display first-letter:text-6xl first-letter:leading-[0.85] first-letter:text-primary"
                      : ""
                  }`}
                >
                  {paragraph}
                </p>
              ))}
            </div>
          ) : (
            <p className="relative mt-6 max-w-prose text-base leading-7 text-muted-foreground">
              No story text is available for this chapter.
            </p>
          )}

          <section
            aria-label="Voice track"
            className="relative mt-8 border-t border-border/70 pt-6"
          >
            <div className="flex flex-wrap items-center justify-between gap-3">
              <h4 className="font-display text-xl font-semibold text-foreground">Voice track</h4>
              <div
                role="group"
                aria-label="Voice language"
                className="inline-flex gap-1 rounded-full border border-border/70 p-1"
              >
                {(["jp", "us"] as const).map((option) => {
                  const available =
                    option === "jp" ? story.audioJp.length > 0 : story.audioUs.length > 0;
                  return (
                    <button
                      key={option}
                      type="button"
                      disabled={!available}
                      aria-pressed={effectiveVoice === option}
                      onClick={() => setRequestedVoice(option)}
                      className={`min-h-8 rounded-full px-3 text-sm transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 disabled:opacity-40 ${
                        effectiveVoice === option
                          ? "bg-primary text-primary-foreground"
                          : "text-muted-foreground hover:bg-secondary hover:text-foreground"
                      }`}
                    >
                      {voiceLabels[option]}
                    </button>
                  );
                })}
              </div>
            </div>
            <AudioList title={`${voiceLabels[effectiveVoice]} story audio`} sources={sources} />
          </section>

          {nextStory ? (
            <button
              type="button"
              onClick={() => setSelectedId(nextStory.id)}
              className="relative mt-8 inline-flex min-h-11 items-center gap-2 text-sm text-primary underline underline-offset-4 focus-visible:outline-2 focus-visible:outline-offset-2"
            >
              Next chapter <span aria-hidden="true">→</span>
            </button>
          ) : null}
        </article>
      </div>
    </section>
  );
}
