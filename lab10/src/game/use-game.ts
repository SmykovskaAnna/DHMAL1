import { useEffect, useRef, useState } from 'react';

import { chapters, newGame, type Choice, type GameProgress, type Weapon } from './model';
import { downloadBackup, downloadWeapon, uploadBackup } from './remote';
import { readProgress, readWeaponImage, writeProgress, writeWeaponImage } from './storage';

async function getCachedImage(weapon: Weapon | null) {
  if (!weapon) {
    return null;
  }
  try {
    return await readWeaponImage(weapon);
  } catch {
    return null;
  }
}

async function loadLocal() {
  const progress = await readProgress();
  if (!progress) {
    return {
      progress: newGame,
      uri: null,
      status: 'No device save yet. A new adventure is ready.',
    };
  }

  const image = await getCachedImage(progress.weapon);
  const status =
    progress.weapon && !image
      ? 'Game loaded. The weapon image is unavailable. Download it again to repair the cache.'
      : 'Game loaded from this device.';
  return { progress, status, uri: image?.uri ?? null };
}

export function useGame() {
  const [progress, setProgress] = useState(newGame);
  const [imageUri, setImageUri] = useState<string | null>(null);
  const [status, setStatus] = useState('Reading the device save…');
  const [busy, setBusy] = useState(true);
  const working = useRef(true);

  useEffect(() => {
    let cancelled = false;

    async function initialize() {
      try {
        const saved = await loadLocal();
        if (cancelled) {
          return;
        }
        setProgress(saved.progress);
        setImageUri(saved.uri);
        setStatus(saved.status);
      } catch {
        if (!cancelled) {
          setStatus(
            'The device save could not be read. You can start a new adventure or restore a server backup.',
          );
        }
      } finally {
        if (!cancelled) {
          working.current = false;
          setBusy(false);
        }
      }
    }

    void initialize();
    return () => {
      cancelled = true;
    };
  }, []);

  async function run(label: string, operation: () => Promise<string>) {
    if (working.current) {
      return;
    }
    working.current = true;
    setBusy(true);
    setStatus(label);

    try {
      setStatus(await operation());
    } catch (error) {
      setStatus(error instanceof Error ? error.message : 'The operation failed. Try again.');
    } finally {
      working.current = false;
      setBusy(false);
    }
  }

  async function saveToDevice(next: GameProgress) {
    try {
      await writeProgress(next);
    } catch {
      throw new Error('Could not write the device save.');
    }
  }

  function choose(choice: Choice) {
    return run('Saving your choice…', async () => {
      const next = {
        ...progress,
        chapter: Math.min(progress.chapter + 1, chapters.length - 1),
        ending: choice.ending,
        hero: {
          ...progress.hero,
          xp: progress.hero.xp + choice.xp,
          hp: Math.max(0, Math.min(100, progress.hero.hp + choice.hp)),
        },
      };
      setProgress(next);
      await saveToDevice(next);
      return 'Progress saved on this device.';
    });
  }

  function restart() {
    return run('Starting over…', async () => {
      const next = {
        ...newGame,
        hero: { ...newGame.hero, name: progress.hero.name },
        weapon: progress.weapon,
      };

      await saveToDevice(next);
      setProgress(next);
      return 'New adventure saved on this device.';
    });
  }

  function load() {
    return run('Reading the device save…', async () => {
      let saved;
      try {
        saved = await readProgress();
      } catch {
        return 'The device save is damaged or inaccessible. Your current progress is still open.';
      }
      if (!saved) {
        return 'No device save yet.';
      }

      const image = await getCachedImage(saved.weapon);
      setProgress(saved);
      setImageUri(image?.uri ?? null);
      return saved.weapon && !image
        ? 'Game loaded. The weapon image is unavailable. Download it again to repair the cache.'
        : 'Game loaded from this device.';
    });
  }

  function equip() {
    return run('Looking for the weapon…', async () => {
      const cached = await getCachedImage(progress.weapon);
      if (cached) {
        setImageUri(cached.uri);
        return 'Weapon image loaded from this device.';
      }

      const { weapon, image } = await downloadWeapon();
      await writeWeaponImage(weapon, image);
      const next = { ...progress, weapon };
      await saveToDevice(next);
      const local = await getCachedImage(weapon);
      setProgress(next);
      setImageUri(local?.uri ?? null);
      return 'Weapon downloaded, equipped, and saved on this device.';
    });
  }

  function save() {
    return run('Saving to device and server…', async () => {
      await saveToDevice(progress);
      const image = await getCachedImage(progress.weapon);
      if (progress.weapon && !image) {
        return 'Saved on this device. Download the missing weapon image before backing up.';
      }

      try {
        await uploadBackup(progress, image?.base64 ?? null);
        return 'Saved on this device and backed up to the server.';
      } catch (error) {
        const message = error instanceof Error ? error.message : 'Server backup failed.';
        return 'Saved on this device. ' + message;
      }
    });
  }

  function restore() {
    return run('Restoring the server backup…', async () => {
      const { progress: backup, image } = await downloadBackup();
      if (backup.weapon && image) {
        await writeWeaponImage(backup.weapon, image);
      }
      await saveToDevice(backup);
      const local = await getCachedImage(backup.weapon);
      setProgress(backup);
      setImageUri(local?.uri ?? null);
      return 'Server backup restored to this device.';
    });
  }

  return { progress, imageUri, status, busy, choose, restart, save, load, equip, restore };
}