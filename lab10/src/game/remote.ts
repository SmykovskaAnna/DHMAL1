import Constants from 'expo-constants';
import { isDevice } from 'expo-device';
import { Platform } from 'react-native';

import {
  parseImage,
  parseProgress,
  parseWeapon,
  weaponImageFile,
  type GameProgress,
} from './model';

const metroHost = Constants.expoConfig?.hostUri?.split(':')[0];
let host = '127.0.0.1';

if (Platform.OS === 'android' && !isDevice) {
  host = '10.0.2.2';
} else if (Platform.OS !== 'web' && isDevice && metroHost) {
  host = metroHost;
}

const server = (process.env.EXPO_PUBLIC_SAVE_SERVER || `http://${host}:4100`).replace(/\/+$/, '');

async function request(path: string, options?: RequestInit): Promise<unknown> {
  const controller = new AbortController();
  const timeout = setTimeout(() => controller.abort(), 4500);

  try {
    let response: Response;
    try {
      response = await fetch(server + path, { ...options, signal: controller.signal });
    } catch {
      throw new Error('Could not reach the server.');
    }

    if (response.status === 404 && path === '/save') {
      throw new Error('No server backup is available.');
    }
    if (!response.ok) {
      throw new Error(`The server returned HTTP ${response.status}.`);
    }
    return await response.json();
  } catch (error) {
    if (controller.signal.aborted) {
      throw new Error('The server did not respond in time.');
    }
    if (error instanceof SyntaxError) {
      throw new Error('The server returned invalid JSON.');
    }
    throw error;
  } finally {
    clearTimeout(timeout);
  }
}

function readObject(value: unknown): Record<string, unknown> {
  if (typeof value !== 'object' || value === null) {
    throw new Error('The server returned invalid data.');
  }
  return value as Record<string, unknown>;
}

function readRemoteImage(weapon: unknown, image: unknown) {
  if (readObject(weapon).imageFile !== weaponImageFile) {
    throw new Error('The server has an older weapon image. Restart the Lab 10 server.');
  }
  return parseImage(image);
}

export async function downloadWeapon() {
  const bundle = readObject(await request('/weapon'));
  return {
    weapon: parseWeapon(bundle.weapon),
    image: readRemoteImage(bundle.weapon, bundle.imageBase64),
  };
}

export async function uploadBackup(progress: GameProgress, image: string | null) {
  await request('/save', {
    method: 'PUT',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ progress, imageBase64: image }),
  });
}

export async function downloadBackup() {
  const bundle = readObject(await request('/save'));
  const saved = readObject(bundle.progress);
  const progress = parseProgress(saved);
  const image = progress.weapon ? readRemoteImage(saved.weapon, bundle.imageBase64) : null;
  return { progress, image };
}