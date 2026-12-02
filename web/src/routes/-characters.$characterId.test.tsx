import { fireEvent, render, screen, within } from "@testing-library/react";
import { describe, expect, it } from "vite-plus/test";

import type { Character } from "#/lib/characters.ts";
import { CharacterDetail } from "./characters.$characterId.tsx";

describe("CharacterDetail", () => {
  it("renders rich profile, combat, lament, memories, and voicelines safely", () => {
    render(<CharacterDetail character={character()} />);

    expect(screen.getByRole("heading", { name: "Iris" })).toBeTruthy();
    expect(screen.getByText("The Bloom")).toBeTruthy();
    expect(screen.getByText("Crimson")).toBeTruthy();
    expect(screen.getByText("Sniper")).toBeTruthy();
    const listen = within(screen.getByRole("region", { name: "Listen" }));
    expect(listen.getByRole("group", { name: "Lament preview (JP)" })).toBeTruthy();
    const profile = screen.getByRole("region", { name: "Profile" });
    expect(within(profile).getByText("A gentle singer.")).toBeTruthy();
    const facts = within(profile).getByRole("region", { name: "Personal details" });
    expect(within(facts).getByText("03/07")).toBeTruthy();
    expect(within(facts).getByText("162 cm")).toBeTruthy();
    const credits = within(profile).getByRole("region", { name: "Voice and vocal credits" });
    expect(within(credits).getByText("Kana Voice")).toBeTruthy();
    expect(within(credits).getByText("Ava Voice")).toBeTruthy();
    expect(screen.queryByRole("heading", { name: "Skills" })).toBeNull();
    selectTab("Skills");
    expect(screen.getByRole("heading", { name: "Bloom Strike" })).toBeTruthy();
    expect(screen.getByText("A bright attack.")).toBeTruthy();
    expect(screen.getByText("Cooldown: 4 turns")).toBeTruthy();
    expect(screen.getByText("Requires character level 11")).toBeTruthy();
    expect(screen.getByRole("heading", { name: "Quiet Resolve" })).toBeTruthy();
    expect(screen.getByText("Passive skill")).toBeTruthy();
    expect(screen.getByRole("heading", { name: "Basic attack" })).toBeTruthy();
    expect(screen.getByText("No description available.")).toBeTruthy();
    expect(screen.queryByText("[ActiveSkillName101]")).toBeNull();

    const upgrades = screen.getByText("Upgrades (1)").closest("details");
    expect(upgrades?.open).toBe(false);
    fireEvent.click(screen.getByText("Upgrades (1)"));
    expect(upgrades?.open).toBe(true);
    expect(screen.getByText("Skill level 2")).toBeTruthy();
    expect(screen.getByText("A stronger attack.")).toBeTruthy();
    expect(screen.getByText("Requires character level 61 · Weapon rarity: 128")).toBeTruthy();

    selectTab("Unique weapon");
    expect(screen.getByText("Iris Tome")).toBeTruthy();
    expect(screen.getByText("LR weapon bonus.")).toBeTruthy();

    selectTab("Stats");
    expect(screen.getByText("Normal 1001")).toBeTruthy();
    expect(screen.getByText("Active 1002")).toBeTruthy();
    expect(screen.getByText("Muscle")).toBeTruthy();
    expect(screen.getByText("90")).toBeTruthy();

    selectTab("Lament");
    const lament = within(screen.getByRole("region", { name: "Lament" }));
    expect(lament.getByText("JP: JP Lament")).toBeTruthy();
    expect(lament.getByRole("link", { name: "YouTube US" }).getAttribute("href")).toBe(
      "https://youtu.be/us",
    );
    expect(lament.getByText("US lyrics")).toBeTruthy();

    selectTab("Memories");
    expect(screen.getByRole("heading", { name: "Memories" })).toBeTruthy();
    expect(screen.getByRole("heading", { name: "First memory" })).toBeTruthy();
    expect(screen.getByText("The story text.")).toBeTruthy();
    expect(screen.getByRole("group", { name: "JP segment 1" })).toBeTruthy();
    selectTab("Voicelines");
    expect(screen.getByRole("heading", { name: "Voicelines" })).toBeTruthy();
    expect(screen.getByText("Greeting")).toBeTruthy();
    expect(screen.getByText("Hello.")).toBeTruthy();
    expect(screen.getByRole("group", { name: "JP voice" })).toBeTruthy();
  });

  it("reads memory chapters and switches the voice track language", () => {
    const iris = character();
    const firstStory = iris.stories[0]!;
    render(
      <CharacterDetail
        character={{
          ...iris,
          stories: [
            {
              ...firstStory,
              audioUs: ["/assets/memory-us-1.wav"],
            },
            {
              ...firstStory,
              id: 2,
              episodeId: 2,
              title: "Second memory",
              text: "Second story text.",
              audioJp: [],
              audioUs: ["/assets/memory-us-2.wav"],
            },
          ],
        }}
      />,
    );

    selectTab("Memories");
    const chapters = screen.getByRole("navigation", { name: "Memory chapters" });
    const first = within(chapters).getByRole("button", { name: /First memory/ });
    expect(first.getAttribute("aria-current")).toBe("true");

    const languages = screen.getByRole("group", { name: "Voice language" });
    fireEvent.click(within(languages).getByRole("button", { name: "Japanese" }));
    expect(screen.getByRole("group", { name: "JP segment 1" })).toBeTruthy();

    fireEvent.click(screen.getByRole("button", { name: /Next chapter/ }));
    expect(screen.getByRole("heading", { name: "Second memory" })).toBeTruthy();
    expect(screen.getByText("Second story text.")).toBeTruthy();

    // The chapter switch remounts the article, so re-acquire the live group.
    const languagesAfterSwitch = screen.getByRole("group", { name: "Voice language" });
    expect(
      within(languagesAfterSwitch)
        .getByRole("button", { name: "Japanese" })
        .hasAttribute("disabled"),
    ).toBe(true);

    fireEvent.click(within(chapters).getByRole("button", { name: /First memory/ }));
    expect(first.getAttribute("aria-current")).toBe("true");
  });

  it("explains a missing biography without showing empty facts or credits", () => {
    const iris = character();
    render(
      <CharacterDetail
        character={{
          ...iris,
          profile: {
            ...iris.profile,
            description: "",
            birthday: 0,
            bloodType: 0,
            height: 0,
            weight: 0,
            voiceJp: "",
            voiceUs: "",
            vocalJp: "",
            vocalUs: "",
          },
        }}
      />,
    );

    const profile = within(screen.getByRole("region", { name: "Profile" }));
    expect(profile.getByText("No biography is available for this character.")).toBeTruthy();
    expect(profile.queryByRole("region", { name: "Personal details" })).toBeNull();
    expect(profile.queryByRole("region", { name: "Voice and vocal credits" })).toBeNull();
  });
});

function selectTab(name: string) {
  fireEvent.mouseDown(screen.getByRole("tab", { name }), { button: 0, ctrlKey: false });
}

function character(): Character {
  return {
    id: 101,
    memo: "test character",
    name: "Iris",
    title: "The Bloom",
    nameKey: "character.name.101",
    name2Key: "character.title.101",
    rarityFlags: 4,
    elementType: 2,
    jobFlags: 2,
    characterType: 1,
    startTimeFixJST: "2024-01-01 00:00:00",
    endTimeFixJST: "2100-12-31 23:59:59",
    iconPath: "/assets/icon.png",
    profile: {
      birthday: 307,
      height: 162,
      weight: 45,
      bloodType: 4,
      description: "A gentle singer.",
      voiceJp: "Kana Voice",
      voiceUs: "Ava Voice",
      vocalJp: "Singer JP",
      vocalUs: "Singer US",
      lamentJp: "JP Lament",
      lamentUs: "US Lament",
      lyricsJp: "JP lyrics",
      lyricsUs: "US lyrics",
      gachaMessage: "I will join you.",
      movieJpUrls: { jaJP: "https://youtu.be/jp" },
      movieUsUrls: { enUS: "https://youtu.be/us" },
    },
    stats: {
      speed: 2733,
      normalSkillId: 1001,
      activeSkillIds: [1002],
      passiveSkillIds: [1003],
      baseParameterCoefficient: { Muscle: 90, Energy: 80 },
      baseParameterGrossCoefficient: 341,
      initialBattleParameter: { Speed: 2733, Defense: 12 },
    },
    skills: {
      normal: {
        id: 1001,
        type: "active",
        name: "",
        nameKey: "[ActiveSkillName101]",
        icon: "/assets/skill-normal.png",
        conditions: "True",
        initCooltime: 0,
        maxCooltime: 0,
        levels: [
          {
            orderNumber: 1,
            characterLevel: 1,
            equipmentRarityFlags: 0,
            description: "[ActiveSkillDescription1011]",
            descriptionKey: "[ActiveSkillDescription1011]",
            subSkillIds: [],
          },
        ],
      },
      active: [
        {
          id: 1002,
          type: "active",
          name: "Bloom Strike",
          nameKey: "skill.active",
          icon: "/assets/skill-active.png",
          conditions: "True",
          initCooltime: 1,
          maxCooltime: 4,
          levels: [
            {
              orderNumber: 1,
              characterLevel: 11,
              equipmentRarityFlags: 0,
              description: "A bright attack.",
              descriptionKey: "skill.active.description",
              subSkillIds: [],
            },
            {
              orderNumber: 2,
              characterLevel: 61,
              equipmentRarityFlags: 128,
              description: "A stronger attack.",
              descriptionKey: "skill.active.upgrade",
              subSkillIds: [],
            },
          ],
        },
      ],
      passive: [
        {
          id: 1003,
          type: "passive",
          name: "Quiet Resolve",
          nameKey: "skill.passive",
          icon: "/assets/skill-passive.png",
          conditions: "",
          initCooltime: 0,
          maxCooltime: 0,
          levels: [
            {
              orderNumber: 1,
              characterLevel: 41,
              equipmentRarityFlags: 0,
              description: "Raises defense.",
              descriptionKey: "skill.passive.description",
              subSkillIds: [],
            },
          ],
        },
      ],
    },
    uniqueWeapon: {
      equipmentId: 9001,
      name: "Iris Tome",
      nameKey: "equipment.unique",
      iconId: 777,
      icon: "/assets/equipment.png",
      jobFlags: 2,
      rarityFlags: 128,
      level: 180,
      slotType: 1,
      compositeId: 33,
      exclusiveEffectId: 44,
      skillDescriptionId: 55,
      battleParameter: { Value: 500 },
      bonusParameters: [{ category: "base", type: 1, changeType: 2, value: 1200 }],
      descriptions: { ssr: "SSR weapon bonus.", ur: "UR weapon bonus.", lr: "LR weapon bonus." },
    },
    assets: {
      iconSmall: "/assets/icon-small.png",
      iconMedium: "/assets/icon-medium.png",
      iconLarge: "/assets/icon-large.png",
      iconWide: "/assets/icon-wide.png",
      iconEmotion: "/assets/icon-emotion.png",
      modelTexture: "/assets/model.png",
      effectTexture: "/assets/effect.png",
      songJp: "/assets/song-jp.wav",
      songUs: "/assets/song-us.wav",
      songShortJp: "/assets/song-short-jp.wav",
      songShortUs: "/assets/song-short-us.wav",
      elementIcon: "/assets/icon-element.png",
      jobIcon: "/assets/icon-job.png",
    },
    stories: [
      {
        id: 1,
        episodeId: 1,
        level: 0,
        rarityFlags: 1,
        title: "First memory",
        text: "The story text.",
        titleKey: "story.title.101",
        textKey: "story.text.101",
        rewardItems: [],
        audioJp: ["/assets/memory-jp-1.wav"],
        audioUs: [],
      },
    ],
    voices: [
      {
        id: 2,
        category: 3,
        unlockCondition: 0,
        unlockQuestId: 0,
        sortOrder: 1,
        subtitle: "Hello.",
        subtitleKey: "voice.subtitle.101",
        buttonText: "Greeting",
        buttonTextKey: "voice.button.101",
        audioJp: "/assets/voice-jp.wav",
        audioUs: "",
      },
    ],
  };
}
