#!/bin/sh
# Builds files/player-tracker-tv.apk (put on a TV by hand) and files/player-tracker-tv.aab (the kind Google Play takes). Usage: sh tv-app/build.sh <key folder, outside this repo>
set -e
KEYS="${1:?Give a folder outside this repo for the signing key}"; HERE="$(cd "$(dirname "$0")" && pwd)"; OUT="$(mktemp -d)"
JAR="${ANDROID_JAR:-/usr/lib/android-sdk/platforms/android-23/android.jar}"
mkdir -p "$KEYS" "$OUT/classes"
case "$(cd "$KEYS" && pwd)/" in "$(cd "$HERE/.." && pwd)"/*) echo "The key folder can't be inside the website: it's public."; exit 1;; esac
[ -f "$KEYS/pw" ] || (umask 077; head -c 24 /dev/urandom | base64 | tr -d '/+=' > "$KEYS/pw")
[ -f "$KEYS/player-tracker-tv.jks" ] || keytool -genkeypair -keystore "$KEYS/player-tracker-tv.jks" -storepass:file "$KEYS/pw" -keypass:file "$KEYS/pw" -alias tv -keyalg RSA -keysize 2048 -validity 10950 -dname "CN=Player Tracker TV"
javac -nowarn -source 8 -target 8 -bootclasspath "$JAR" -d "$OUT/classes" "$HERE"/src/com/playertracker/tv/*.java
dalvik-exchange --dex --min-sdk-version=23 --output="$OUT/classes.dex" "$OUT/classes"
aapt package -f -M "$HERE/AndroidManifest.xml" -S "$HERE/res" -I "$JAR" -F "$OUT/a.apk"
(cd "$OUT" && aapt add a.apk classes.dex >/dev/null)
zipalign -f 4 "$OUT/a.apk" "$OUT/b.apk"
apksigner sign --ks "$KEYS/player-tracker-tv.jks" --ks-pass "file:$KEYS/pw" --out "$HERE/../files/player-tracker-tv.apk" "$OUT/b.apk"
# The Play store file (.aab): the same app, repacked the way Google Play wants it.
mkdir -p "$OUT/p" "$OUT/b/base/manifest" "$OUT/b/base/dex"
aapt2 compile --dir "$HERE/res" -o "$OUT/res.zip"
aapt2 link --proto-format --auto-add-overlay -I "$JAR" --manifest "$HERE/AndroidManifest.xml" -o "$OUT/p.apk" "$OUT/res.zip"
(cd "$OUT/p" && unzip -q ../p.apk && mv AndroidManifest.xml ../b/base/manifest/ && mv resources.pb res ../b/base/)
cp "$OUT/classes.dex" "$OUT/b/base/dex/"
printf '\012\010\022\0061.17.2' > "$OUT/b/BundleConfig.pb"   # which bundle format this is
AAB="$HERE/../files/player-tracker-tv.aab"; rm -f "$AAB"
(cd "$OUT/b" && zip -q -X -r "$OUT/c.aab" BundleConfig.pb base)
jarsigner -keystore "$KEYS/player-tracker-tv.jks" -storepass:file "$KEYS/pw" -digestalg SHA-256 -sigalg SHA256withRSA -signedjar "$AAB" "$OUT/c.aab" tv >/dev/null
rm -rf "$OUT" "$HERE/../files/player-tracker-tv.apk.idsig"
echo "Made files/player-tracker-tv.apk and .aab"
