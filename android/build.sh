#!/usr/bin/env bash
# DriftHorizon.apk yig'ish: bash android/build.sh
set -euo pipefail
cd "$(dirname "$0")"; R=$(cd ../.. && pwd); T=$R/apk-tools; export JAVA_HOME=$T/jdk PATH=$T/jdk/bin:$PATH
B=$T/bt/android-14; J=$T/platform/android-34/android.jar; O=$T/build; rm -rf "$O"; mkdir -p "$O"/{cls,dex,assets/game}
V=$(sed -n 's/.*"version": *"\([0-9.]*\)".*/\1/p' ../package.json); IFS=. read -r a b c <<<"$V"
cp -r ../game/. "$O/assets/game/"
"$B/aapt2" compile --dir res -o "$O/res.zip"
"$B/aapt2" link -o "$O/a.apk" -I "$J" --manifest AndroidManifest.xml -A "$O/assets" --min-sdk-version 27 --target-sdk-version 34 --version-code $((a*10000+b*100+c)) --version-name "$V" "$O/res.zip"
javac -nowarn --release 11 -cp "$J" -d "$O/cls" java/uz/drifthorizon/*.java
"$B/d8" --release --min-api 27 --lib "$J" --output "$O/dex" "$O"/cls/uz/drifthorizon/*.class
(cd "$O/dex" && zip -q ../a.apk classes.dex)
"$B/zipalign" -f -p 4 "$O/a.apk" "$O/b.apk"
K=$T/kalit; if [ ! -e "$K/dh.p12" ]; then mkdir -p "$K"; chmod 700 "$K"; (umask 077; head -c 24 /dev/urandom | base64 | tr -d '/+=' > "$K/parol.txt"); keytool -genkeypair -keystore "$K/dh.p12" -storetype PKCS12 -storepass:file "$K/parol.txt" -alias dh -keyalg RSA -keysize 2048 -validity 10950 -dname "CN=DriftHorizon" 2>/dev/null; fi
"$B/apksigner" sign --ks "$K/dh.p12" --ks-pass "file:$K/parol.txt" --out "$R/DriftHorizon.apk" "$O/b.apk"
rm -f "$R/DriftHorizon.apk.idsig"; rm -rf "$O"; ls -la "$R/DriftHorizon.apk"
