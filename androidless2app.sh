#!/usr/bin/env bash

#pnpm add @capacitor/core @capacitor/cli
#pnpm exec cap init
#pnpm exec cap add android
#pnpm install @capacitor/android           
pnpm run build
pnpm exec cap sync
cd android
./gradlew assembleDebug
# 7. Automatically sideload (install) to connected device
# This checks if a device is connected and installs the generated APK
echo "Attempting to install to connected device..."
ADB_DEVICE=$(adb devices | grep -w "device" | head -n 1 | awk '{print $1}')

if [ -z "$ADB_DEVICE" ]; then
    echo "Error: No Android device found connected via USB."
    echo "Please enable USB Debugging on your phone and connect it."
    exit 1
fi

echo "Found device: $ADB_DEVICE"
echo "Installing app-debug.apk..."
adb -s "$ADB_DEVICE" install -r app/build/outputs/apk/debug/app-debug.apk

if [ $? -eq 0 ]; then
    echo "✅ Success! App installed on device."
else
    echo "❌ Failed to install app."
    exit 1
fi
