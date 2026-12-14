import * as Haptics from 'expo-haptics';
import { StatusBar } from 'expo-status-bar';
import { useEffect, useRef, useState } from 'react';
import {
  Alert,
  Animated,
  BackHandler,
  Image,
  Platform,
  Pressable,
  ScrollView,
  Text,
  useWindowDimensions,
  View,
} from 'react-native';
import { Gesture, GestureDetector, GestureHandlerRootView } from 'react-native-gesture-handler';
import { SafeAreaProvider, SafeAreaView } from 'react-native-safe-area-context';

import { styles } from './styles';

const panels = [
  { label: 'Sun', symbol: '☀️', x: 269 / 1000, y: 384 / 1014 },
  { label: 'Water', symbol: '💧', x: 427 / 1000, y: 384 / 1014 },
  { label: 'Earth', symbol: '🌍', x: 589 / 1000, y: 384 / 1014 },
  { label: 'Fire', symbol: '🔥', x: 744 / 1000, y: 383 / 1014 },
] as const;
const panelDiameter = 116 / 1000;
const combination = [0, 1, 2, 3];
const sealDuration = 650;
const doorImage = require('./assets/door.png');

type Screen = 'entrance' | 'lock' | 'chamber';

function showAlert(title: string, message: string) {
  if (Platform.OS === 'web') {
    globalThis.alert(`${title}\n\n${message}`);
  } else {
    Alert.alert(title, message);
  }
}

function Button({ title, onPress }: { title: string; onPress: () => void }) {
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={title}
      onPress={onPress}
      style={({ pressed }) => [styles.button, pressed && styles.pressed]}
    >
      <Text style={styles.buttonText}>{title}</Text>
      <Text accessible={false} style={styles.buttonArrow}>→</Text>
    </Pressable>
  );
}

function DoorPanels({ progress, onStart, onMove, onFinish }: {
  progress: number;
  onStart: () => void;
  onMove: (panel: number) => void;
  onFinish: (success: boolean) => void;
}) {
  const [size, setSize] = useState({ width: 0, height: 0 });
  const [pulse] = useState(() => new Animated.Value(1));

  function visit(x: number, y: number) {
    const radius = Math.max(19, size.width * 0.076);
    const panel = panels.findIndex((point) =>
      Math.hypot(x - point.x * size.width, y - point.y * size.height) <= radius,
    );
    if (panel >= 0) {
      onMove(panel);
    }
  }

  useEffect(() => {
    if (progress === 0) {
      return;
    }

    pulse.setValue(0.85);
    const bounce = Animated.spring(pulse, {
      toValue: 1,
      speed: 26,
      bounciness: 12,
      useNativeDriver: Platform.OS !== 'web',
    });
    bounce.start();
    return () => bounce.stop();
  }, [progress, pulse]);

  const trace = Gesture.Pan()
    .minDistance(0)
    .runOnJS(true)
    .onBegin(({ x, y }) => {
      onStart();
      visit(x, y);
    })
    .onUpdate(({ x, y }) => visit(x, y))
    .onFinalize((_event, success) => onFinish(success));

  return (
    <View style={styles.doorFrame}>
      <GestureDetector gesture={trace} touchAction="none">
        <View
          collapsable={false}
          testID="door-panels"
          style={styles.door}
          accessibilityLabel="Wooden door with four gesture panels"
          onLayout={({ nativeEvent }) => setSize(nativeEvent.layout)}
        >
          <Image
            source={doorImage}
            style={styles.doorImage}
            resizeMode="stretch"
          />
          {panels.map(({ label, x, y }, index) => {
            const diameter = size.width * panelDiameter;
            const active = index < progress;
            return (
              <View
                key={label}
                pointerEvents="none"
                style={[
                  styles.panelMark,
                  {
                    left: `${x * 100}%`,
                    top: `${y * 100}%`,
                    width: diameter,
                    height: diameter,
                    marginLeft: -diameter / 2,
                    marginTop: -diameter / 2,
                  },
                  active && styles.activePanel,
                ]}
              >
                {active && (
                  <Animated.View
                    style={[
                      styles.panelFill,
                      { transform: [{ scale: index === progress - 1 ? pulse : 1 }] },
                    ]}
                  />
                )}
              </View>
            );
          })}
        </View>
      </GestureDetector>
    </View>
  );
}

function Seal({ ready, onActivate }: { ready: boolean; onActivate: () => void }) {
  const hold = Gesture.LongPress()
    .minDuration(sealDuration)
    .runOnJS(true)
    .onStart(onActivate);

  return (
    <GestureDetector gesture={hold} touchAction="pan-y">
      <View
        style={[styles.seal, ready && styles.activeSeal]}
        accessible
        accessibilityRole="button"
        accessibilityLabel="Activate seal"
        accessibilityHint="Hold to unlock after tracing the combination"
        accessibilityActions={[{ name: 'activate' }]}
        onAccessibilityAction={onActivate}
      >
        <Text style={[styles.sealText, ready && styles.activeSealText]}>Hold to activate seal</Text>
      </View>
    </GestureDetector>
  );
}

function ChamberLock({ onOpen, wide, compact }: {
  onOpen: () => void;
  wide: boolean;
  compact: boolean;
}) {
  const attempt = useRef({ step: 0, lastPanel: -1, wrong: false });
  const opened = useRef(false);
  const [progress, setProgress] = useState(0);
  const [unlocked, setUnlocked] = useState(false);
  const [error, setError] = useState('');

  function rejectAttempt(message: string) {
    attempt.current = { step: 0, lastPanel: -1, wrong: false };
    setProgress(0);
    setError(message);
    if (Platform.OS !== 'web') {
      void Haptics.notificationAsync(Haptics.NotificationFeedbackType.Error).catch(() => {});
    }
    showAlert('Lock stays closed', message);
  }

  function startTrace() {
    attempt.current = { step: 0, lastPanel: -1, wrong: false };
    setProgress(0);
    setError('');
  }

  function visitPanel(panel: number) {
    const current = attempt.current;
    if (current.wrong || panel === current.lastPanel || current.step === combination.length) {
      return;
    }

    current.lastPanel = panel;
    if (panel !== combination[current.step]) {
      current.wrong = true;
      return;
    }

    current.step += 1;
    setProgress(current.step);
    if (Platform.OS !== 'web') {
      void Haptics.selectionAsync().catch(() => {});
    }
  }

  function finishTrace(success: boolean) {
    const { step, wrong } = attempt.current;
    if (wrong) {
      rejectAttempt('Wrong panel. The combination has been reset.');
    } else if (step > 0 && (!success || step !== combination.length)) {
      rejectAttempt('Trace all four panels in one stroke. The combination has been reset');
    }
  }

  function activateSeal() {
    if (opened.current) {
      return;
    }

    if (attempt.current.step !== combination.length) {
      rejectAttempt('Trace the full combination before holding the seal');
      return;
    }

    opened.current = true;
    setUnlocked(true);
    if (Platform.OS !== 'web') {
      void Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success).catch(() => {});
    }
    showAlert('Lock opened', 'The door is unlocked. Continue to the next stage');
  }

  const ready = progress === combination.length;
  const progressLabel = `${progress} of ${combination.length} panels selected`;
  let status = progressLabel;

  if (unlocked) {
    status = 'Door unlocked';
  } else if (ready) {
    status = 'Combination accepted. Hold the seal';
  }

  return (
    <View style={[styles.lockScreen, compact && styles.compactLockScreen]}>
      <View style={styles.pageTitle}>
        <Text accessibilityRole="header" style={styles.heading}>The chamber door</Text>
        {!unlocked && (
          <Text style={styles.body}>Swipe across the four symbols in one stroke</Text>
        )}
      </View>

      <View style={[styles.lockLayout, wide && styles.wideLayout]}>
        {unlocked ? (
          <View style={[styles.successPanel, wide && styles.wideColumn]}>
            <Text accessible={false} style={styles.successGlyph}>✓</Text>
            <Text accessibilityRole="header" style={styles.successTitle}>Seal opened</Text>
          </View>
        ) : (
          <View style={[wide && styles.wideColumn, compact && styles.compactDoor]}>
            <DoorPanels
              progress={progress}
              onStart={startTrace}
              onMove={visitPanel}
              onFinish={finishTrace}
            />
          </View>
        )}

        <View style={[styles.lock, wide && styles.wideColumn, compact && styles.compactLock]}>
          <Text accessibilityRole="header" style={styles.lockTitle}>Lock sequence</Text>
          <View style={styles.progress} accessible accessibilityLabel={progressLabel}>
            {panels.map(({ label, symbol }, index) => {
              const active = index < progress;
              return (
                <View key={label} style={styles.step}>
                  <View style={[styles.mark, active && styles.activeMark]}>
                    <Text style={[styles.markSymbol, active && styles.activeMarkText]}>
                      {symbol}
                    </Text>
                  </View>
                  <Text style={[styles.markLabel, active && styles.activeMarkText]}>
                    {label}
                  </Text>
                </View>
              );
            })}
          </View>

          <Text
            accessibilityLiveRegion="polite"
            style={[styles.status, ready && styles.readyStatus, !!error && styles.error]}
          >
            {error || status}
          </Text>

          {unlocked ? (
            <Button title="Continue" onPress={onOpen} />
          ) : (
            <Seal ready={ready} onActivate={activateSeal} />
          )}
        </View>
      </View>
    </View>
  );
}

export default function App() {
  const [screen, setScreen] = useState<Screen>('entrance');
  const { width, height } = useWindowDimensions();
  const wide = width >= 720;
  const compact = !wide && height < 740;

  useEffect(() => {
    if (screen === 'entrance') {
      return;
    }

    const subscription = BackHandler.addEventListener('hardwareBackPress', () => {
      setScreen('entrance');
      return true;
    });
    return () => subscription.remove();
  }, [screen]);

  return (
    <GestureHandlerRootView style={styles.root}>
      <SafeAreaProvider>
        <SafeAreaView style={styles.root}>
          <StatusBar style="dark" />
          <ScrollView contentContainerStyle={styles.content}>
            {screen !== 'entrance' && (
              <View style={styles.navigation}>
                <Pressable
                  accessibilityRole="button"
                  accessibilityLabel="Back to entrance"
                  onPress={() => setScreen('entrance')}
                  style={styles.back}
                >
                  <Text style={styles.backText}>← Entrance</Text>
                </Pressable>
              </View>
            )}
            {screen === 'lock' && (
              <ChamberLock wide={wide} compact={compact} onOpen={() => setScreen('chamber')} />
            )}
            {screen === 'entrance' && (
              <View style={[styles.entrance, wide && styles.wideLayout]}>
                <View style={[styles.entranceCopy, wide && styles.wideColumn]}>
                  <Text accessibilityRole="header" style={styles.heroHeading}>
                    The chamber entrance
                  </Text>
                  <Text style={styles.body}>
                    Four symbols seal the door. Trace their sequence to get inside
                  </Text>
                  <Button title="Approach the door" onPress={() => setScreen('lock')} />
                </View>
                <View
                  style={[
                    styles.entranceArt,
                    wide && styles.wideColumn,
                    compact && styles.compactEntranceArt,
                  ]}
                >
                  <View style={styles.doorFrame}>
                    <View style={styles.door}>
                      <Image
                        source={doorImage}
                        style={styles.doorImage}
                        resizeMode="stretch"
                        accessibilityLabel="The sealed wooden door"
                      />
                    </View>
                  </View>
                </View>
              </View>
            )}
            {screen === 'chamber' && (
              <View style={styles.chamber}>
                <Text accessible={false} style={styles.successGlyph}>✓</Text>
                <Text accessibilityRole="header" style={styles.successTitle}>Inside the chamber</Text>
                <Text style={styles.chamberBody}>The door is open. You reached the next stage</Text>
              </View>
            )}
          </ScrollView>
        </SafeAreaView>
      </SafeAreaProvider>
    </GestureHandlerRootView>
  );
}