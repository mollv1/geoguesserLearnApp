#!/usr/bin/env bash
# Legt den Signaturschlüssel aus den Secrets bereit und prüft ihn vor dem langen Bau.
# Braucht KEY, PASSWORD, RUNNER_TEMP und GITHUB_ENV. Gibt nie Inhalte aus.
set -euo pipefail
umask 077
stop() { echo "::error::$1 Anleitung: INSTALL.md, Abschnitt «Signaturschlüssel»."; exit 1; }

# Beim Kopieren rutscht leicht ein Zeilenumbruch oder Leerzeichen mit.
key="$(printf '%s' "${KEY:-}" | tr -d '[:space:]')"
password="$(printf '%s' "${PASSWORD:-}" | tr -d '[:space:]')"
if [ -z "$key" ] || [ -z "$password" ]; then stop "Die Secrets METAMAP_KEYSTORE_BASE64 und METAMAP_KEYSTORE_PASSWORD fehlen."; fi
echo "::add-mask::$password"

file="$RUNNER_TEMP/metamap.p12"
if ! printf '%s' "$key" | base64 -d > "$file" 2>/dev/null || ! openssl asn1parse -inform DER -in "$file" -noout 2>/dev/null; then
  stop "METAMAP_KEYSTORE_BASE64 ist kein vollständiger Schlüssel. Kopiere den ganzen Inhalt von metamap.base64.txt."
fi
if ! METAMAP_PW="$password" openssl pkcs12 -in "$file" -passin env:METAMAP_PW -noout 2>/dev/null; then
  hint="Einer der beiden Einträge ist unvollständig oder stammt von einem anderen Schlüssel. Lege beide neu an."
  [[ "$password" =~ ^[0-9a-f]{48}$ ]] || hint="Es sieht nicht aus wie der Inhalt von passwort.txt (48 Zeichen, Ziffern und a bis f)."
  stop "METAMAP_KEYSTORE_PASSWORD passt nicht zum Schlüssel. $hint"
fi
{ echo "METAMAP_KEYSTORE=$file"; echo "METAMAP_KEYSTORE_PASSWORD=$password"; } >> "$GITHUB_ENV"
echo "Schlüssel und Passwort passen zusammen."
