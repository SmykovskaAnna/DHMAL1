import { Dimensions, Platform, useWindowDimensions } from 'react-native';

export function usePuzzleLayout() {
  const windowSize = useWindowDimensions();
  // The keyboard can shrink the window without rotating the phone.
  const { width, height } = Platform.OS === 'web' ? windowSize : Dimensions.get('screen');
  const landscape = width > height;

  return {
    landscape,
    imageSize: landscape ? Math.min(height - 56, 280) : Math.min(width - 48, 280),
  };
}