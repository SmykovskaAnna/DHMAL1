import { Asset } from 'expo-asset';

import {
  legacyWeaponImageFile,
  parseImage,
  parseProgress,
  type GameProgress,
  type Weapon,
} from './model';

const saveKey = 'lab10:savegame.json';

export async function readProgress() {
  const content = localStorage.getItem(saveKey);
  return content === null ? null : parseProgress(JSON.parse(content));
}

export async function writeProgress(progress: GameProgress) {
  localStorage.setItem(saveKey, JSON.stringify(progress));
}

export async function readWeaponImage(weapon: Weapon) {
  const oldKey = 'lab10:' + legacyWeaponImageFile;
  const hasLegacyImage = localStorage.getItem(oldKey) !== null;
  let content = localStorage.getItem('lab10:' + weapon.imageFile);

  if (!content && hasLegacyImage) {
    const artwork = Asset.fromModule(require('../../server/assets/starsteel.jpg'));
    const response = await fetch(artwork.uri);
    if (!response.ok) {
      return null;
    }

    const bytes = new Uint8Array(await response.arrayBuffer());
    let binary = '';
    for (const byte of bytes) {
      binary += String.fromCharCode(byte);
    }
    content = btoa(binary);
    await writeWeaponImage(weapon, content);
  }

  if (!content) {
    return null;
  }

  const base64 = parseImage(content);
  if (hasLegacyImage) {
    localStorage.removeItem(oldKey);
  }
  return { uri: 'data:image/jpeg;base64,' + base64, base64 };
}

export async function writeWeaponImage(weapon: Weapon, image: string) {
  localStorage.setItem('lab10:' + weapon.imageFile, parseImage(image));
}