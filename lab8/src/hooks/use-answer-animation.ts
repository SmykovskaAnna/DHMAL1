import { useEffect } from 'react';
import {
  useAnimatedStyle,
  useSharedValue,
  withSequence,
  withSpring,
  withTiming,
} from 'react-native-reanimated';

export function useAnswerAnimation(lost: boolean) {
  const offset = useSharedValue(0);
  const cardScale = useSharedValue(1);
  const sphinxScale = useSharedValue(1);

  const cardStyle = useAnimatedStyle(() => ({
    transform: [
      { translateX: offset.get() },
      { scale: cardScale.get() },
    ],
  }));

  const sphinxStyle = useAnimatedStyle(() => ({
    transform: [{ scale: sphinxScale.get() }],
  }));

  function showResult(correct: boolean) {
    if (correct) {
      offset.set(0);
      cardScale.set(
        withSequence(
          withTiming(1.05, { duration: 150 }),
          withSpring(1),
        ),
      );
    } else {
      offset.set(
        withSequence(
          withTiming(-10, { duration: 60 }),
          withTiming(10, { duration: 100 }),
          withTiming(0, { duration: 80 }),
        ),
      );
    }
  }

  useEffect(() => {
    if (!lost) return;

    sphinxScale.set(
      withSequence(
        withTiming(1.22, { duration: 230 }),
        withTiming(1, { duration: 380 }),
      ),
    );
  }, [lost, sphinxScale]);

  return { cardStyle, sphinxStyle, showResult };
}