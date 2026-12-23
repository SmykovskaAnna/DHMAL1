import { launchImageLibraryAsync } from 'expo-image-picker';
import { useEffect, useRef, useState } from 'react';
import {
  ActivityIndicator,
  Image,
  Keyboard,
  KeyboardAvoidingView,
  Modal,
  Platform,
  ScrollView,
  Text,
  TextInput,
  View,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { Action } from '@/profile/action';
import { Capture } from '@/profile/capture';
import { loadProfile, saveProfile } from '@/profile/storage';
import { colors, styles } from '@/profile/styles';

const defaultAvatar = require('../../assets/images/default-avatar.png');

export default function ProfileScreen() {
  const [name, setName] = useState('');
  const [photo, setPhoto] = useState<string | null>(null);
  const [savedPhoto, setSavedPhoto] = useState<string | null>(null);
  const [cameraOpen, setCameraOpen] = useState(false);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [picking, setPicking] = useState(false);
  const [error, setError] = useState('');
  const [status, setStatus] = useState('');
  const writing = useRef(false);
  const busy = saving || picking;

  useEffect(() => {
    let active = true;
    async function restore() {
      try {
        const profile = await loadProfile();
        if (active && profile) {
          setName(profile.name);
          setPhoto(profile.photoUri);
          setSavedPhoto(profile.photoUri);
          setStatus('Saved profile loaded');
        }
      } catch {
        if (active) {
          setError('Could not read the previous profile. You can save a new one');
        }
      } finally {
        if (active) {
          setLoading(false);
        }
      }
    }

    void restore();
    return () => {
      active = false;
    };
  }, []);

  function setDraftPhoto(uri: string) {
    setPhoto(uri);
    setError('');
    setStatus('Photo ready. Save the profile to keep it');
  }

  async function chooseFromGallery() {
    if (writing.current || picking) {
      return;
    }

    Keyboard.dismiss();
    setPicking(true);
    try {
      const result = await launchImageLibraryAsync({
        mediaTypes: ['images'],
        base64: Platform.OS === 'web',
      });

      if (result.canceled) {
        return;
      }

      const image = result.assets[0];
      if (Platform.OS === 'web') {
        if (!image.base64 || !image.mimeType?.startsWith('image/')) {
          throw new Error('Invalid image');
        }

        setDraftPhoto(`data:${image.mimeType};base64,${image.base64}`);
      } else {
        setDraftPhoto(image.uri);
      }
    } catch {
      setError('Could not choose a photo. Try again');
      setStatus('');
    } finally {
      setPicking(false);
    }
  }

  async function save() {
    if (writing.current || picking) {
      return;
    }

    const trimmed = name.trim();
    if (!trimmed) {
      setError('Enter your hero’s name');
      setStatus('');
      return;
    }

    Keyboard.dismiss();
    writing.current = true;
    setSaving(true);
    setError('');
    setStatus('');
    try {
      const profile = await saveProfile(trimmed, photo, savedPhoto);
      setName(profile.name);
      setPhoto(profile.photoUri);
      setSavedPhoto(profile.photoUri);
      setStatus('Profile saved');
    } catch {
      setError('Could not save your profile. Try again');
    } finally {
      writing.current = false;
      setSaving(false);
    }
  }

  return (
    <SafeAreaView style={styles.page}>
      <KeyboardAvoidingView
        style={styles.page}
        behavior={Platform.OS === 'ios' ? 'padding' : undefined}
      >
        <ScrollView contentContainerStyle={styles.content} keyboardShouldPersistTaps="handled">
          <Text accessibilityRole="header" style={styles.title}>
            Hero profile
          </Text>

          {loading ? (
            <View style={styles.permission}>
              <ActivityIndicator color={colors.accent} />
              <Text style={styles.body}>Loading profile…</Text>
            </View>
          ) : (
            <View style={styles.card}>
              <View style={styles.avatarFrame}>
                <Image
                  accessibilityLabel={photo ? 'Hero avatar photo' : 'Default hero avatar'}
                  source={photo ? { uri: photo } : defaultAvatar}
                  style={photo ? styles.avatar : styles.defaultAvatar}
                  resizeMode={photo ? 'cover' : 'contain'}
                  onError={() => {
                    if (photo) {
                      setPhoto(null);
                      setError('The avatar could not be displayed. You can take a new photo');
                    }
                  }}
                />
              </View>
              <Action
                title={photo ? 'Change photo' : 'Take avatar photo'}
                secondary
                disabled={busy}
                onPress={() => {
                  Keyboard.dismiss();
                  setCameraOpen(true);
                }}
              />
              <Action
                title="Choose from gallery"
                secondary
                disabled={busy}
                onPress={() => void chooseFromGallery()}
              />
              {photo !== null && (
                <Action
                  title="Remove photo"
                  secondary
                  disabled={busy}
                  onPress={() => {
                    setPhoto(null);
                    setError('');
                    setStatus('Default avatar selected. Save the profile to keep it');
                  }}
                />
              )}
              <View style={styles.field}>
                <Text style={styles.label}>Hero name</Text>
                <TextInput
                  accessibilityLabel="Hero name"
                  placeholder="Enter a name"
                  placeholderTextColor={colors.muted}
                  value={name}
                  onChangeText={(text) => {
                    setName(text);
                    setError('');
                    setStatus('');
                  }}
                  maxLength={40}
                  editable={!busy}
                  style={styles.input}
                  returnKeyType="done"
                  onSubmitEditing={() => void save()}
                />
              </View>
              <Action
                title={saving ? 'Saving…' : 'Save profile'}
                onPress={() => void save()}
                disabled={busy}
              />
              {error !== '' && (
                <Text accessibilityLiveRegion="polite" style={styles.error}>
                  {error}
                </Text>
              )}
              {status !== '' && (
                <Text accessibilityLiveRegion="polite" style={styles.status}>
                  {status}
                </Text>
              )}
            </View>
          )}
        </ScrollView>
      </KeyboardAvoidingView>

      <Modal
        visible={cameraOpen}
        animationType="slide"
        onRequestClose={() => setCameraOpen(false)}
      >
        {cameraOpen && (
          <Capture
            onClose={() => setCameraOpen(false)}
            onUsePhoto={(uri) => {
              setDraftPhoto(uri);
              setCameraOpen(false);
            }}
          />
        )}
      </Modal>
    </SafeAreaView>
  );
}