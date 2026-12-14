# Lab 9 - Gestures

A React Native and Expo app for opening a chamber door with a gesture combination.

## Run

```bash
npm ci
npm start
```

Open the project in Expo Go using the QR code. Press `a` for the Android emulator, `i` for the iOS simulator, or `w` for the browser.

## Try the lock

1. Select **Approach the door**.
2. Swipe through the four panels on the door in this order: **Sun**, **Water**, **Earth**, **Fire**. Draw the sequence in one stroke. Each correct panel bounces and lights a progress mark.
3. Hold **Activate seal** for roughly 0.65 seconds. A success alert appears and **Continue** opens the next stage.
4. To test failure, start the swipe at **Fire** or hold the seal before the sequence is complete. A failure alert identifies the mistake, and the progress resets.
5. Use **Back to entrance** and approach the door again to start a new attempt.

The lock uses `GestureHandlerRootView`, `GestureDetector`, `Gesture.Pan`, and `Gesture.LongPress`. Expo Haptics provides feedback on supported devices. The app uses a native React Native alert on Android and iOS, and a browser alert on web.

## Checks

```bash
npm run typecheck
npm run lint
```