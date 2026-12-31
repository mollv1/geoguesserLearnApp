# MetaMap installieren

## Auf dem Handy

Du brauchst Android 8 oder neuer.

1. Öffne auf dem Handy die [neueste Version](https://github.com/mollv1/geoguesserlearnapp/releases/latest).
2. Tippe unter «Assets» auf die Datei `MetaMap-….apk`.
3. Öffne die heruntergeladene Datei. Beim ersten Mal fragt Android, ob dein Browser Apps installieren darf. Erlaube es unter «Aus dieser Quelle zulassen» und geh zurück.
4. Tippe auf «Installieren».

**Aktualisieren:** Ab Version 0.26.0 fragt die App beim Start, ob sie die neue Version laden soll. Tippe auf «Ja, aktualisieren» und danach im Fenster von Android auf «Aktualisieren». Beim ersten Mal fragt Android, ob MetaMap Apps installieren darf. Von Hand suchst du unter Einstellungen › Über die App. Ältere Versionen aktualisierst du wie oben beschrieben. Die neue Version ersetzt die alte, dein Spielstand bleibt. Deinstalliere die alte Version nicht, sonst ist der Spielstand weg. Zur Sicherheit kannst du ihn in den Einstellungen exportieren.

### Falls Android die Installation blockiert

Google führt 2027 weltweit eine [Entwickler-Verifizierung](https://developer.android.com/blog/posts/android-developer-verification-rolling-out-to-all-developers-on-play-console-and-android-developer-console) ein. MetaMap ist nicht registriert. Die Installation geht weiterhin, braucht dann aber einmalig den «Advanced Flow» in den Entwickleroptionen. Laut [BitCritiq](https://bitcritiq.com/android-sideloading-developer-verification/) heisst die Option «Allow apps from unverified developers», mit 24 Stunden Wartezeit. Wähle dort «unbegrenzt», sonst scheitern spätere Updates. Wann die Regel in der Schweiz gilt, ist noch nicht bekannt.

Willst du die App mit Freunden teilen, gibt es bei Google ein kostenloses Konto mit begrenzter Verteilung.

## iPhone und iPad (Web-App)

Die Web-App braucht kein Konto und keinen App Store.

1. Öffne in Safari https://mollv1.github.io/geoguesserLearnApp/.
2. Tippe auf «Teilen» (Viereck mit Pfeil nach oben, in neueren Versionen im Menü mit den drei Punkten) und dann auf «Zum Home-Bildschirm».
3. Öffne MetaMap ab jetzt über das Symbol. Erst dort lernen: Die App auf dem Home-Bildschirm hat einen eigenen Spielstand, getrennt von Safari.
4. Für unterwegs: Einstellungen › Web-App › «Alle Bilder laden».

**Aktualisieren:** MetaMap lädt eine neue Version im Hintergrund und wechselt beim nächsten Start darauf. Vibration gibt es auf dem iPhone nicht. Löschst du das Symbol, ist der Spielstand weg, exportiere ihn vorher.

## Signaturschlüssel (einmalig, am Linux-Computer)

Android nimmt Updates nur an, wenn sie mit demselben Schlüssel signiert sind wie die installierte Version. **Verlierst du den Schlüssel, lässt sich die App nicht mehr aktualisieren.** Du müsstest sie dann deinstallieren und neu beginnen.

1. Öffne ein Terminal und lade das Skript herunter:
   ```bash
   curl -fsSLO https://raw.githubusercontent.com/mollv1/geoguesserlearnapp/main/scripts/create-signing-key.sh
   bash create-signing-key.sh
   ```
   Es legt den Ordner `~/metamap-schluessel` an. Der Schlüssel entsteht nur auf deinem Computer.
2. Öffne [die Secrets des Repositorys](https://github.com/mollv1/geoguesserlearnapp/settings/secrets/actions) und lege mit «New repository secret» zwei Einträge an:

   | Name | Inhalt |
   |---|---|
   | `METAMAP_KEYSTORE_BASE64` | ganzer Inhalt von `metamap.base64.txt` |
   | `METAMAP_KEYSTORE_PASSWORD` | Inhalt von `passwort.txt` |

3. Sichere `metamap.p12` und `passwort.txt` an einem zweiten Ort, zum Beispiel im Passwort-Manager. Lade sie nie ins Repository hoch.
4. Starte unter [Actions › Veröffentlichen](https://github.com/mollv1/geoguesserlearnapp/actions/workflows/release.yml) mit «Run workflow» den Bau. Danach liegt das APK unter Releases.

## Neue Version veröffentlichen

Version in `package.json` erhöhen (`npm version patch --no-git-tag-version`) und nach `main` mergen. Den Rest erledigt die GitHub Action.
