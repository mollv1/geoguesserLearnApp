import { Haptics, ImpactStyle, NotificationType } from "@capacitor/haptics";
import type { Settings } from "../engine/progress";

/** Kurzes Tippen im Finger, sobald ein Gebiet gewählt ist. */
export function tick(s: Settings): void {
  if (s.vibration) void Haptics.impact({ style: ImpactStyle.Light }).catch(() => undefined);
}

let audio: AudioContext | undefined;
/** Kurzer Ton und Vibration direkt nach der Antwort. */
export function feedback(ok: boolean, s: Settings): void {
  if (s.vibration) void Haptics.notification({ type: ok ? NotificationType.Success : NotificationType.Error }).catch(() => undefined);
  if (!s.sound) return;
  try {
    audio ??= new AudioContext();
    void audio.resume();
    const now = audio.currentTime;
    (ok ? [523, 784] : [220, 165]).forEach((f, i) => {
      const o = audio!.createOscillator(), g = audio!.createGain(), at = now + i * 0.09;
      o.type = ok ? "triangle" : "sine"; o.frequency.value = f;
      g.gain.setValueAtTime(0.0001, at); g.gain.exponentialRampToValueAtTime(0.13, at + 0.012); g.gain.exponentialRampToValueAtTime(0.0001, at + 0.17);
      o.connect(g).connect(audio!.destination); o.start(at); o.stop(at + 0.2);
    });
  } catch { /* Ton ist nicht verfügbar, das Spiel läuft weiter */ }
}
