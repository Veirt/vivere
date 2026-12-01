import { useState } from "react";

import {
  cleanGameText,
  isResourceKey,
  type CharacterSkill,
  type CharacterSkills,
} from "#/lib/characters.ts";

type SkillLevel = CharacterSkill["levels"][number];

const skillTypeLabels = { active: "Active skill", passive: "Passive skill" };

export function CharacterSkillsPanel({ skills }: { skills: CharacterSkills }) {
  const abilities = [...skills.active, ...skills.passive].filter((skill) => skill.id !== 0);

  return (
    <section aria-labelledby="character-skills-title" className="px-5 py-7 sm:p-8 @3xl:p-10">
      <h2
        id="character-skills-title"
        className="font-display text-3xl font-semibold text-foreground"
      >
        Skills
      </h2>
      {abilities.length > 0 || skills.normal.id !== 0 ? (
        <ul role="list" className="mt-3 max-w-4xl divide-y divide-border/75">
          {abilities.map((skill) => (
            <li key={`${skill.type}-${skill.id}`}>
              <SkillEntry skill={skill} />
            </li>
          ))}
          {skills.normal.id !== 0 ? (
            <li>
              <SkillEntry skill={skills.normal} basic />
            </li>
          ) : null}
        </ul>
      ) : (
        <p className="mt-4 text-sm text-muted-foreground">
          No detailed skill data is available for this character.
        </p>
      )}
    </section>
  );
}

function SkillEntry({ skill, basic = false }: { skill: CharacterSkill; basic?: boolean }) {
  const name = cleanGameText(skill.name);
  const fallback = basic ? "Basic attack" : `Skill ${skill.id}`;
  const title = name && !isResourceKey(name) ? name : fallback;
  const [base, ...upgrades] = skill.levels;
  const condition = cleanGameText(skill.conditions);

  return (
    <article className="grid grid-cols-[auto_minmax(0,1fr)] gap-x-4 gap-y-3 py-5 sm:py-6">
      <SkillIcon src={skill.icon} />
      <header className="self-center">
        <h3 className="font-display text-2xl leading-tight font-semibold text-foreground">
          {title}
        </h3>
        {!basic || skill.maxCooltime > 0 ? (
          <p className="mt-1 flex flex-wrap gap-x-4 gap-y-1 text-sm text-muted-foreground">
            {!basic ? <span>{skillTypeLabels[skill.type]}</span> : null}
            {skill.maxCooltime > 0 ? (
              <span>
                Cooldown: {skill.maxCooltime} {skill.maxCooltime === 1 ? "turn" : "turns"}
              </span>
            ) : null}
          </p>
        ) : null}
      </header>
      <div className="col-span-2 min-w-0 @md:col-span-1 @md:col-start-2">
        {base ? <SkillEffect level={base} /> : <MissingEffect />}
        {condition && condition !== "True" ? (
          <p className="mt-2 text-sm text-muted-foreground">Condition: {condition}</p>
        ) : null}
        {upgrades.length > 0 ? (
          <details className="mt-2">
            <summary className="w-fit cursor-pointer rounded-sm py-2 text-sm font-medium text-primary underline-offset-4 hover:underline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring">
              Upgrades ({upgrades.length})<span className="sr-only"> for {title}</span>
            </summary>
            <ol role="list" className="mt-1 space-y-4 border-l border-border pl-4">
              {upgrades.map((level) => (
                <li
                  key={`${level.orderNumber}-${level.characterLevel}-${level.equipmentRarityFlags}`}
                >
                  <SkillEffect level={level} upgrade />
                </li>
              ))}
            </ol>
          </details>
        ) : null}
      </div>
    </article>
  );
}

function SkillEffect({ level, upgrade = false }: { level: SkillLevel; upgrade?: boolean }) {
  const description = cleanGameText(level.description);
  const requirements = [
    level.characterLevel > 1 ? `Requires character level ${level.characterLevel}` : "",
    level.equipmentRarityFlags > 0 ? `Weapon rarity: ${level.equipmentRarityFlags}` : "",
  ]
    .filter(Boolean)
    .join(" · ");

  return (
    <div className="grid max-w-prose gap-2">
      {upgrade && level.orderNumber > 0 ? (
        <p className="text-sm font-semibold text-foreground">Skill level {level.orderNumber}</p>
      ) : null}
      {description && !isResourceKey(description) ? (
        <p className="whitespace-pre-line text-base leading-relaxed text-foreground">
          {description}
        </p>
      ) : (
        <MissingEffect />
      )}
      {requirements ? <p className="text-sm text-muted-foreground">{requirements}</p> : null}
    </div>
  );
}

function MissingEffect() {
  return <p className="text-sm text-muted-foreground">No description available.</p>;
}

function SkillIcon({ src }: { src: string }) {
  const [failedSrc, setFailedSrc] = useState<string | null>(null);
  const showIcon = src && !/CSK_000000d+.png$/i.test(src) && failedSrc !== src;

  return (
    <div
      aria-hidden="true"
      className="grid size-12 place-items-center overflow-hidden rounded-md bg-secondary/60 text-muted-foreground"
    >
      {showIcon ? (
        <img
          className="size-full object-contain"
          src={src}
          alt=""
          loading="lazy"
          decoding="async"
          ref={(image) => {
            if (image?.complete && image.naturalWidth === 0) setFailedSrc(src);
          }}
          onError={() => setFailedSrc(src)}
        />
      ) : (
        <span>—</span>
      )}
    </div>
  );
}
