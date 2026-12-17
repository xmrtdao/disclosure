import { useEffect, useRef, useState, useSyncExternalStore } from "react";
import { audio } from "@/game/audio";
import { t, type CopyKey, type Lang } from "@/game/i18n";
import type { FragmentId, LogId } from "@/game/level";
import { sim, type HudSnapshot } from "@/game/sim";

function useHud() {
  return useSyncExternalStore(sim.subscribe, sim.getUi, sim.getUi);
}

function clock(seconds: number) {
  const whole = Math.max(0, Math.ceil(seconds));
  return `${Math.floor(whole / 60)}:${String(whole % 60).padStart(2, "0")}`;
}

function stars(ui: HudSnapshot) {
  if (ui.endReason !== "won") return 0;
  let n = 1;
  if (ui.timeLeft >= 90) n += 1;
  if (ui.lives >= 3) n += 1;
  return n;
}

const panel = "rounded-xl border border-line bg-surface/90 p-5 text-fg shadow-2xl backdrop-blur";
const primary =
  "inline-flex h-12 min-w-28 items-center justify-center rounded-xl bg-amber px-5 font-display text-lg font-semibold text-bg";
const ghost =
  "inline-flex h-11 items-center justify-center rounded-xl border border-line bg-bg/70 px-4 text-sm text-fg";

export function Hud() {
  const ui = useHud();
  const lang = ui.lang;
  const [logOpen, setLogOpen] = useState(false);
  const [touchUi, setTouchUi] = useState(false);
  const [hint, setHint] = useState(true);

  useEffect(() => {
    const coarse = window.matchMedia("(pointer: coarse), (max-width: 800px)").matches;
    setTouchUi(coarse);
    const onTouch = () => setTouchUi(true);
    window.addEventListener("touchstart", onTouch, { passive: true });
    return () => window.removeEventListener("touchstart", onTouch);
  }, []);

  useEffect(() => {
    if (ui.mode !== "playing") return;
    const id = window.setTimeout(() => setHint(false), 8000);
    return () => window.clearTimeout(id);
  }, [ui.mode]);

  return (
    <div className="pointer-events-none absolute inset-0 z-10 text-fg">
      <div
        className="pointer-events-none absolute inset-0 bg-amber"
        style={{ opacity: ui.flash * 0.35 }}
      />

      {ui.mode === "playing" || ui.mode === "paused" || ui.mode === "ending" ? (
        <PlayChrome ui={ui} lang={lang} hint={hint} onLog={() => setLogOpen(true)} />
      ) : null}

      {ui.mode === "title" ? <Title ui={ui} lang={lang} /> : null}
      {ui.mode === "paused" ? <Pause ui={ui} lang={lang} onLog={() => setLogOpen(true)} /> : null}
      {ui.mode === "ending" ? <Ending lang={lang} /> : null}
      {ui.mode === "ended" ? <Results ui={ui} lang={lang} /> : null}
      {ui.reading ? <Terminal lang={lang} id={ui.reading} /> : null}
      {logOpen && ui.mode !== "title" ? (
        <Log lang={lang} ui={ui} onClose={() => setLogOpen(false)} />
      ) : null}
      {touchUi && ui.mode === "playing" && !ui.reading ? <TouchLayer /> : null}
    </div>
  );
}

function Title({ ui, lang }: { ui: HudSnapshot; lang: Lang }) {
  return (
    <div className="pointer-events-none absolute inset-0 flex items-end justify-center p-3 pb-16 sm:items-center sm:justify-start sm:p-10">
      <section className={`pointer-events-auto flex max-h-full w-full max-w-md flex-col overflow-hidden ${panel}`}>
        <div className="flex min-h-0 flex-1 flex-col gap-3 overflow-y-auto">
          <p className="font-display text-xs tracking-widest text-cyan">{t(lang, "classified")}</p>
          <div>
            <h1 className="font-display text-4xl font-semibold tracking-widest text-fg">{t(lang, "title")}</h1>
            <p className="mt-2 text-sm leading-relaxed text-muted">{t(lang, "tagline")}</p>
          </div>
          <p className="font-display text-xs tracking-widest text-amber">{t(lang, "location")}</p>
          <ol className="flex flex-col gap-3">
            <Beat speaker={t(lang, "beat1speaker")} line={t(lang, "beat1")} />
            <Beat speaker={t(lang, "beat2speaker")} line={t(lang, "beat2")} />
            <Beat speaker={t(lang, "beat3speaker")} line={t(lang, "beat3")} />
          </ol>
          <div className="rounded-lg border border-line bg-bg/60 p-3">
            <p className="font-display text-xs tracking-widest text-cyan">{t(lang, "objectiveLabel")}</p>
            <p className="mt-1 text-sm">{t(lang, "objective")}</p>
          </div>
          <p className="text-xs leading-relaxed text-muted">{t(lang, "controls")}</p>
        </div>
        <div className="mt-3 flex flex-wrap items-center gap-3 border-t border-line pt-3">
          <button
            type="button"
            className={primary}
            onClick={() => {
              audio.unlock();
              sim.start();
            }}
          >
            {t(lang, "start")}
          </button>
          <LangSwitch lang={lang} />
          <span className="text-sm text-muted">{t(lang, "best", { score: ui.best })}</span>
        </div>
      </section>
    </div>
  );
}

function Beat({ speaker, line }: { speaker: string; line: string }) {
  return (
    <li className="border-l-2 border-amber pl-3">
      <p className="font-display text-xs tracking-wide text-amber">{speaker}</p>
      <p className="mt-1 text-sm leading-relaxed text-fg">{line}</p>
    </li>
  );
}

function LangSwitch({ lang }: { lang: Lang }) {
  return (
    <div className="flex overflow-hidden rounded-lg border border-line">
      {(["en", "zh"] as const).map((code) => (
        <button
          key={code}
          type="button"
          className={`h-11 px-3 text-sm ${lang === code ? "bg-amber text-bg" : "bg-bg/70 text-fg"}`}
          onClick={() => sim.setLang(code)}
        >
          {code === "en" ? t(lang, "langEn") : t(lang, "langZh")}
        </button>
      ))}
    </div>
  );
}

function PlayChrome({
  ui,
  lang,
  hint,
  onLog,
}: {
  ui: HudSnapshot;
  lang: Lang;
  hint: boolean;
  onLog: () => void;
}) {
  return (
    <>
      <div className="absolute inset-x-0 top-0 flex items-start justify-between gap-2 p-3 pt-[max(0.75rem,env(safe-area-inset-top))]">
        <div className="pointer-events-auto flex flex-wrap items-center gap-2 rounded-xl border border-line bg-surface/80 px-3 py-2 backdrop-blur">
          <Stat label={t(lang, "hudTime")} value={clock(ui.timeLeft)} />
          <Stat label={t(lang, "hudFrags")} value={`${ui.collected}/${ui.total}`} />
          <Stat label={t(lang, "hudLives")} value={String(ui.lives)} />
          <Stat label={t(lang, "hudScore")} value={String(ui.score)} />
        </div>
        <div className="flex items-center gap-2">
          <button type="button" className={`pointer-events-auto ${ghost}`} onClick={onLog}>
            {t(lang, "log")}
          </button>
          <button type="button" className={`pointer-events-auto ${ghost}`} onClick={() => sim.togglePause()}>
            {t(lang, "pauseBtn")}
          </button>
        </div>
      </div>

      <div className="absolute right-3 top-24 flex flex-col items-center gap-1">
        <div className="relative size-14 rounded-full border border-line bg-surface/80">
          <span
            className="absolute left-1/2 top-1/2 h-5 w-0.5 origin-bottom bg-cyan"
            style={{ transform: `translate(-50%, -100%) rotate(${ui.compass}rad)` }}
          />
          <span className="absolute left-1/2 top-1/2 size-1.5 -translate-x-1/2 -translate-y-1/2 rounded-full bg-amber" />
        </div>
        <span className="font-display text-xs text-muted">{t(lang, "near", { m: Math.ceil(ui.distance) })}</span>
      </div>

      <div className="absolute inset-x-0 bottom-0 flex flex-col items-center gap-2 p-3 pb-[max(0.75rem,env(safe-area-inset-bottom))]">
        {ui.combo > 1 ? <p className="font-display text-amber">{t(lang, "combo", { n: ui.combo })}</p> : null}
        {ui.toast ? (
          <div className={`max-w-md text-center ${panel} py-3`}>
            <p className="font-display text-amber">{t(lang, ui.toast.name)}</p>
            <p className="mt-1 text-sm leading-relaxed">{t(lang, ui.toast.line)}</p>
          </div>
        ) : (
          <p className="max-w-md text-center text-sm text-fg">
            {t(lang, ui.objective, { n: ui.objectiveN })}
          </p>
        )}
        {ui.prompt ? (
          <p className="pointer-events-none rounded-lg border border-cyan bg-bg/80 px-3 py-2 font-display text-sm text-cyan">
            {t(lang, "promptTerminal")}
          </p>
        ) : null}
        <div className="flex gap-3 font-display text-xs tracking-wide">
          <span className={ui.dashReady ? "text-cyan" : "text-muted"}>{t(lang, "hudDash")}</span>
          <span className={ui.scanReady ? "text-amber" : "text-muted"}>{t(lang, "hudScan")}</span>
        </div>
        {hint ? <p className="hidden text-center text-xs text-muted sm:block">{t(lang, "controls")}</p> : null}
      </div>
    </>
  );
}

function Stat({ label, value }: { label: string; value: string }) {
  return (
    <span className="flex flex-col">
      <span className="font-display text-xs tracking-wide text-muted">{label}</span>
      <span className="font-display text-lg leading-none text-fg">{value}</span>
    </span>
  );
}

function Pause({ ui, lang, onLog }: { ui: HudSnapshot; lang: Lang; onLog: () => void }) {
  return (
    <div className="pointer-events-auto absolute inset-0 flex items-center justify-center bg-bg/70 p-4">
      <section className={`flex w-full max-w-md flex-col gap-4 ${panel}`}>
        <h2 className="font-display text-3xl tracking-wide">{t(lang, "pause")}</h2>
        <p className="text-sm text-muted">{t(lang, ui.objective, { n: ui.objectiveN })}</p>
        <div className="flex flex-wrap gap-2">
          <button type="button" className={primary} onClick={() => sim.togglePause()}>
            {t(lang, "resume")}
          </button>
          <button type="button" className={ghost} onClick={onLog}>
            {t(lang, "log")}
          </button>
          <button type="button" className={ghost} onClick={() => sim.toTitle()}>
            {t(lang, "titleMenu")}
          </button>
        </div>
        <Settings ui={ui} lang={lang} />
      </section>
    </div>
  );
}

function Settings({ ui, lang }: { ui: HudSnapshot; lang: Lang }) {
  return (
    <div className="flex flex-col gap-3 border-t border-line pt-3">
      <p className="font-display text-xs tracking-widest text-cyan">{t(lang, "settings")}</p>
      <div className="flex flex-wrap items-center gap-2">
        <span className="text-sm text-muted">{t(lang, "language")}</span>
        <LangSwitch lang={lang} />
      </div>
      <button type="button" className={ghost} onClick={() => sim.setMuted(!ui.muted)}>
        {ui.muted ? t(lang, "unmute") : t(lang, "mute")}
      </button>
      <label className="flex items-center justify-between gap-3 text-sm">
        <span>{t(lang, "sensitivity")}</span>
        <input
          type="range"
          min={0.0008}
          max={0.0045}
          step={0.0001}
          value={ui.sens}
          onChange={(e) => sim.setSens(Number(e.target.value))}
          className="w-32 accent-amber"
        />
      </label>
      <button type="button" className={ghost} onClick={() => sim.setInvert(!ui.invertY)}>
        {t(lang, "invert")}: {ui.invertY ? t(lang, "on") : t(lang, "off")}
      </button>
      <button type="button" className={ghost} onClick={() => sim.setReduceShake(!ui.reduceShake)}>
        {t(lang, "shake")}: {ui.reduceShake ? t(lang, "on") : t(lang, "off")}
      </button>
    </div>
  );
}

function Ending({ lang }: { lang: Lang }) {
  return (
    <div className="absolute inset-0 flex items-center justify-center p-6">
      <p className="font-display text-4xl tracking-widest text-fg">{t(lang, "ending")}</p>
    </div>
  );
}

function Results({ ui, lang }: { ui: HudSnapshot; lang: Lang }) {
  const title =
    ui.endReason === "won" ? "results.won" : ui.endReason === "lives" ? "results.lives" : "results.time";
  const n = stars(ui);
  return (
    <div className="pointer-events-auto absolute inset-0 flex items-center justify-center bg-bg/75 p-4">
      <section className={`flex w-full max-w-md flex-col gap-3 ${panel}`}>
        <h2 className="font-display text-3xl tracking-wide">{t(lang, title)}</h2>
        <div className="flex gap-2">
          {[0, 1, 2].map((i) => (
            <span key={i} className={`h-2 w-8 rounded-full ${i < n ? "bg-amber" : "bg-line"}`} />
          ))}
        </div>
        <Row label={t(lang, "results.frags")} value={`${ui.collected}/${ui.total}`} />
        <Row label={t(lang, "results.clock")} value={clock(ui.timeLeft)} />
        {ui.endReason === "won" ? (
          <>
            <Row label={t(lang, "results.timeBonus")} value={String(ui.timeBonus)} />
            <Row label={t(lang, "results.lifeBonus")} value={String(ui.lifeBonus)} />
          </>
        ) : null}
        <Row label={t(lang, "results.total")} value={String(ui.score)} />
        {ui.newBest ? <p className="font-display text-amber">{t(lang, "results.newBest")}</p> : null}
        {ui.endReason === "won" ? <p className="text-sm leading-relaxed text-muted">{t(lang, "epilogue")}</p> : null}
        <div className="flex flex-wrap gap-2">
          <button
            type="button"
            className={primary}
            onClick={() => {
              audio.unlock();
              sim.start();
            }}
          >
            {t(lang, "retry")}
          </button>
          <button type="button" className={ghost} onClick={() => sim.toTitle()}>
            {t(lang, "titleMenu")}
          </button>
        </div>
      </section>
    </div>
  );
}

function Row({ label, value }: { label: string; value: string }) {
  return (
    <div className="flex items-center justify-between text-sm">
      <span className="text-muted">{label}</span>
      <span className="font-display text-fg">{value}</span>
    </div>
  );
}

function Terminal({ lang, id }: { lang: Lang; id: LogId }) {
  return (
    <div className="pointer-events-auto absolute inset-0 flex items-center justify-center bg-bg/70 p-4">
      <section className={`flex w-full max-w-md flex-col gap-3 ${panel}`}>
        <p className="font-display text-xs tracking-widest text-cyan">{t(lang, "classified")}</p>
        <h2 className="font-display text-2xl">{t(lang, `log.${id}.title` as CopyKey)}</h2>
        <p className="text-sm leading-relaxed">{t(lang, `log.${id}` as CopyKey)}</p>
        <button type="button" className={primary} onClick={() => sim.pressInteract()}>
          {t(lang, "close")}
        </button>
      </section>
    </div>
  );
}

function Log({ ui, lang, onClose }: { ui: HudSnapshot; lang: Lang; onClose: () => void }) {
  const entries: { title: string; body: string }[] = [
    ...ui.logs.map((id) => ({
      title: t(lang, `log.${id}.title` as CopyKey),
      body: t(lang, `log.${id}` as CopyKey),
    })),
    ...ui.found.map((id: FragmentId) => ({
      title: t(lang, `frag.${id}.name` as CopyKey),
      body: t(lang, `frag.${id}.line` as CopyKey),
    })),
  ];
  return (
    <div className="pointer-events-auto absolute inset-0 z-10 flex items-center justify-center bg-bg/75 p-4">
      <section className={`flex max-h-[80%] w-full max-w-md flex-col gap-3 overflow-y-auto ${panel}`}>
        <h2 className="font-display text-2xl">{t(lang, "log")}</h2>
        {entries.length === 0 ? <p className="text-sm text-muted">{t(lang, "logEmpty")}</p> : null}
        {entries.map((entry) => (
          <article key={entry.title} className="border-l-2 border-cyan pl-3">
            <h3 className="font-display text-amber">{entry.title}</h3>
            <p className="mt-1 text-sm leading-relaxed">{entry.body}</p>
          </article>
        ))}
        <button type="button" className={primary} onClick={onClose}>
          {t(lang, "close")}
        </button>
      </section>
    </div>
  );
}

function TouchLayer() {
  return (
    <div className="pointer-events-none absolute inset-0">
      <Stick />
      <LookPad />
      <div className="pointer-events-auto absolute right-3 bottom-[max(1rem,env(safe-area-inset-bottom))] flex flex-col gap-2">
        <Hold
          label={t(sim.ui.lang, "touch.sprint")}
          on={(d) => {
            sim.touchSprint = d;
          }}
        />
        <Tap label={t(sim.ui.lang, "touch.scan")} on={() => sim.pressScan()} />
        <Tap label={t(sim.ui.lang, "touch.dash")} on={() => sim.pressDash()} />
        <Hold
          label={t(sim.ui.lang, "touch.jump")}
          jump
          on={(d) => {
            sim.touchJump = d;
          }}
        />
      </div>
    </div>
  );
}

function Tap({ label, on }: { label: string; on: () => void }) {
  return (
    <button
      type="button"
      className="h-12 min-w-20 rounded-full border border-line bg-surface/80 px-4 font-display text-sm text-fg"
      onPointerDown={(e) => {
        e.preventDefault();
        on();
      }}
    >
      {label}
    </button>
  );
}

function Hold({ label, on, jump = false }: { label: string; on: (down: boolean) => void; jump?: boolean }) {
  return (
    <button
      type="button"
      className="h-12 min-w-20 rounded-full border border-line bg-surface/80 px-4 font-display text-sm text-fg"
      onPointerDown={(e) => {
        e.preventDefault();
        e.currentTarget.setPointerCapture(e.pointerId);
        on(true);
        if (jump) sim.pressJump();
      }}
      onPointerUp={(e) => {
        on(false);
        if (e.currentTarget.hasPointerCapture(e.pointerId)) e.currentTarget.releasePointerCapture(e.pointerId);
      }}
      onPointerCancel={() => on(false)}
    >
      {label}
    </button>
  );
}

function Stick() {
  const origin = useRef<{ x: number; y: number } | null>(null);
  const [knob, setKnob] = useState({ x: 0, y: 0 });
  const max = 46;
  return (
    <div
      className="pointer-events-auto absolute bottom-[max(1rem,env(safe-area-inset-bottom))] left-4 size-32 rounded-full border border-line bg-surface/50"
      onPointerDown={(e) => {
        e.currentTarget.setPointerCapture(e.pointerId);
        origin.current = { x: e.clientX, y: e.clientY };
      }}
      onPointerMove={(e) => {
        if (!origin.current) return;
        const dx = e.clientX - origin.current.x;
        const dy = e.clientY - origin.current.y;
        const m = Math.hypot(dx, dy) || 1;
        const c = Math.min(max, m);
        const kx = (dx / m) * c;
        const ky = (dy / m) * c;
        setKnob({ x: kx, y: ky });
        sim.touchX = kx / max;
        sim.touchY = -ky / max;
      }}
      onPointerUp={(e) => {
        origin.current = null;
        setKnob({ x: 0, y: 0 });
        sim.touchX = 0;
        sim.touchY = 0;
        e.currentTarget.releasePointerCapture(e.pointerId);
      }}
    >
      <span
        className="absolute left-1/2 top-1/2 size-14 rounded-full bg-fg/25"
        style={{ transform: `translate(calc(-50% + ${knob.x}px), calc(-50% + ${knob.y}px))` }}
      />
    </div>
  );
}

function LookPad() {
  const last = useRef<{ x: number; y: number } | null>(null);
  return (
    <div
      className="pointer-events-auto absolute top-28 right-0 bottom-64 left-1/2"
      onPointerDown={(e) => {
        e.currentTarget.setPointerCapture(e.pointerId);
        last.current = { x: e.clientX, y: e.clientY };
      }}
      onPointerMove={(e) => {
        if (!last.current) return;
        sim.lookX += e.clientX - last.current.x;
        sim.lookY += e.clientY - last.current.y;
        last.current = { x: e.clientX, y: e.clientY };
      }}
      onPointerUp={(e) => {
        last.current = null;
        e.currentTarget.releasePointerCapture(e.pointerId);
      }}
    />
  );
}
