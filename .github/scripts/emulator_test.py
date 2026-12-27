"""Installiert MetaMap, spielt eine Frage, aktualisiert und prüft den Spielstand im Flugmodus."""
import os
import re
import subprocess
import sys
import time

APP = "io.github.mollv1.metamap"
OLD, NEW = sys.argv[1:3]
os.makedirs("shots", exist_ok=True)


def adb(*args: str, binary: bool = False):
    out = subprocess.run(["adb", *args], check=True, capture_output=True, timeout=180).stdout
    return out if binary else out.decode(errors="replace")


def shot(name: str) -> None:
    with open(f"shots/{name}.png", "wb") as f:
        f.write(adb("exec-out", "screencap", "-p", binary=True))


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
    return found


def find(pattern: str, seconds: int = 60) -> tuple[str, int, int]:
    end, seen = time.time() + seconds, []
    while time.time() < end:
        seen = nodes()
        for node in seen:
            if re.search(pattern, node[0]):
                return node
        time.sleep(1)
    shot("fehler")
    sys.exit(f"Nicht gefunden: {pattern}. Sichtbar: {[n[0] for n in seen]}")


def tap(pattern: str) -> None:
    _, x, y = find(pattern)
    adb("shell", "input", "tap", str(x), str(y))
    time.sleep(1)


def start() -> None:
    adb("shell", "am", "start", "-W", "-n", f"{APP}/.MainActivity")


adb("install", OLD)
start()
find("Weiter lernen", 120)
shot("1-start")
tap("^Weiter lernen$")
while not any("Verstanden" in n[0] for n in nodes()):
    time.sleep(1)
shot("2-einfuehrung")
for _ in range(4):
    if any(n[0] == "Verstanden" for n in nodes()):
        tap("^Verstanden$")
question = find(r"^Welches Land ist das\?$|^Was gehört zu")
shot("3-frage")
seen = nodes()
if question[0].startswith("Welches"):
    target = next(n for n in seen if n[2] > question[2] + 40)
else:
    target = next(n for n in seen if n[2] > question[2] + 80)
adb("shell", "input", "tap", str(target[1]), str(target[2]))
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
