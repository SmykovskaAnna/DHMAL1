import { CameraView, type CameraType, useCameraPermissions } from 'expo-camera';
import { useEffect, useRef, useState } from 'react';
import { ActivityIndicator, AppState, Image, Linking, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { Action } from './action';
import { colors, styles } from './styles';

export function Capture({
  onClose,
  onUsePhoto,
}: {
  onClose: () => void;
  onUsePhoto: (uri: string) => void;
}) {
  const camera = useRef<CameraView>(null);
  const takingPhoto = useRef(false);
  const [permission, askPermission, getPermission] = useCameraPermissions();
  const [facing, setFacing] = useState<CameraType>('back');
  const [ready, setReady] = useState(false);
  const [busy, setBusy] = useState(false);
  const [photo, setPhoto] = useState<string | null>(null);
  const [error, setError] = useState('');
  const [attempt, setAttempt] = useState(0);

  useEffect(() => {
    const listener = AppState.addEventListener('change', (state) => {
      if (state === 'active') {
        void getPermission().catch(() => setError('Could not check camera access.'));
      }
    });
    return () => listener.remove();
  }, [getPermission]);

  async function requestAccess() {
    setBusy(true);
    setError('');
    try {
      await askPermission();
    } catch {
      setError('Could not request camera access.');
    } finally {
      setBusy(false);
    }
  }

  async function capturePhoto() {
    if (!camera.current || !ready || takingPhoto.current) {
      return;
    }

    takingPhoto.current = true;
    setBusy(true);
    setError('');
    try {
      const picture = await camera.current.takePictureAsync({ quality: 0.65 });
      if (!picture?.uri) {
        throw new Error('No photo captured');
      }
      setReady(false);
      setPhoto(picture.uri);
    } catch {
      setError('Could not take a photo. Try again.');
    } finally {
      takingPhoto.current = false;
      setBusy(false);
    }
  }

  function flip() {
    setReady(false);
    setError('');
    setFacing((current) => (current === 'back' ? 'front' : 'back'));
  }

  function retake() {
    setReady(false);
    setPhoto(null);
    setError('');
  }

  return (
    <SafeAreaView style={styles.page}>
      <View style={styles.cameraContent}>
        <Action title="Back to profile" onPress={onClose} disabled={busy} secondary />
        <Text accessibilityRole="header" style={styles.title}>
          {photo ? 'Preview photo' : 'Avatar camera'}
        </Text>

        {photo ? (
          <>
            <Image
              source={{ uri: photo }}
              style={styles.preview}
              accessibilityLabel="Captured photo"
            />
            <Action title="Use photo" onPress={() => onUsePhoto(photo)} />
            <Action title="Retake" onPress={retake} secondary />
          </>
        ) : !permission ? (
          <View style={styles.permission}>
            <ActivityIndicator color={colors.accent} />
            <Text style={styles.body}>Checking camera access…</Text>
          </View>
        ) : !permission.granted ? (
          <View style={styles.permission}>
            <Text style={styles.body}>
              {permission.status === 'denied'
                ? 'Camera access was denied. You can still use the default avatar.'
                : 'Allow camera access to take an avatar photo.'}
            </Text>
            {permission.canAskAgain ? (
              <Action
                title="Allow camera"
                onPress={() => void requestAccess()}
                disabled={busy}
              />
            ) : (
              <Action
                title="Open settings"
                onPress={() => {
                  void Linking.openSettings().catch(() =>
                    setError('Could not open settings.'),
                  );
                }}
              />
            )}
          </View>
        ) : (
          <>
            <View style={styles.preview}>
              <CameraView
                key={`${facing}-${attempt}`}
                ref={camera}
                style={styles.camera}
                facing={facing}
                onCameraReady={() => setReady(true)}
                onMountError={() => {
                  setReady(false);
                  setError('The camera could not start.');
                }}
              />
            </View>
            <Text style={styles.body}>
              {facing === 'back' ? 'Rear camera' : 'Front camera'}
              {!ready && !error ? ' · Starting…' : ''}
            </Text>
            <Action
              title="Take photo"
              onPress={() => void capturePhoto()}
              disabled={!ready || busy}
            />
            <Action title="Flip camera" onPress={flip} disabled={busy} secondary />
            {!ready && error !== '' && (
              <Action
                title="Retry camera"
                onPress={() => {
                  setError('');
                  setAttempt((number) => number + 1);
                }}
                secondary
              />
            )}
          </>
        )}

        {error !== '' && (
          <Text accessibilityLiveRegion="polite" style={styles.error}>
            {error}
          </Text>
        )}
      </View>
    </SafeAreaView>
  );
}