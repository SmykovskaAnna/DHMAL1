import { Asset } from 'expo-asset';
import { EncodingType, File, Paths } from 'expo-file-system';

import {
  legacyWeaponImageFile,
  parseImage,
  parseProgress,
  type GameProgress,
  type Weapon,
} from './model';

async function replaceFile(destination: File, data: string, encoding: EncodingType) {
  const draft = new File(Paths.document, destination.name + '.tmp');
  draft.create({ overwrite: true });
  await draft.write(data, { encoding });
  await draft.move(destination, { overwrite: true });
}

export async function readProgress() {
  const file = new File(Paths.document, 'savegame.json');
  if (!file.exists) {
    return null;
  }
  return parseProgress(JSON.parse(await file.text()));
}

export async function writeProgress(progress: GameProgress) {
  await replaceFile(
    new File(Paths.document, 'savegame.json'),
    JSON.stringify(progress),
    EncodingType.UTF8,
  );
}

export async function readWeaponImage(weapon: Weapon) {
  const file = new File(Paths.document, weapon.imageFile);
  const legacyFile = new File(Paths.document, legacyWeaponImageFile);

  if (!file.exists && legacyFile.exists) {
    const artwork = Asset.fromModule(require('../../server/assets/starsteel.jpg'));
    await artwork.downloadAsync();
    if (!artwork.localUri) {
      return null;
    }

    const base64 = await new File(artwork.localUri).base64();
    await writeWeaponImage(weapon, base64);
  }

  if (!file.exists) {
    return null;
  }

  const base64 = parseImage(await file.base64());
  if (legacyFile.exists) {
    legacyFile.delete();
  }
  return { uri: file.uri, base64 };
}

export async function writeWeaponImage(weapon: Weapon, image: string) {
  await replaceFile(
    new File(Paths.document, weapon.imageFile),
    parseImage(image),
    EncodingType.Base64,
  );
}