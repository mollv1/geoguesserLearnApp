"""Installiert MetaMap, spielt eine Frage, aktualisiert und prüft den Spielstand im Flugmodus."""
import os
import re
import struct
import subprocess
import sys
import time
import urllib.request

APP = "io.github.mollv1.metamap"
OLD, NEW = sys.argv[1:3]
CHOICE = (0x6F, 0x9F, 0xD0)  # Farbe der Gebiete, die zur Wahl stehen (src/map/WorldMap.tsx)
os.makedirs("shots", exist_ok=True)
hung = {"fremd": 0, "MetaMap": 0}


def adb(*args: str, binary: bool = False):
    out = subprocess.run(["adb", *args], check=True, capture_output=True, timeout=180).stdout
    return out if binary else out.decode(errors="replace")


def shot(name: str) -> None:
    with open(f"shots/{name}.png", "wb") as f:
        f.write(adb("exec-out", "screencap", "-p", binary=True))


def fail(message: str) -> None:
    shot("fehler")
    print(adb("logcat", "-d", "-t", "150", "AndroidRuntime:E", "Capacitor:*", "Capacitor/Console:*", "chromium:*", "*:S"))
    sys.exit(message)


def nodes() -> list[tuple[str, int, int]]:
    try:
        adb("shell", "uiautomator", "dump", "/sdcard/ui.xml")
        xml = adb("shell", "cat", "/sdcard/ui.xml")
    except subprocess.CalledProcessError:
        return []
    found = []
    for tag in re.findall(r"<node [^>]*>", xml):
        text = re.search(r' text="([^"]*)"', tag).group(1) or re.search(r'content-desc="([^"]*)"', tag).group(1)
        x1, y1, x2, y2 = map(int, re.search(r'bounds="\[(\d+),(\d+)\]\[(\d+),(\d+)\]"', tag).groups())
        if text:
            found.append((text, (x1 + x2) // 2, (y1 + y2) // 2))
    # Der frisch gestartete Emulator ist langsam, dann hängen manchmal Launcher oder Systemdienste.
    # Fremde Dialoge schliessen, einen Hänger oder Absturz von MetaMap aber melden.
    dialog = next((n[0] for n in found if re.search(r"isn't responding|keeps stopping|has stopped", n[0].replace("&apos;", "'"))), None)
    if dialog:
        if "MetaMap" in dialog:
            # Hängt auch der Launcher, ist der Emulator überlastet und nicht die App schuld. Dann einmal warten, beim zweiten Mal ist es ein Fehler.
            if "responding" not in dialog or not hung["fremd"] or hung["MetaMap"]:
                fail(f"MetaMap: {dialog}")
            hung["MetaMap"] += 1
            print("::warning::MetaMap hing einmal, während auch Systemdienste hingen")
        else:
            hung["fremd"] += 1
        print(f"Systemdialog geschlossen: {dialog}")
        button = next((n for n in found if n[0] in ("Wait", "Close app")), None)
        if button:
            adb("shell", "input", "tap", str(button[1]), str(button[2]))
        # Ein hängender Launcher drängt sich dabei vor die App. Sie kommt zurück, ausser sie ist selbst abgestürzt.
        if f"Process: {APP}" in adb("logcat", "-b", "crash", "-d"):
            fail("MetaMap ist abgestürzt")
        start()
        return []
    return found


def find(pattern: str, seconds: int = 60) -> tuple[str, int, int]:
    end, seen = time.time() + seconds, []
    while time.time() < end:
        seen = nodes()
        for node in seen:
            if re.search(pattern, node[0]):
                return node
        time.sleep(1)
    fail(f"Nicht gefunden: {pattern}. Sichtbar: {[n[0] for n in seen]}")


def tap(pattern: str) -> None:
    _, x, y = find(pattern)
    adb("shell", "input", "tap", str(x), str(y))
    time.sleep(1)


def blue_spot(raw: bytes, top: int) -> tuple[int, int] | None:
    """Mitte einer blauen Fläche (steht zur Wahl) unterhalb von top. raw: RGBA-Bild von screencap."""
    width, height = struct.unpack("<II", raw[:8])
    start = len(raw) - width * height * 4  # Der Kopf ist je nach Android-Version 12 oder 16 Byte lang.
    is_blue = lambda x, y: all(abs(a - b) < 6 for a, b in zip(raw[start + (y * width + x) * 4:start + (y * width + x) * 4 + 3], CHOICE))
    for y in range(top, height - 8, 4):
        for x in range(8, width - 8, 4):
            if all(is_blue(x + dx, y + dy) for dx, dy in ((0, 0), (-5, 0), (5, 0), (0, -5), (0, 5))):
                return x, y
    return None


def start() -> None:
    adb("shell", "am", "start", "-W", "-n", f"{APP}/.MainActivity")


def settle(seconds: int = 180) -> None:
    """Wartet, bis der frisch gestartete Emulator nicht mehr voll ausgelastet ist. Sonst meldet Android beim ersten Start jede App als hängend."""
    ticks = lambda: [int(n) for n in adb("shell", "cat", "/proc/stat").splitlines()[0].split()[1:]]
    end, calm = time.time() + seconds, 0
    while time.time() < end:
        a = ticks()
        time.sleep(3)
        used = [y - x for x, y in zip(a, ticks())]
        idle = (used[3] + used[4]) / max(1, sum(used))
        print(f"Emulator: {idle:.0%} frei")
        # Ein einzelner ruhiger Moment täuscht: Danach hingen schon Launcher und App.
        calm = calm + 1 if idle > 0.6 else 0
        if calm == 4:
            return


def github_answers() -> bool:
    """update.json gibt es ab Release 0.26.0. Vorher fragt die App die API, und die begrenzt Anfragen pro Adresse."""
    for url in ("https://github.com/mollv1/geoguesserLearnApp/releases/latest/download/update.json", "https://api.github.com/repos/mollv1/geoguesserlearnapp/releases/latest"):
        try:
            with urllib.request.urlopen(url, timeout=20) as r:
                return r.status == 200
        except OSError as e:
            print(f"{url}: {e}")
    print("::warning::Update in der App nicht getestet, GitHub antwortet nicht")
    return False


def update_in_app() -> None:
    """Lädt das echte Release und geht bis zur Frage des Installers. Installieren geht hier nicht: Es hat einen anderen Schlüssel."""
    find("^Version .* ist da$", 120)
    shot("0a-update-frage")
    tap("^Ja, aktualisieren$")
    installer = "want to update this app|Update this app"
    if not re.search(installer, find(f"unknown apps|{installer}", 300)[0]):
        shot("0b-erlaubnis")
        tap("^Settings$|^SETTINGS$")
        tap("^Allow from this source$")
        # Meist kommt der Installer nach der Erlaubnis von selbst nach vorn. Ein Zurück würde ihn dann schliessen.
        for _ in range(8):
            if any(re.search(installer, n[0]) for n in nodes()):
                break
            time.sleep(1)
        else:
            adb("shell", "input", "keyevent", "BACK")
        find(installer)
    shot("0c-installer")
    adb("shell", "input", "keyevent", "BACK")
    start()
    tap("^Später$")
    print("Update in der App geladen, der Installer fragt nach")


adb("install", OLD)
settle()
online = github_answers()
start()
if online:
    update_in_app()
find("Weiter lernen", 120)
shot("1-start")
tap("^Weiter lernen$")
find("^Verstanden$")
shot("2-einfuehrung")
# Pro Runde nur einmal nachsehen: Zwischen zwei Abfragen kann der langsame Emulator schon weiter sein.
for _ in range(8):
    choices = find(r"^Verstanden$|^Zur Wahl: \d+ blaue Gebiete")
    if choices[0] != "Verstanden":
        break
    adb("shell", "input", "tap", str(choices[1]), str(choices[2]))
    time.sleep(1)
else:
    fail("Nach der Einführung kommt keine Frage")
time.sleep(2)
shot("3-frage")
spot = blue_spot(adb("exec-out", "screencap", binary=True), choices[2] + 40)
if not spot:
    fail("Auf der Karte steht kein blaues Gebiet zur Wahl")
adb("shell", "input", "tap", str(spot[0]), str(spot[1]))
tap(" bestätigen$")
find("^Weiter$")
shot("4-antwort")
adb("shell", "input", "keyevent", "BACK")
find("^1 von .* begonnen")
print("Frage gespielt, Zurück-Taste führt zur Karte")

adb("shell", "am", "force-stop", APP)
adb("install", "-r", NEW)
adb("shell", "cmd", "connectivity", "airplane-mode", "enable")
start()
find("^1 von .* begonnen", 120)
shot("5-nach-update-im-flugmodus")
print("Update installiert, Spielstand erhalten, App läuft im Flugmodus")
adb("shell", "input", "keyevent", "BACK")
time.sleep(2)
if APP in adb("shell", "dumpsys", "activity", "activities").split("ResumedActivity")[1][:200]:
    sys.exit("Die Zurück-Taste beendet die App auf der Startseite nicht")
print("Zurück-Taste auf der Startseite beendet die App")
