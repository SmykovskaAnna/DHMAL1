import { Alert, Image, Platform, Pressable, ScrollView, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { chapters, verdicts } from '@/game/model';
import { styles } from '@/game/styles';
import { useGame } from '@/game/use-game';

function Action({
  label,
  onPress,
  disabled,
  primary = false,
}: {
  label: string;
  onPress: () => void;
  disabled: boolean;
  primary?: boolean;
}) {
  return (
    <Pressable
      accessibilityRole="button"
      disabled={disabled}
      onPress={onPress}
      style={({ pressed }) => [
        styles.button,
        primary && styles.primaryButton,
        (disabled || pressed) && styles.dimmed,
      ]}
    >
      <Text style={[styles.buttonText, primary && styles.primaryText]}>{label}</Text>
    </Pressable>
  );
}

export default function AdventureScreen() {
  const game = useGame();
  const { progress, imageUri, status, busy } = game;
  const chapter = chapters[progress.chapter];
  const story = progress.ending ? verdicts[progress.ending] : chapter.text;

  function confirmRestart() {
    const message =
      'Your chapter, health, and experience will reset on this device. You will keep your weapon and any server backup.';
    if (Platform.OS === 'web') {
      if (globalThis.confirm(message)) {
        void game.restart();
      }
      return;
    }

    Alert.alert('Start over?', message, [
      { text: 'Cancel', style: 'cancel' },
      { text: 'Start over', style: 'destructive', onPress: () => void game.restart() },
    ]);
  }

  return (
    <SafeAreaView style={styles.page}>
      <ScrollView contentContainerStyle={styles.content}>
        <View style={styles.header}>
          <Text accessibilityRole="header" style={styles.title}>
            Doom’s Last Protocol
          </Text>
          <Text style={styles.chapterNumber}>
            Chapter {progress.chapter + 1} of {chapters.length}
          </Text>
        </View>

        <View style={styles.story}>
          <Text accessibilityRole="header" style={styles.chapterTitle}>
            {chapter.title}
          </Text>
          <Text style={styles.body}>{story}</Text>
          {chapter.choices.map((choice, index) => (
            <Action
              key={choice.label}
              label={choice.label}
              onPress={() => void game.choose(choice)}
              disabled={busy}
              primary={index === 0}
            />
          ))}
          {progress.chapter > 0 && (
            <Action label="Start over" onPress={confirmRestart} disabled={busy} />
          )}
        </View>

        <View style={styles.card}>
          <Text accessibilityRole="header" style={styles.sectionTitle}>
            {progress.hero.name}
          </Text>
          <View style={styles.stats}>
            <View style={styles.stat}>
              <Text style={styles.statValue}>{progress.hero.hp}</Text>
              <Text style={styles.label}>Health</Text>
            </View>
            <View style={styles.stat}>
              <Text style={styles.statValue}>{progress.hero.xp}</Text>
              <Text style={styles.label}>Experience</Text>
            </View>
            <View style={styles.stat}>
              <Text style={styles.statValue}>{progress.weapon?.attack ?? 0}</Text>
              <Text style={styles.label}>Weapon attack</Text>
            </View>
          </View>
          <View style={styles.weapon}>
            {imageUri && (
              <Image
                source={{ uri: imageUri }}
                style={styles.weaponImage}
                accessibilityLabel={`${progress.weapon?.name ?? 'Weapon'} illustration`}
              />
            )}
            <View style={styles.weaponDetails}>
              <Text style={styles.weaponName}>{progress.weapon?.name ?? 'Unarmed'}</Text>
              <Action
                label={imageUri ? 'Use cached weapon' : 'Download weapon'}
                onPress={() => void game.equip()}
                disabled={busy}
              />
            </View>
          </View>
        </View>

        <View style={styles.card}>
          <Text accessibilityRole="header" style={styles.sectionTitle}>
            Save and load
          </Text>
          <Text accessibilityLiveRegion="polite" style={styles.status}>
            {status}
          </Text>
          <Action label="Save & back up" onPress={() => void game.save()} disabled={busy} primary />
          <View style={styles.saveActions}>
            <View style={styles.half}>
              <Action label="Load device save" onPress={() => void game.load()} disabled={busy} />
            </View>
            <View style={styles.half}>
              <Action label="Restore backup" onPress={() => void game.restore()} disabled={busy} />
            </View>
          </View>
        </View>
      </ScrollView>
    </SafeAreaView>
  );
}