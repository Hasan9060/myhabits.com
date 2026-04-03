---
description: How to convert this Next.js app to an Android APK
---

Follow these steps to generate your APK and install it on your mobile phone.

### 1. Prerequisites
Make sure you have **Android Studio** installed on your computer.

### 2. Install Capacitor
Run these commands in your terminal to add native mobile support:
```bash
npm install @capacitor/core @capacitor/cli @capacitor/android
npx cap init Habits com.habits.app --web-dir out
```

### 3. Build & Export
This command will create a static version of your website in the `out` folder:
```bash
npm run build
```

### 4. Create Android Project
Run this to create the native Android code:
```bash
npx cap add android
```

### 5. Final Step: Build APK in Android Studio
1. Run `npx cap open android`. This will open **Android Studio**.
2. Wait for Android Studio to finish "Gradle Sync".
3. In Android Studio, go to the top menu: **Build > Build Bundle(s) / APK(s) > Build APK(s)**.
4. Once finished, a notification will appear. Click **Locate** to find your `app-debug.apk`.
5. Send this file to your phone (via WhatsApp, Cable, or Google Drive) and install it!

// turbo
### Quick Sync (Use this whenever you change code)
If you make changes to your code and want to update the app, run:
```bash
npm run build
npx cap sync
```
Then build the APK again in Android Studio.
