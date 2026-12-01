import { AudioList } from "#/components/audio-preview.tsx";
import { CompactStatList } from "#/components/detail-grid.tsx";
import { storyAudioSources, voiceAudioSources } from "#/lib/character-media.ts";
import {
  cleanGameText,
  firstAvailableUrl,
  formatJob,
  type Character,
  type ParameterChange,
} from "#/lib/characters.ts";

const sectionClass = "scroll-mt-28 py-7 sm:py-9";
const headingClass = "font-display text-3xl font-semibold text-foreground";
const subheadingClass = "font-display text-xl font-semibold text-foreground";

function DetailRow({ label, value }: { label: string; value: string }) {
  return (
    <div className="grid grid-cols-[minmax(0,1fr)_auto] items-baseline gap-4 border-b border-border/60 py-2.5">
      <dt className="text-sm leading-6 text-muted-foreground">{label}</dt>
      <dd className="min-w-0 text-right font-display text-lg leading-tight break-words tabular-nums text-foreground">
        {value}
      </dd>
    </div>
  );
}

function LyricsBlock({ title, text }: { title: string; text: string }) {
  return (
    <section aria-label={title}>
      <h3 className={subheadingClass}>{title}</h3>
      <p className="mt-3 max-w-prose whitespace-pre-wrap text-base leading-loose text-foreground/90">
        {cleanGameText(text)}
      </p>
    </section>
  );
}

export function CharacterStatsPanel({ character }: { character: Character }) {
  const battleStats = Object.entries(character.stats.initialBattleParameter).filter(
    ([, value]) => value !== 0,
  );
  const coefficients = Object.entries(character.stats.baseParameterCoefficient).filter(
    ([, value]) => value !== 0,
  );
  const hasSkillIds =
    character.stats.normalSkillId !== 0 ||
    character.stats.activeSkillIds.length > 0 ||
    character.stats.passiveSkillIds.length > 0;

  return (
    <section id="stats" aria-labelledby="character-stats-title" className={sectionClass}>
      <h2 id="character-stats-title" className={headingClass}>
        Combat profile
      </h2>

      {hasSkillIds ? (
        <div className="mt-5 flex flex-wrap gap-x-6 gap-y-2 text-sm text-muted-foreground">
          {character.stats.normalSkillId ? (
            <span>Normal {character.stats.normalSkillId}</span>
          ) : null}
          {character.stats.activeSkillIds.map((id) => (
            <span key={`active-${id}`}>Active {id}</span>
          ))}
          {character.stats.passiveSkillIds.map((id) => (
            <span key={`passive-${id}`}>Passive {id}</span>
          ))}
        </div>
      ) : null}

      <div className="mt-8 grid gap-10">
        {coefficients.length > 0 ? (
          <CompactStatList title="Base coefficients" entries={coefficients} />
        ) : null}
        {battleStats.length > 0 ? (
          <CompactStatList title="Initial battle modifiers" entries={battleStats} />
        ) : null}
      </div>
    </section>
  );
}

export function CharacterUniqueWeaponPanel({ character }: { character: Character }) {
  const weapon = character.uniqueWeapon;

  if (!weapon.equipmentId) {
    return (
      <section id="weapon" aria-labelledby="character-weapon-title" className={sectionClass}>
        <h2 id="character-weapon-title" className={headingClass}>
          Unique Weapon
        </h2>
        <p className="mt-4 max-w-prose text-base leading-7 text-muted-foreground">
          This character does not have unique weapon data yet.
        </p>
      </section>
    );
  }

  const descriptions = [
    weapon.descriptions.ssr ? { label: "SSR", value: weapon.descriptions.ssr } : null,
    weapon.descriptions.ur ? { label: "UR", value: weapon.descriptions.ur } : null,
    weapon.descriptions.lr ? { label: "LR", value: weapon.descriptions.lr } : null,
  ].filter((description): description is { label: string; value: string } => Boolean(description));

  const meta = [
    { label: "Level", value: String(weapon.level) },
    { label: "Rarity", value: String(weapon.rarityFlags) },
    weapon.jobFlags ? { label: "Class", value: formatJob(weapon.jobFlags) } : null,
  ].filter((detail): detail is { label: string; value: string } => Boolean(detail));

  return (
    <section id="weapon" aria-labelledby="character-weapon-title" className={sectionClass}>
      <h2 id="character-weapon-title" className={headingClass}>
        Unique Weapon
      </h2>

      <div className="mt-6 grid gap-6 @2xl:grid-cols-[8rem_minmax(0,1fr)] @2xl:items-start @2xl:gap-8">
        {weapon.icon ? (
          <img
            className="h-28 w-28 object-contain"
            src={weapon.icon}
            alt=""
            loading="lazy"
            decoding="async"
          />
        ) : null}
        <div className="min-w-0">
          <h3 className="font-display text-2xl leading-tight font-semibold text-foreground">
            {weapon.name || weapon.nameKey}
          </h3>
          <dl className="mt-4 grid border-t border-border/70">
            {meta.map((detail) => (
              <DetailRow key={detail.label} label={detail.label} value={detail.value} />
            ))}
          </dl>
        </div>
      </div>

      {descriptions.length > 0 ? (
        <section aria-label="Weapon rank descriptions" className="mt-10">
          <h3 className={subheadingClass}>Rank progression</h3>
          <ol className="mt-4 grid border-t border-border/70">
            {descriptions.map((description) => (
              <li
                key={description.label}
                className="grid gap-2 border-b border-border/70 py-5 @2xl:grid-cols-[7rem_minmax(0,1fr)] @2xl:gap-8"
              >
                <h4 className="font-display text-xl font-semibold text-foreground">
                  {description.label}
                </h4>
                <p className="max-w-prose whitespace-pre-wrap text-base leading-loose text-foreground/90">
                  {cleanGameText(description.value)}
                </p>
              </li>
            ))}
          </ol>
        </section>
      ) : null}

      {weapon.bonusParameters.length > 0 ? (
        <WeaponBonusList bonuses={weapon.bonusParameters} />
      ) : null}
    </section>
  );
}

function WeaponBonusList({ bonuses }: { bonuses: ReadonlyArray<ParameterChange> }) {
  const seenCounts = new Map<string, number>();
  const keyedBonuses = bonuses.map((bonus) => {
    const baseKey = `${bonus.category}-${bonus.type}-${bonus.changeType}-${bonus.value}`;
    const count = (seenCounts.get(baseKey) ?? 0) + 1;
    seenCounts.set(baseKey, count);
    return { bonus, key: count === 1 ? baseKey : `${baseKey}#${count}` };
  });

  return (
    <section aria-label="Unique weapon bonus parameters" className="mt-10">
      <h3 className={subheadingClass}>Bonus parameters</h3>
      <dl className="mt-4 grid border-t border-border/70 @2xl:grid-cols-2 @2xl:gap-x-10">
        {keyedBonuses.map(({ bonus, key }) => (
          <div
            key={key}
            className="grid grid-cols-[minmax(0,1fr)_auto] items-baseline gap-4 border-b border-border/60 py-2.5"
          >
            <dt className="text-sm text-muted-foreground">
              {bonus.category} #{bonus.type}
            </dt>
            <dd className="font-display text-lg leading-none tabular-nums text-foreground">
              {bonus.value.toLocaleString()}
            </dd>
          </div>
        ))}
      </dl>
    </section>
  );
}

export function CharacterLamentPanel({ character }: { character: Character }) {
  const jpMovie = firstAvailableUrl(character.profile.movieJpUrls, ["jaJP", "enUS"]);
  const usMovie = firstAvailableUrl(character.profile.movieUsUrls, ["enUS", "jaJP"]);
  const hasLament =
    character.profile.lamentJp ||
    character.profile.lamentUs ||
    character.profile.lyricsJp ||
    character.profile.lyricsUs ||
    jpMovie ||
    usMovie;

  if (!hasLament) {
    return (
      <section id="lament" aria-labelledby="character-lament-title" className={sectionClass}>
        <h2 id="character-lament-title" className={headingClass}>
          Lament
        </h2>
        <p className="mt-4 max-w-prose text-base leading-7 text-muted-foreground">
          No lament data is available for this character.
        </p>
      </section>
    );
  }

  return (
    <section id="lament" aria-labelledby="character-lament-title" className={sectionClass}>
      <h2 id="character-lament-title" className={headingClass}>
        Lament
      </h2>

      {character.profile.lamentJp || character.profile.lamentUs ? (
        <div className="mt-5 flex flex-wrap gap-x-8 gap-y-2 text-sm text-muted-foreground">
          {character.profile.lamentJp ? <span>JP: {character.profile.lamentJp}</span> : null}
          {character.profile.lamentUs ? <span>US: {character.profile.lamentUs}</span> : null}
        </div>
      ) : null}

      {jpMovie || usMovie ? (
        <div className="mt-4 flex flex-wrap gap-x-6 gap-y-2 text-sm">
          {jpMovie ? (
            <a
              href={jpMovie}
              className="font-medium text-primary underline-offset-4 hover:underline"
            >
              YouTube JP
            </a>
          ) : null}
          {usMovie ? (
            <a
              href={usMovie}
              className="font-medium text-primary underline-offset-4 hover:underline"
            >
              YouTube US
            </a>
          ) : null}
        </div>
      ) : null}

      {character.profile.lyricsJp || character.profile.lyricsUs ? (
        <div className="mt-8 grid gap-10 @2xl:grid-cols-2 @2xl:gap-12">
          {character.profile.lyricsJp ? (
            <LyricsBlock title="Japanese lyrics" text={character.profile.lyricsJp} />
          ) : null}
          {character.profile.lyricsUs ? (
            <LyricsBlock title="English lyrics" text={character.profile.lyricsUs} />
          ) : null}
        </div>
      ) : null}
    </section>
  );
}

export function CharacterStoriesPanel({
  stories,
  characterName,
}: {
  stories: Character["stories"];
  characterName: string;
}) {
  if (stories.length === 0) {
    return (
      <section id="memories" aria-labelledby="character-memories-title" className={sectionClass}>
        <h2 id="character-memories-title" className={headingClass}>
          Memories
        </h2>
        <p className="mt-4 max-w-prose text-base leading-7 text-muted-foreground">
          No story episodes are available for {characterName}.
        </p>
      </section>
    );
  }

  return (
    <section id="memories" aria-labelledby="character-memories-title" className={sectionClass}>
      <h2 id="character-memories-title" className={headingClass}>
        Memories
      </h2>
      <p className="mt-2 max-w-prose text-sm leading-7 text-muted-foreground">
        Story episodes and local voice files for {characterName}.
      </p>

      <ul role="list" className="mt-6 grid border-t border-border/70">
        {stories.map((story) => {
          const meta = [
            `Episode ${story.episodeId}`,
            story.level ? `Level ${story.level}` : "",
            story.rarityFlags ? `Rarity ${story.rarityFlags}` : "",
          ].filter(Boolean);

          return (
            <li key={story.id} className="border-b border-border/70 py-6">
              <p className="text-sm text-muted-foreground">{meta.join(" · ")}</p>
              <h3 className="mt-1 font-display text-xl leading-tight font-semibold text-foreground">
                {story.title || story.titleKey}
              </h3>
              {story.text ? (
                <p className="mt-2 max-w-prose whitespace-pre-wrap text-base leading-loose text-foreground/90">
                  {cleanGameText(story.text)}
                </p>
              ) : null}
              <AudioList title="Story audio" sources={storyAudioSources(story)} />
            </li>
          );
        })}
      </ul>
    </section>
  );
}

export function CharacterVoicesPanel({
  voices,
  characterName,
}: {
  voices: Character["voices"];
  characterName: string;
}) {
  const visibleVoices = voices.filter(
    (voice) => voice.subtitle || voice.buttonText || voice.audioJp || voice.audioUs,
  );

  if (visibleVoices.length === 0) {
    return (
      <section id="voices" aria-labelledby="character-voices-title" className={sectionClass}>
        <h2 id="character-voices-title" className={headingClass}>
          Voicelines
        </h2>
        <p className="mt-4 max-w-prose text-base leading-7 text-muted-foreground">
          No voicelines are available for {characterName}.
        </p>
      </section>
    );
  }

  return (
    <section id="voices" aria-labelledby="character-voices-title" className={sectionClass}>
      <h2 id="character-voices-title" className={headingClass}>
        Voicelines
      </h2>
      <p className="mt-2 max-w-prose text-sm leading-7 text-muted-foreground">
        Localized subtitles, unlock labels, and local voice files for {characterName}.
      </p>

      <ul role="list" className="mt-6 grid border-t border-border/70">
        {visibleVoices.map((voice) => {
          const meta = [
            `#${voice.sortOrder || voice.id}`,
            voice.category ? `Category ${voice.category}` : "",
          ].filter(Boolean);

          return (
            <li key={voice.id} className="border-b border-border/70 py-6">
              <p className="text-sm text-muted-foreground">{meta.join(" · ")}</p>
              <h3 className="mt-1 text-base leading-7 font-medium text-foreground">
                {voice.buttonText || voice.buttonTextKey}
              </h3>
              {voice.subtitle ? (
                <p className="mt-1 max-w-prose text-base leading-loose text-foreground/90">
                  {cleanGameText(voice.subtitle)}
                </p>
              ) : null}
              <AudioList title="Voiceline audio" sources={voiceAudioSources(voice)} />
            </li>
          );
        })}
      </ul>
    </section>
  );
}
