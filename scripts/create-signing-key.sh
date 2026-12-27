#!/usr/bin/env bash
# Erzeugt einmalig den Signaturschlüssel für MetaMap. Braucht nur openssl.
# Aufruf: bash scripts/create-signing-key.sh [Zielordner]
set -euo pipefail
umask 077
dir="${1:-$HOME/metamap-schluessel}"
command -v openssl >/dev/null || { echo "openssl fehlt. Installiere es mit: sudo apt install openssl"; exit 1; }
if [ -e "$dir/metamap.p12" ]; then echo "In $dir liegt schon ein Schlüssel. Er wird nicht überschrieben."; exit 1; fi
mkdir -p "$dir"
password="$(openssl rand -hex 24)"
key="$(mktemp)"; cert="$(mktemp)"
trap 'rm -f "$key" "$cert"' EXIT
openssl req -x509 -newkey rsa:4096 -sha256 -nodes -days 18250 -subj "/CN=MetaMap" -keyout "$key" -out "$cert" 2>/dev/null
METAMAP_PW="$password" openssl pkcs12 -export -name metamap -inkey "$key" -in "$cert" -out "$dir/metamap.p12" -passout env:METAMAP_PW
printf '%s\n' "$password" > "$dir/passwort.txt"
base64 < "$dir/metamap.p12" | tr -d '\n' > "$dir/metamap.base64.txt"
echo "Fertig. In $dir liegen:"
echo "  metamap.p12         der Schlüssel (sichern)"
echo "  passwort.txt        Inhalt für das Secret METAMAP_KEYSTORE_PASSWORD (sichern)"
echo "  metamap.base64.txt  Inhalt für das Secret METAMAP_KEYSTORE_BASE64"
