import { useAudioPlayer } from 'expo-audio';
import { useEffect, useState } from 'react';
import {
  Button,
  Image,
  Keyboard,
  KeyboardAvoidingView,
  Platform,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  View,
} from 'react-native';
import Animated from 'react-native-reanimated';
import { SafeAreaView } from 'react-native-safe-area-context';

import { useAnswer } from '@/hooks/use-answer';
import { useAnswerAnimation } from '@/hooks/use-answer-animation';
import { usePuzzleLayout } from '@/hooks/use-puzzle-layout';
import { usePuzzleTimer } from '@/hooks/use-puzzle-timer';

const questions = [
  {
    text: 'Which big cat does the sphinx look like?',
    answers: ['lion', 'a lion'],
  },
  {
    text: 'What does the sphinx use to fly?',
    answers: ['wings', 'its wings'],
  },
  {
    text: 'What is the long hair around the sphinx’s head called?',
    answers: ['mane', 'a mane', 'its mane'],
  },
];
const timeLimit = 30;

type Stage = 'ready' | 'question' | 'correct' | 'wrong' | 'won';

export default function Index() {
  const [stage, setStage] = useState<Stage>('ready');
  const [questionIndex, setQuestionIndex] = useState(0);
  const question = questions[questionIndex];

  const { answer, setAnswer, isCorrect } = useAnswer(question.answers);
  const { landscape, imageSize } = usePuzzleLayout();
  const timer = usePuzzleTimer(timeLimit);
  const timedOut = stage === 'question' && timer.expired;
  const lost = timedOut || stage === 'wrong';
  const { cardStyle, sphinxStyle, showResult } = useAnswerAnimation(lost);
  const growl = useAudioPlayer(require('../../assets/sphinx-growl.wav'));

  useEffect(() => {
    if (!lost) return;

    Keyboard.dismiss();
    growl
      .seekTo(0)
      .then(() => growl.play())
      .catch((error: unknown) => {
        console.warn('Could not play the sphinx sound.', error);
      });
  }, [growl, lost]);

  function openQuestion(index: number) {
    setQuestionIndex(index);
    setAnswer('');
    setStage('question');
    timer.start();
  }

  function submitAnswer() {
    if (stage !== 'question' || timer.hasExpired() || !answer.trim()) return;

    const correct = isCorrect();
    showResult(correct);
    timer.stop();

    if (!correct) {
      setStage('wrong');
      return;
    }

    Keyboard.dismiss();
    setStage(questionIndex === questions.length - 1 ? 'won' : 'correct');
  }

  return (
    <SafeAreaView style={styles.screen}>
      <KeyboardAvoidingView
        behavior="padding"
        enabled={Platform.OS !== 'web'}
        style={styles.keyboardArea}
      >
        <ScrollView
          contentContainerStyle={styles.scroll}
          keyboardDismissMode="none"
          keyboardShouldPersistTaps="handled"
        >
          <View style={[styles.layout, landscape && styles.landscape]}>
            <Animated.View
              style={[
                styles.picture,
                { width: imageSize, height: imageSize },
                sphinxStyle,
              ]}
            >
              <Image
                source={require('../../assets/images/sphinx.png')}
                style={styles.image}
                resizeMode="contain"
                accessible
                accessibilityLabel="A sphinx with a mane, feathered wings, and curled horns"
              />
            </Animated.View>

            <Animated.View style={[styles.card, landscape && styles.wideCard, cardStyle]}>
              <Text accessibilityRole="header" style={styles.title}>
                The Sphinx’s Riddles
              </Text>

              {stage === 'ready' && (
                <>
                  <Text style={styles.body}>
                    Use the picture to solve three riddles. You have {timeLimit} seconds for each.
                    {' '}One wrong answer ends the game.
                  </Text>
                  <Button color="#87511d" title="Start" onPress={() => openQuestion(0)} />
                </>
              )}

              {stage === 'question' && !timedOut && (
                <>
                  <View style={styles.details}>
                    <Text style={styles.meta}>
                      Riddle {questionIndex + 1} of {questions.length}
                    </Text>
                    <Text style={styles.meta}>{timer.seconds} s left</Text>
                  </View>
                  <Text style={styles.body}>{question.text}</Text>
                  <TextInput
                    accessibilityLabel="Your answer"
                    autoCapitalize="none"
                    autoCorrect={false}
                    onChangeText={setAnswer}
                    onSubmitEditing={submitAnswer}
                    placeholder="Your answer"
                    placeholderTextColor="#6d6154"
                    returnKeyType="done"
                    style={styles.input}
                    value={answer}
                  />
                  <Button color="#87511d" title="Check answer" onPress={submitAnswer} />
                </>
              )}

              {stage === 'correct' && (
                <>
                  <Text accessibilityLiveRegion="polite" style={styles.success}>
                    Correct!
                  </Text>
                  <Button
                    color="#87511d"
                    title="Next riddle"
                    onPress={() => openQuestion(questionIndex + 1)}
                  />
                </>
              )}

              {stage === 'won' && (
                <>
                  <Text accessibilityLiveRegion="polite" style={styles.success}>
                    You solved all three riddles!
                  </Text>
                  <Button color="#87511d" title="Play again" onPress={() => openQuestion(0)} />
                </>
              )}

              {lost && (
                <>
                  <Text accessibilityLiveRegion="polite" style={styles.error}>
                    {timedOut ? 'Time’s up!' : 'Wrong answer!'} The sphinx devoured you.
                  </Text>
                  <Button color="#87511d" title="Try again" onPress={() => openQuestion(0)} />
                </>
              )}
            </Animated.View>
          </View>
        </ScrollView>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  screen: {
    flex: 1,
    backgroundColor: '#201711',
  },
  keyboardArea: {
    flex: 1,
  },
  scroll: {
    flexGrow: 1,
    justifyContent: 'center',
    paddingHorizontal: 24,
    paddingVertical: 20,
  },
  layout: {
    width: '100%',
    maxWidth: 700,
    alignSelf: 'center',
    alignItems: 'center',
    gap: 20,
  },
  landscape: {
    flexDirection: 'row-reverse',
    justifyContent: 'center',
  },
  picture: {
    flexShrink: 0,
  },
  image: {
    width: '100%',
    height: '100%',
  },
  card: {
    width: '100%',
    maxWidth: 400,
    gap: 14,
    padding: 20,
    borderRadius: 16,
    backgroundColor: '#fff3df',
  },
  wideCard: {
    flex: 1,
    width: 'auto',
  },
  title: {
    color: '#302017',
    fontSize: 24,
    fontWeight: '700',
  },
  details: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    justifyContent: 'space-between',
    gap: 8,
  },
  meta: {
    color: '#734015',
    fontSize: 14,
    fontWeight: '600',
  },
  body: {
    color: '#302017',
    fontSize: 17,
    lineHeight: 24,
  },
  input: {
    minHeight: 44,
    paddingHorizontal: 12,
    paddingVertical: 8,
    borderWidth: 1,
    borderColor: '#9b7d5c',
    borderRadius: 8,
    color: '#302017',
    backgroundColor: '#fffaf3',
    fontSize: 16,
  },
  success: {
    color: '#24592e',
    fontSize: 17,
    fontWeight: '600',
  },
  error: {
    color: '#951f23',
    fontSize: 17,
    fontWeight: '600',
  },
});