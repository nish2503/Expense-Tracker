# Native Android config changes

After `npx @react-native-community/cli init` scaffolds the `android/` folder,
make these edits.

## 1. `android/build.gradle` (project-level)

Add the Google Services classpath inside `buildscript { dependencies { ... } }`:

```gradle
buildscript {
    dependencies {
        classpath("com.android.tools.build:gradle")
        classpath("com.facebook.react:react-native-gradle-plugin")
        classpath("com.google.gms:google-services:4.4.2")   // <-- add this
    }
}
```

## 2. `android/app/build.gradle` (app-level)

Add at the very bottom of the file:

```gradle
apply plugin: "com.google.gms.google-services"   // Firebase
apply from: "../../node_modules/react-native-vector-icons/fonts.gradle"   // Icons
```

Without the `fonts.gradle` line, all icons render as empty squares.
Without the `google-services` plugin, Firebase throws
"Default FirebaseApp is not initialized" at runtime.

## 3. Place your Firebase config file

Download `google-services.json` from Firebase Console → Project Settings →
Your apps → Android app, and place it at:

```
android/app/google-services.json
```

## 4. SHA-1 fingerprint (required for Google Sign-In)

Get your debug keystore's SHA-1:

```bash
# Windows
keytool -list -v -keystore %USERPROFILE%\.android\debug.keystore -alias androiddebugkey -storepass android -keypass android

# macOS / Linux
keytool -list -v -keystore ~/.android/debug.keystore -alias androiddebugkey -storepass android -keypass android
```

Copy the SHA1 value → Firebase Console → Project Settings → Your Android app
→ "Add fingerprint" → paste it → Save. Then re-download
`google-services.json` and replace the one in `android/app/`.

Also copy the auto-generated **Web client ID** (Firebase creates it once an
Android app with a valid SHA-1 exists) into
`src/services/authService.ts` → `configureGoogleSignIn()`.
