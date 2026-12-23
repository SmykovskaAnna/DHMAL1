# Lab 11 - Hero profile and camera

An Expo hero profile with a name and a default avatar that can be replaced using the camera or photo gallery.

## Run

```bash
npm ci
npm start
```

Open the app in Expo Go on a phone, or press `a` with an Android emulator running. For an emulator, set **Back Camera** to **VirtualScene** and **Front Camera** to **Emulated** in the device configuration.

## Try it

1. Tap **Save profile** with an empty name to check validation.
2. Enter a name, select **Take avatar photo**, and allow camera access.
3. Switch between the rear and front cameras. Take a photo and use **Retake** to try again.
4. Select **Use photo**, then **Save profile**. Fully close Expo Go and reopen the project.
5. The same name and avatar should appear. If camera access is denied, the default avatar is still available.
6. Tap **Choose from gallery**, select an image, then tap **Save profile**. Reopen the project to check that the gallery image is still displayed.
7. Tap **Remove photo** to restore the default avatar, then tap **Save profile** to keep it.

Expo FileSystem copies the confirmed photo to the app's documents directory. AsyncStorage keeps the name and the photo URI. The default avatar comes from the lab starter files.