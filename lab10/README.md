# Lab 10 - Saving and loading files

Doom’s Last Protocol is a short Expo adventure about Anna, an engineer trying to escape Doctor Doom’s fortress. The game saves each choice, including the reactor decision that determines the ending.

## Run

From the project directory, run `npm ci`. Start the demo server and the Expo app in separate terminals.

```bash
npm run server
```

```bash
npm start
```

Open the app in Expo Go on a phone connected to the same Wi-Fi network. The server listens on port 4100. If the device needs an explicit address, add `EXPO_PUBLIC_SAVE_SERVER=http://192.168.1.10:4100` to `.env.local` with your computer's LAN IP and restart Expo.

## Try it

1. Make a choice at the outer gate, then close and reopen the app. It resumes at the armory.
2. Select **Download weapon** to fetch the Doomsteel Blade and store its picture on the device.
3. Select **Save & back up** to write the local save and send the progress and weapon image to the server.
4. Stop the server, reopen the game, and select **Load device save**. The chapter, statistics, and cached image still work. **Save & back up** reports the server error after saving locally.
5. Restart the server and select **Restore backup** to restore the server copy to the device.
6. Select **Start over** in the story panel to replay from the outer gate. The local chapter, health, and experience reset. Your weapon and any existing server backup are kept.

Expo FileSystem stores `savegame.json` and `doomsteel.jpg` in the app's documents directory. The web preview uses browser storage. A failed or missing local save starts with a playable new game. An unreadable weapon image leaves the hero's progress available and can be downloaded again.

The weapon uses a geometric vector illustration exported as a JPEG. Older saves can load the replacement picture with their existing progress.

The demonstration server uses one save slot in `server/data/savegame.json`. Its backup includes both the game data and weapon image.