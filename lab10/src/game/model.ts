export const verdicts = {
  reactor:
    'Doom speaks over the intercom. “You kept your word. The gate is open.” You leave as the fortress lights come back on.',
  escape:
    'The service exit unlocks. As you step outside, Doom speaks over the intercom. “You found your own way out. Remember that it was your choice.”',
};

type Ending = keyof typeof verdicts;

export type Choice = {
  label: string;
  xp: number;
  hp: number;
  ending?: Ending;
};

type Chapter = {
  title: string;
  text: string;
  choices: Choice[];
};

export const chapters: Chapter[] = [
  {
    title: 'The Outer Gate',
    text: 'Doctor Doom speaks over the intercom. Restart his fortress reactor and he will open the exit. A sentry drone blocks your way.',
    choices: [
      { label: 'Slip past the drone', xp: 15, hp: 0 },
      { label: 'Disable the drone', xp: 25, hp: -8 },
    ],
  },
  {
    title: 'The Armory',
    text: 'An armory terminal offers the Doomsteel Blade. To equip it, select Download weapon before heading to the reactor.',
    choices: [
      { label: 'Take the service corridor', xp: 15, hp: 0 },
      { label: 'Cut through the workshop', xp: 20, hp: -5 },
    ],
  },
  {
    title: 'The Reactor',
    text: 'The control panel has enough power for one action. Follow Doom’s instructions or use the remaining power to unlock a service exit.',
    choices: [
      { label: 'Restart the reactor', xp: 25, hp: 0, ending: 'reactor' },
      { label: 'Power the service exit', xp: 20, hp: 0, ending: 'escape' },
    ],
  },
  {
    title: 'Doom’s Verdict',
    text: 'The exit opens. Doom watches as you leave the fortress.',
    choices: [],
  },
];

export const weaponImageFile = 'doomsteel.jpg';
export const legacyWeaponImageFile = 'starsteel.jpg';

export type Weapon = {
  id: 'starsteel-v1';
  name: string;
  attack: number;
  imageFile: typeof weaponImageFile;
};

export type GameProgress = {
  version: 1;
  chapter: number;
  hero: {
    name: string;
    xp: number;
    hp: number;
  };
  weapon: Weapon | null;
  ending?: Ending;
};

export const newGame: GameProgress = {
  version: 1,
  chapter: 0,
  hero: { name: 'Anna', xp: 0, hp: 100 },
  weapon: null,
};

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === 'object' && value !== null;
}

function isInteger(value: unknown, min: number, max: number): value is number {
  return typeof value === 'number' && Number.isSafeInteger(value) && value >= min && value <= max;
}

export function parseWeapon(value: unknown): Weapon {
  if (
    !isRecord(value) ||
    value.id !== 'starsteel-v1' ||
    (value.imageFile !== weaponImageFile && value.imageFile !== legacyWeaponImageFile) ||
    typeof value.name !== 'string' ||
    !value.name.trim() ||
    !isInteger(value.attack, 1, 100)
  ) {
    throw new Error('Weapon data is invalid.');
  }

  const name = value.name === 'Starsteel Blade' ? 'Doomsteel Blade' : value.name;
  return {
    id: value.id,
    imageFile: weaponImageFile,
    name,
    attack: value.attack,
  };
}

export function parseProgress(value: unknown): GameProgress {
  if (
    !isRecord(value) ||
    value.version !== 1 ||
    !isInteger(value.chapter, 0, chapters.length - 1) ||
    !isRecord(value.hero) ||
    typeof value.hero.name !== 'string' ||
    !value.hero.name.trim() ||
    !isInteger(value.hero.xp, 0, 10000) ||
    !isInteger(value.hero.hp, 0, 100) ||
    (value.ending !== undefined &&
      (value.chapter !== chapters.length - 1 ||
        (value.ending !== 'reactor' && value.ending !== 'escape')))
  ) {
    throw new Error('Save data is invalid.');
  }

  const name = value.hero.name === 'Elara' ? newGame.hero.name : value.hero.name;

  return {
    version: 1,
    chapter: value.chapter,
    hero: { name, xp: value.hero.xp, hp: value.hero.hp },
    weapon: value.weapon === null ? null : parseWeapon(value.weapon),
    ending: value.ending,
  };
}

export function parseImage(value: unknown): string {
  if (
    typeof value !== 'string' ||
    !value.startsWith('/9j/') ||
    value.length > 1_500_000 ||
    value.length % 4 !== 0 ||
    !/^[A-Za-z0-9+/]+={0,2}$/.test(value)
  ) {
    throw new Error('The weapon image is invalid.');
  }
  return value;
}