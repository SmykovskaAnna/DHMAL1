import AsyncStorage from '@react-native-async-storage/async-storage';
import { File, Paths } from 'expo-file-system';
import { Platform } from 'react-native';

export type HeroProfile = {
  name: string;
  photoUri: string | null;
};

const key = 'lab11:hero-profile';
const imageExtension = /^\.[a-z0-9]{1,10}$/;

function savedPhoto(uri: string) {
  const name = uri.split('/').pop();
  if (!name || !/^avatar-[0-9]+\.[a-z0-9]{1,10}$/.test(name)) {
    return null;
  }

  return new File(Paths.document, name);
}

export async function loadProfile(): Promise<HeroProfile | null> {
  const raw = await AsyncStorage.getItem(key);
  if (!raw) {
    return null;
  }

  const profile: Partial<HeroProfile> | null = JSON.parse(raw);
  if (!profile || typeof profile.name !== 'string' || !profile.name.trim()) {
    throw new Error('Invalid hero profile');
  }

  let photoUri: string | null = null;
  if (typeof profile.photoUri === 'string') {
    if (Platform.OS === 'web') {
      photoUri = profile.photoUri.startsWith('data:image/') ? profile.photoUri : null;
    } else {
      const file = savedPhoto(profile.photoUri);
      photoUri = file?.exists ? file.uri : null;
    }
  }

  return { name: profile.name.trim(), photoUri };
}

function removePhoto(file: File | null) {
  try {
    if (file?.exists) {
      file.delete();
    }
  } catch {
    // Cleanup must not affect a profile that was already saved.
  }
}

export async function saveProfile(
  name: string,
  draftUri: string | null,
  previousUri: string | null,
): Promise<HeroProfile> {
  let photoUri = draftUri;
  let newFile: File | null = null;

  try {
    if (Platform.OS !== 'web' && draftUri && draftUri !== previousUri) {
      const source = new File(draftUri);
      const extension = source.extension.toLowerCase();
      const suffix = imageExtension.test(extension) ? extension : '.jpg';
      newFile = new File(Paths.document, `avatar-${Date.now()}${suffix}`);
      await source.copy(newFile);
      photoUri = newFile.uri;
    }

    const profile = { name, photoUri };
    await AsyncStorage.setItem(key, JSON.stringify(profile));

    if (Platform.OS !== 'web' && previousUri && previousUri !== photoUri) {
      removePhoto(savedPhoto(previousUri));
    }
    return profile;
  } catch (error) {
    removePhoto(newFile);
    throw error;
  }
}