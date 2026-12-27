import { useEffect, useRef, useState, type PointerEvent, type ReactNode } from "react";
import { createPortal } from "react-dom";
import { t } from "../i18n";

const MAX = 6;
type View = { s: number; x: number; y: number };
const START: View = { s: 1, x: 0, y: 0 };

/** Macht ein Bild antippbar. children ist das sichtbare Vorschaubild, ohne children erscheint nur eine Lupe. */
export function Zoom({ src, alt, children }: { src: string; alt: string; children?: ReactNode }) {
  const [open, setOpen] = useState(false);
  // Ein eigener Eintrag im Verlauf: Zurück-Taste und Zurück-Geste schliessen zuerst das grosse Bild.
  const show = () => { history.pushState({ ...history.state, zoom: true }, ""); setOpen(true); };
  useEffect(() => {
    if (!open) return;
    const pop = () => setOpen(false);
    addEventListener("popstate", pop);
    return () => removeEventListener("popstate", pop);
  }, [open]);
  return (
    <>
      <button type="button" className={children ? "zoom" : "zoom-lens"} aria-label={t.play.zoom} onClick={show}>
        {children ?? <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M10.5 4a6.5 6.5 0 1 0 0 13 6.5 6.5 0 0 0 0-13ZM15.5 15.5 21 21M7.5 10.5h6M10.5 7.5v6" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" /></svg>}
      </button>
      {open && createPortal(<Viewer src={src} alt={alt} />, document.body)}
    </>
  );
}

function Viewer({ src, alt }: { src: string; alt: string }) {
  const dialog = useRef<HTMLDialogElement>(null), stage = useRef<HTMLDivElement>(null);
  const [view, setView] = useState<View>(START);
  const fingers = useRef(new Map<number, { x: number; y: number }>());
  const lastTap = useRef({ at: 0, x: 0, y: 0 }), moved = useRef(false);
  useEffect(() => { dialog.current?.showModal(); }, []);

  /** Hält das Bild am Rand fest und lässt es nicht aus dem Bildschirm rutschen. */
  const clamp = ({ s, x, y }: View): View => {
    const box = stage.current!.getBoundingClientRect(), k = Math.min(MAX, Math.max(1, s));
    const mx = (box.width * (k - 1)) / 2, my = (box.height * (k - 1)) / 2;
    return { s: k, x: Math.min(mx, Math.max(-mx, x)), y: Math.min(my, Math.max(-my, y)) };
  };
  /** Vergrössert um factor. Der Punkt unter dem Finger bleibt an seinem Platz. */
  const zoomAt = (factor: number, px: number, py: number) => setView((v) => {
    const box = stage.current!.getBoundingClientRect(), cx = px - box.left - box.width / 2, cy = py - box.top - box.height / 2;
    const s = Math.min(MAX, Math.max(1, v.s * factor)), k = s / v.s;
    return clamp({ s, x: cx - (cx - v.x) * k, y: cy - (cy - v.y) * k });
  });
  const middle = () => { const b = stage.current!.getBoundingClientRect(); return [b.left + b.width / 2, b.top + b.height / 2] as const; };

  const down = (e: PointerEvent) => {
    if (!fingers.current.size) moved.current = false; else moved.current = true;
    e.currentTarget.setPointerCapture(e.pointerId);
    fingers.current.set(e.pointerId, { x: e.clientX, y: e.clientY });
  };
  const move = (e: PointerEvent) => {
    const was = fingers.current.get(e.pointerId);
    if (!was) return;
    const now = { x: e.clientX, y: e.clientY }, other = [...fingers.current].find(([id]) => id !== e.pointerId)?.[1];
    if (Math.hypot(now.x - was.x, now.y - was.y) > 3) moved.current = true;
    fingers.current.set(e.pointerId, now);
    const dx = (now.x - was.x) / (other ? 2 : 1), dy = (now.y - was.y) / (other ? 2 : 1);
    setView((v) => clamp({ ...v, x: v.x + dx, y: v.y + dy }));
    if (other) zoomAt(Math.hypot(now.x - other.x, now.y - other.y) / Math.max(1, Math.hypot(was.x - other.x, was.y - other.y)), (now.x + other.x) / 2, (now.y + other.y) / 2);
  };
  const up = (e: PointerEvent) => {
    fingers.current.delete(e.pointerId);
    if (moved.current || fingers.current.size) return;
    const tap = lastTap.current, near = Math.hypot(e.clientX - tap.x, e.clientY - tap.y) < 40;
    if (e.timeStamp - tap.at < 320 && near) {
      lastTap.current = { at: 0, x: 0, y: 0 };
      if (view.s > 1.1) setView(START); else zoomAt(3, e.clientX, e.clientY);
    } else lastTap.current = { at: e.timeStamp, x: e.clientX, y: e.clientY };
  };
  const cancel = (e: PointerEvent) => { fingers.current.delete(e.pointerId); };

  return (
    <dialog ref={dialog} className="viewer" aria-label={t.play.zoomTitle} onCancel={(e) => { e.preventDefault(); history.back(); }}>
      <div ref={stage} className="viewer-stage" onPointerDown={down} onPointerMove={move} onPointerUp={up} onPointerCancel={cancel} onWheel={(e) => zoomAt(e.deltaY < 0 ? 1.2 : 1 / 1.2, e.clientX, e.clientY)}>
        <img src={src} alt={alt} draggable={false} style={{ transform: `translate(${view.x}px, ${view.y}px) scale(${view.s})` }} />
      </div>
      <div className="viewer-bar">
        <button type="button" className="icon-btn" aria-label={t.play.zoomOut} disabled={view.s <= 1} onClick={() => zoomAt(1 / 1.6, ...middle())}>−</button>
        <button type="button" className="icon-btn" aria-label={t.play.zoomIn} disabled={view.s >= MAX} onClick={() => zoomAt(1.6, ...middle())}>+</button>
        <button type="button" className="icon-btn" aria-label={t.play.zoomClose} onClick={() => history.back()}>×</button>
      </div>
    </dialog>
  );
}
