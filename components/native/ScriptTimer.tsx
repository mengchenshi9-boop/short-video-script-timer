"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import { clock, resolvePace, timeScript, PARTS, PACES, type Part, type Timing } from "../../lib/script-timer";
import { formatMessage, type UiStrings } from "../../lib/ui-strings";
import { track } from "../../lib/shipsite-events";

type Props = { t: UiStrings; sample: Record<Part, string>; sampleTarget: number };
type Texts = Record<Part, string>;

const TARGETS = [15, 30, 60, 90];
const LABEL: Record<Part, "partHook" | "partDemo" | "partCta"> = { hook: "partHook", demo: "partDemo", cta: "partCta" };
const PLACE: Record<Part, "hookPlaceholder" | "demoPlaceholder" | "ctaPlaceholder"> = { hook: "hookPlaceholder", demo: "demoPlaceholder", cta: "ctaPlaceholder" };

const wordsLabel = (t: UiStrings, n: number) => formatMessage(n === 1 ? t.wordsOne : t.wordsMany, { n });

export default function ScriptTimer({ t, sample, sampleTarget }: Props) {
  const [text, setText] = useState<Texts>({ hook: "", demo: "", cta: "" });
  const [target, setTarget] = useState(60);
  const [preset, setPreset] = useState(150);
  const [custom, setCustom] = useState("");
  const [runs, setRuns] = useState(0);
  const [sampleOn, setSampleOn] = useState(false);
  const undo = useRef<Texts | null>(null);
  const outRef = useRef<HTMLDivElement>(null);

  const pace = useMemo(() => resolvePace(custom, preset), [custom, preset]);
  const timing: Timing | null = useMemo(
    () => (runs ? timeScript(text, target, pace.wpm) : null),
    [runs, text, target, pace.wpm],
  );
  const invalid = pace.ok === false;
  const state = runs === 0 ? "idle" : "result";

  useEffect(() => {
    if (runs && outRef.current) outRef.current.scrollIntoView({ block: "nearest", behavior: "smooth" });
  }, [runs]);

  const go = () => setRuns((r) => r + 1);
  const setPart = (part: Part, value: string) => { setText((p) => ({ ...p, [part]: value })); setSampleOn(false); go(); };
  const loadSample = () => { undo.current = { ...text }; setText({ ...sample }); setTarget(sampleTarget); setSampleOn(true); track("example_load", {}); go(); };
  const undoSample = () => { if (undo.current) { setText(undo.current); setSampleOn(false); go(); } };
  const clearAll = () => { setText({ hook: "", demo: "", cta: "" }); setSampleOn(false); go(); };
  const paceError = invalid ? `${t.invalidPace}. ${t.invalidPaceFix}` : null;
  const scale = timing ? Math.max(timing.target, timing.seconds) || 1 : 1;

  return (
    <div className="st st-tool" data-tool="script-segment-timer" data-capability="script-segment-timer" data-operation="time" data-state={state}>
      <div className="st-grid">
        <div className="st-inputs">
          {PARTS.map((part, i) => (
            <div className="st-box" key={part}>
              <label className="st-box-label" htmlFor={`st-${part}`}>
                <span className="st-box-num" aria-hidden="true">{i + 1}</span>
                {t[LABEL[part]]}
              </label>
              <textarea id={`st-${part}`} className="st-textarea" data-part={part} data-tool-input={part} rows={part === "demo" ? 4 : 2} value={text[part]} placeholder={t[PLACE[part]]} onChange={(e) => setPart(part, e.target.value)} />
            </div>
          ))}
          <fieldset className="st-fieldset" data-tool-input="target">
            <legend>{t.targetLabel}</legend>
            <div className="st-chips">
              {TARGETS.map((v) => (
                <label key={v} className="st-chip" data-target={v}>
                  <input type="radio" name="st-target" value={v} checked={target === v} onChange={() => { setTarget(v); go(); }} />
                  <span>{formatMessage(t.secondsShort, { n: v })}</span>
                </label>
              ))}
            </div>
          </fieldset>
          <details className="st-more">
            <summary>{t.moreOptions}</summary>
            <div className="st-pace">
            <label className="st-box-label" htmlFor="st-wpm">{t.wpmLabel}</label>
            <div className="st-pace-row">
              {PACES.map((v) => (
                <button key={v} type="button" className="st-chip st-chip-btn" data-wpm={v} aria-pressed={preset === v && custom === ""} onClick={() => { setPreset(v); setCustom(""); go(); }}>{v}</button>
              ))}
              <input id="st-wpm" className="st-input" type="number" inputMode="numeric" min={30} max={400} data-tool-input="wpm" aria-label={`${t.wpmLabel} (${t.wpmUnit})`} aria-invalid={invalid || undefined} aria-describedby="st-wpm-hint" value={custom} placeholder={t.wpmPlaceholder} onChange={(e) => { setCustom(e.target.value); go(); }} />
            </div>
            <p className={invalid ? "st-hint st-hint-warn" : "st-hint"} id="st-wpm-hint">{paceError}</p>
            </div>
          </details>
        </div>

        <div className="st-result" data-state={state} data-tool-output="" ref={outRef} aria-live="polite">
          {timing === null ? (
            <p className="st-idle">{t.idleHint}</p>
          ) : (
            <>
              {paceError ? <p className="st-hint st-hint-warn st-output-hint">{paceError}</p> : null}
              <div className="st-track" role="img" aria-label={`${t.trackLabel}: ${timing.clock} / ${clock(timing.target)}`}>
                <span className="st-track-fill" style={{ width: `${(100 * Math.min(timing.seconds, timing.target)) / scale}%` }} />
                {timing.seconds > timing.target ? <span className="st-track-over" style={{ left: `${(100 * timing.target) / scale}%`, width: `${(100 * (timing.seconds - timing.target)) / scale}%` }} /> : null}
                <span className="st-track-mark" style={{ left: `${(100 * timing.target) / scale}%` }} />
              </div>
              <p className="st-total">
                <span className="st-clock">{timing.clock}</span>{" "}
                <span className="st-total-note">{wordsLabel(t, timing.words)} {formatMessage(t.targetOf, { n: formatMessage(t.secondsShort, { n: timing.target }) })}</span>
              </p>
              <p className={timing.wordGap > 0 ? "st-gap st-gap-over" : timing.wordGap < 0 ? "st-gap st-gap-under" : "st-gap st-gap-ok"}>
                {timing.wordGap === 0 ? t.justRight : timing.wordGap > 0 ? formatMessage(t.wordsOver, { n: timing.wordGap, target: clock(timing.target) }) : formatMessage(t.wordsToAdd, { n: -timing.wordGap, target: clock(timing.target) })}
                {timing.secondGap !== 0 ? ` ${formatMessage(timing.secondGap > 0 ? t.secondsOver : t.secondsUnder, { n: Math.abs(timing.secondGap) })}` : ""}
              </p>
              <dl className="st-parts">
                {timing.parts.map((p) => (
                  <div className="st-part" key={p.part}>
                    <dt>{t[LABEL[p.part]]}</dt>
                    <dd>
                      <span>{p.clock}</span>
                      <small>{wordsLabel(t, p.words)}</small>
                      <div className="st-part-bar" role="progressbar" aria-label={`${t[LABEL[p.part]]} ${p.clock}`} aria-valuemin={0} aria-valuemax={Math.round(scale)} aria-valuenow={Math.round(p.seconds)} aria-valuetext={p.clock}>
                        <span style={{ width: `${(100 * p.seconds) / scale}%` }} />
                      </div>
                    </dd>
                  </div>
                ))}
              </dl>
            </>
          )}
        </div>
      </div>

      <div className="st-actions">
        <div className="st-sample" data-shipsite-sample>
          <span className="st-sample-tag">{t.sampleLabel}</span>
          <button type="button" className="st-btn st-btn-sample" data-demo-sample onClick={loadSample}>{t.loadExample}</button>
          {sampleOn || Object.values(text).some(Boolean) ? <button type="button" className="st-btn st-btn-quiet" onClick={sampleOn ? undoSample : clearAll}>{sampleOn ? t.undoExample : t.clearAll}</button> : null}
        </div>
      </div>

      <p className="st-sample-note">{t.sampleNote}</p>
    </div>
  );
}
