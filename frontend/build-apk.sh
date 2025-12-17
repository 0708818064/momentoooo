#!/bin/bash

# Momento APK Build Script
# This script builds the Next.js app and creates an Android APK

set -e

echo "🚀 Momento APK Build Script"
echo "=============================="

# Check if we're in the frontend directory
if [ ! -f "package.json" ]; then
    echo "❌ Error: Run this script from the frontend directory"
    exit 1
fi

# Step 1: Install dependencies if needed
if [ ! -d "node_modules" ]; then
    echo "📦 Installing dependencies..."
    npm install
fi

# Step 2: Install Capacitor if not present
if ! grep -q "@capacitor/core" package.json; then
    echo "📱 Installing Capacitor..."
    npm install @capacitor/core @capacitor/cli @capacitor/android
fi

# Step 3: Build the Next.js app for static export
echo "🔨 Building Next.js app..."
npm run build

# Step 4: Initialize Capacitor if needed
if [ ! -d "android" ]; then
    echo "🤖 Initializing Capacitor Android..."
    npx cap add android
fi

# Step 5: Sync web assets to Android
echo "🔄 Syncing to Android..."
npx cap sync android

# Step 6: Build the APK
echo "📦 Building APK..."
cd android
./gradlew assembleDebug

# Copy APK to accessible location
APK_PATH="app/build/outputs/apk/debug/app-debug.apk"
if [ -f "$APK_PATH" ]; then
    cp "$APK_PATH" "../momento-debug.apk"
    echo ""
    echo "✅ APK built successfully!"
    echo "📍 Location: $(pwd)/../momento-debug.apk"
else
    echo "❌ APK build failed. Check the build output above."
    exit 1
fi

cd ..

echo ""
echo "🎉 Done! You can now install the APK on your Android device."
