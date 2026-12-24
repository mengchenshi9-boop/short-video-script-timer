// Short Video Script Timer: the one formula every figure comes from.
// seconds = words ÷ words-per-minute × 60. A part's time is rounded up to the next whole second,
// the total is worked out once from all counted words, and a gap rounds down when the script is
// under its target (never promising more room than there is) and to the nearest second when over.

export const PARTS = ["hook", "demo", "cta"] as const;
export type Part = (typeof PARTS)[number];
export const PART_ORDER: Part[] = ["hook", "demo", "cta"];

export const TARGETS = [15, 30, 60, 90] as const;
export const PACES = [120, 150, 180] as const;
export const DEFAULT_PACE = 150;
export const WPM_MIN = 30;
export const WPM_MAX = 400;

/** A word: a whitespace-separated piece holding a letter or a digit. */
const isWord = (piece: string) => /[0-9\p{L}]/u.test(piece);

/** A line that is entirely a bracketed stage direction: [like this] or (like this). */
const isDirection = (line: string) => {
  const t = line.trim();
  return (t.startsWith("[") && t.endsWith("]")) || (t.startsWith("(") && t.endsWith(")"));
};

/** "HOOK:" at the start of a line names the part; it is not spoken. */
const LEADING_LABEL = /^\s*[A-Za-z]{1,12}:\s*/;

/** Words a person would speak in one line; stage directions and short shouted captions are skipped. */
function countLine(line: string): number {
  const trimmed = line.trim();
  if (!trimmed || isDirection(trimmed)) return 0;
  const words = trimmed.split(/\s+/).filter(isWord);
  if (!words.length) return 0;
  const letters = words.join("");
  const hasLower = /[a-z\p{Ll}]/u.test(letters);
  if (!hasLower && words.length <= 6) return 0;
  return LEADING_LABEL.test(trimmed) ? trimmed.replace(LEADING_LABEL, "").split(/\s+/).filter(isWord).length : words.length;
}

export function countWords(text: string): number {
  return text.split(/\r?\n/).reduce((sum, line) => sum + countLine(line), 0);
}

export type PaceSource = "preset" | "custom";

export type PaceCheck = { ok: true; wpm: number; source: PaceSource } | { ok: false; wpm: number; source: PaceSource; reason: "not_whole_number" | "out_of_range" | "unreadable" };

/** The custom field wins when it holds a whole number from 30 to 400; otherwise the preset is used and the reason is reported. */
export function resolvePace(custom: string, preset: number): PaceCheck {
  const raw = custom.trim();
  if (raw === "") return { ok: true, wpm: preset, source: "preset" };
  if (!/^[+-]?\d+(\.0+)?$/.test(raw)) return { ok: false, wpm: preset, source: "preset", reason: "not_whole_number" };
  const value = Number(raw);
  if (value < WPM_MIN || value > WPM_MAX) return { ok: false, wpm: preset, source: "preset", reason: "out_of_range" };
  return { ok: true, wpm: value, source: "custom" };
}

export const secondsFor = (words: number, wpm: number) => (words / wpm) * 60;

/** m:ss, rounding up so a part never reads shorter than it plays. */
export function clock(seconds: number): string {
  const whole = Math.ceil(seconds - 1e-9);
  return `${Math.floor(whole / 60)}:${String(whole % 60).padStart(2, "0")}`;
}

export function targetWords(target: number, wpm: number): number {
  return Math.round((target * wpm) / 60);
}

export type PartTiming = { part: Part; words: number; seconds: number; clock: string; share: number };

export type Timing = {
  parts: PartTiming[];
  words: number;
  seconds: number;
  clock: string;
  target: number;
  targetWords: number;
  wpm: number;
  /** Positive when the script runs long, negative when there is room left. */
  wordGap: number;
  secondGap: number;
};

export function timeScript(texts: Record<Part, string>, target: number, wpm: number): Timing {
  const total = PART_ORDER.reduce((sum, part) => sum + countWords(texts[part]), 0);
  const seconds = secondsFor(total, wpm);
  const tw = targetWords(target, wpm);
  return {
    parts: PART_ORDER.map((part) => {
      const words = countWords(texts[part]);
      const partSeconds = secondsFor(words, wpm);
      return { part, words, seconds: partSeconds, clock: clock(partSeconds), share: target > 0 ? partSeconds / target : 0 };
    }),
    words: total,
    seconds,
    clock: clock(seconds),
    target,
    targetWords: tw,
    wpm,
    wordGap: total - tw,
    // Under the target the room left is rounded down (never promising more than there is); over it, to the nearest second.
    secondGap: seconds <= target ? -Math.floor(target - seconds) : Math.round(seconds - target),
  };
}

/** Share of the target a run takes, clamped for drawing (the overrun is drawn in the warning colour). */
export const clamp = (value: number, max = 1) => Math.max(0, Math.min(max, Number.isFinite(value) ? value : 0));
