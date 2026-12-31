#!/bin/bash
# Run in a disposable build directory, with JDK 21 and Android SDK 36.
set -eu
src=$(cd "$(dirname "$0")" && pwd)
tools="$ANDROID_HOME/build-tools/36.0.0"
jar="$ANDROID_HOME/platforms/android-36/android.jar"
export PATH="$JAVA_HOME/bin:$tools:$PATH"
aapt2 link -I "$jar" --manifest "$src/AndroidManifest.xml" --min-sdk-version 29 --target-sdk-version 36 -o test.apk
javac --release 11 -cp "$jar" -d classes "$src"/*.java
"$tools/d8" --lib "$jar" --min-api 29 classes/test/trblaze/upload/*.class
zip -q test.apk classes.dex
"$tools/zipalign" -f 4 test.apk aligned.apk
if [ ! -f fixture.jks ]; then
    "$JAVA_HOME/bin/keytool" -genkeypair -alias test -dname CN=Fixture -keyalg RSA -keystore fixture.jks -storepass android -validity 2
fi
"$tools/apksigner" sign --ks fixture.jks --ks-pass pass:android --out picker.apk aligned.apk
