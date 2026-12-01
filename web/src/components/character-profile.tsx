import { AudioPreview } from "#/components/audio-preview.tsx";
import { CharacterPortrait } from "#/components/character-card.tsx";
import {
  archiveQuote,
  cleanGameText,
  displayName,
  formatBirthday,
  formatBloodType,
  formatElement,
  formatHeight,
  formatJob,
  formatWeight,
  isResourceKey,
  type Character,
} from "#/lib/characters.ts";

export function CharacterArtwork({ character }: { character: Character }) {
  const src = character.assets.iconLarge || character.assets.iconMedium || character.iconPath;

  return (
    <CharacterPortrait
      key={src}
      character={character}
      src={src}
      className="block aspect-square w-full rounded-lg bg-secondary object-cover object-top"
    />
  );
}

export function CharacterIdentity({ character }: { character: Character }) {
  const title = cleanGameText(character.title);
  const message = cleanGameText(character.profile.gachaMessage);
  const quote =
    character.id === 1 || (message && !isResourceKey(message)) ? archiveQuote(character) : "";
  const canListen = Boolean(
    character.assets.songShortJp ||
    character.assets.songShortUs ||
    character.assets.songJp ||
    character.assets.songUs,
  );
  const facts = [
    { label: "Element", value: formatElement(character.elementType) },
    { label: "Class", value: formatJob(character.jobFlags) },
    { label: "Rarity", value: `Rank ${character.rarityFlags}` },
    {
      label: "Base speed",
      value: character.stats.speed ? character.stats.speed.toLocaleString() : "",
    },
  ].filter(({ value }) => value !== "");

  return (
    <header className="min-w-0 self-center">
      <div className="flex flex-wrap items-baseline gap-x-4 gap-y-1">
        <h1 className="font-display text-5xl leading-none sm:text-6xl lg:text-7xl">
          {displayName(character)}
        </h1>
        <span className="text-sm tabular-nums text-muted-foreground">#{character.id}</span>
      </div>
      {title && !isResourceKey(title) ? (
        <p className="mt-2 font-display text-2xl text-muted-foreground">{title}</p>
      ) : null}
      {quote ? (
        <blockquote className="mt-5 max-w-prose border-l-2 border-border pl-4 font-display text-2xl leading-snug whitespace-pre-line italic text-primary sm:mt-6">
          “{quote}”
        </blockquote>
      ) : null}
      <div aria-hidden="true" className="storybook-rule mt-5 h-4 w-full max-w-72" />
      <dl className="mt-4 grid max-w-2xl grid-cols-2 gap-x-4 gap-y-3 sm:grid-cols-4">
        {facts.map(({ label, value }) => (
          <div key={label}>
            <dt className="text-sm text-muted-foreground">{label}</dt>
            <dd className="mt-1 text-base font-medium lining-nums tabular-nums">{value}</dd>
          </div>
        ))}
      </dl>
      {canListen ? (
        <a
          href="#character-audio-title"
          className="mt-2 inline-flex min-h-11 items-center text-sm text-primary underline underline-offset-4 lg:hidden"
        >
          Listen to song previews
        </a>
      ) : null}
    </header>
  );
}

export function CharacterSongPreviews({
  character,
  autoplayAudio,
}: {
  character: Character;
  autoplayAudio: string;
}) {
  const sources = [
    character.assets.songShortJp
      ? { label: "Lament preview (JP)", src: character.assets.songShortJp }
      : null,
    character.assets.songShortUs
      ? { label: "Lament preview (US)", src: character.assets.songShortUs }
      : null,
    !character.assets.songShortJp && character.assets.songJp
      ? { label: "Lament (JP)", src: character.assets.songJp }
      : null,
    !character.assets.songShortUs && character.assets.songUs
      ? { label: "Lament (US)", src: character.assets.songUs }
      : null,
  ].filter((source): source is { label: string; src: string } => Boolean(source));

  return (
    <section aria-labelledby="character-audio-title">
      <h2 id="character-audio-title" className="font-display text-2xl font-semibold">
        Listen
      </h2>
      {sources.length > 0 ? (
        <div className="mt-2 divide-y divide-border/70">
          {sources.map((source) => (
            <AudioPreview
              key={source.src}
              label={source.label}
              src={source.src}
              autoPlay={source.src === autoplayAudio}
            />
          ))}
        </div>
      ) : (
        <p className="mt-2 text-sm leading-relaxed text-muted-foreground">
          No local song previews are available for this character.
        </p>
      )}
    </section>
  );
}

type ProfileEntry = { label: string; value: string };

export function CharacterProfilePanel({ character }: { character: Character }) {
  const { profile } = character;
  const biography = cleanGameText(profile.description).trim();
  const details = [
    { label: "Birthday", value: profile.birthday ? formatBirthday(profile.birthday) : "" },
    { label: "Blood type", value: profile.bloodType ? formatBloodType(profile.bloodType) : "" },
    { label: "Height", value: profile.height ? formatHeight(profile.height) : "" },
    { label: "Weight", value: profile.weight ? formatWeight(profile.weight) : "" },
  ].filter(({ value }) => value !== "");
  const credits = [
    { label: "Japanese voice", value: profile.voiceJp },
    { label: "English voice", value: profile.voiceUs },
    { label: "Japanese vocals", value: profile.vocalJp },
    { label: "English vocals", value: profile.vocalUs },
  ].filter(({ value }) => value.trim() !== "");
  const hasReference = details.length > 0 || credits.length > 0;

  return (
    <section aria-labelledby="character-profile-title" className="py-7 sm:py-9">
      <h2
        id="character-profile-title"
        className="font-display text-3xl font-semibold text-foreground"
      >
        Profile
      </h2>
      <div className="mt-5 grid items-start gap-8 @3xl:grid-cols-[minmax(0,1.5fr)_minmax(0,1fr)] @3xl:gap-10">
        <p className="max-w-prose whitespace-pre-line text-base leading-loose text-foreground @3xl:text-lg">
          {biography || "No biography is available for this character."}
        </p>
        {hasReference ? (
          <div className="grid min-w-0 gap-6 border-t border-border/75 pt-6 @3xl:border-l @3xl:border-t-0 @3xl:pt-0 @3xl:pl-8">
            {details.length > 0 ? (
              <section aria-labelledby="character-facts-title">
                <h3 id="character-facts-title" className="mb-3 font-display text-xl font-semibold">
                  Personal details
                </h3>
                <dl className="grid grid-cols-2 gap-x-4 gap-y-3">
                  {details.map(({ label, value }) => (
                    <div key={label}>
                      <dt className="text-sm text-muted-foreground">{label}</dt>
                      <dd className="mt-1 font-display text-2xl leading-tight font-semibold lining-nums tabular-nums text-foreground">
                        {value}
                      </dd>
                    </div>
                  ))}
                </dl>
              </section>
            ) : null}
            {credits.length > 0 ? <ProfileCredits credits={credits} /> : null}
          </div>
        ) : null}
      </div>
    </section>
  );
}

function ProfileCredits({ credits }: { credits: ReadonlyArray<ProfileEntry> }) {
  return (
    <section aria-labelledby="character-credits-title">
      <h3 id="character-credits-title" className="mb-1 font-display text-xl font-semibold">
        Voice and vocal credits
      </h3>
      <dl>
        {credits.map(({ label, value }) => (
          <div
            key={label}
            className="grid grid-cols-2 items-baseline gap-3 border-b border-border/50 py-2"
          >
            <dt className="text-sm text-muted-foreground">{label}</dt>
            <dd className="text-sm font-medium break-words text-foreground">{value}</dd>
          </div>
        ))}
      </dl>
    </section>
  );
}
