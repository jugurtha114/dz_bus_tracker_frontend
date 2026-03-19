#!/bin/bash

# DZ Bus Tracker Release APK Build Script
# This script builds a release APK using Expo Application Services (EAS)

set -e

echo "🚀 DZ Bus Tracker Release APK Builder"
echo "===================================="
echo ""

# Check if eas-cli is installed
if ! command -v eas &> /dev/null; then
    echo "📦 Installing EAS CLI..."
    npm install -g eas-cli
fi

echo "✅ Building release APK for production..."
echo "📍 API: http://api.aixofit.com:10000"
echo ""

# Build the APK
eas build --platform android --profile release --wait

echo ""
echo "✅ Build completed!"
echo "📝 Download link will be displayed above"
echo ""
echo "🔍 Next steps:"
echo "1. Download the APK from the link above"
echo "2. Test on Android device: adb install -r app-release.apk"
echo "3. Launch app and verify all features work with production API"
