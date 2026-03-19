# Building DZ Bus Tracker Release APK

## Production Configuration

The app is configured to connect to:
- **API Server**: http://api.aixofit.com:10000
- **WebSocket**: ws://api.aixofit.com:10000/ws

## Build Methods

### Option 1: Using Expo Application Services (EAS) - Recommended

This is the easiest method and doesn't require Android SDK installation on your machine.

#### Prerequisites
```bash
npm install -g eas-cli
```

#### Build Steps
```bash
# From the dz_bus_tracker directory
eas build --platform android --wait

# Or for a specific build type:
eas build --platform android --profile production --wait
```

The APK will be built on Expo's servers and a download link will be provided.

---

### Option 2: Local Build (Requires Android SDK)

#### Prerequisites
1. **Android SDK** installed and configured
2. **ANDROID_HOME** environment variable set to SDK location
3. **Java Development Kit (JDK)** 17+ installed

#### Setup Steps

1. **Install dependencies**
   ```bash
   npm install
   ```

2. **Generate native project**
   ```bash
   npx expo prebuild --clean
   ```

3. **Configure Android SDK** (if not already done)
   Create `android/local.properties`:
   ```
   sdk.dir=/path/to/Android/Sdk
   ndk.dir=/path/to/Android/Sdk/ndk/27.1.12297006
   ```

4. **Build Release APK**
   ```bash
   cd android
   ./gradlew assembleRelease
   ```

   The APK will be generated at:
   ```
   android/app/build/outputs/apk/release/app-release.apk
   ```

5. **Build Release Bundle (AAB - for Play Store)**
   ```bash
   ./gradlew bundleRelease
   ```

   The AAB will be at:
   ```
   android/app/build/outputs/bundle/release/app-release.aab
   ```

---

## Build Configuration Files

- **eas.json** - EAS Build configuration
- **app.json** - Expo app configuration with Android settings
- **android/** - Native Android project (generated)

## API Configuration

The API endpoint is configured in:
```
src/api/endpoints.ts
```

Current production settings:
```typescript
export const API_BASE_URL = 'http://api.aixofit.com:10000';
export const WS_BASE = 'ws://api.aixofit.com:10000/ws';
```

## Release Checklist

- [x] API endpoint configured to production server
- [x] All TypeScript types validated
- [x] All GPS tracking expand params fixed
- [x] WebSocket message handlers implemented
- [x] Token refresh queue configured
- [x] Native project generated
- [x] Build configuration files created

## Post-Build

After building, test the APK with:

1. **Install on device/emulator**
   ```bash
   adb install -r app-release.apk
   ```

2. **Launch the app** and verify:
   - Authentication works
   - API connections successful
   - WebSocket connects to production
   - Maps load correctly
   - GPS tracking works

## Support

For EAS build issues, check:
- Expo documentation: https://docs.expo.dev/build/setup/
- EAS CLI documentation: https://docs.expo.dev/eas-update/introduction/

For local build issues, check:
- Android documentation: https://developer.android.com/studio/releases/gradle-plugin
- React Native Android setup: https://reactnative.dev/docs/environment-setup
