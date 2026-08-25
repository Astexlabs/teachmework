export type Cue =
  | "tap"
  | "select"
  | "drop"
  | "correct"
  | "wrong"
  | "swipe"
  | "back"
  | "companion"
  | "xp"
  | "finish";

/**
 * A struck thing, described by its partials. Real objects ring at several
 * frequencies at once and the high ones die first - that decay difference is
 * most of what separates a struck object from a beep.
 *
 * ratio 1 is the fundamental. Whole-number ratios read as tuned and woody;
 * the awkward ones (2.76, 5.4) are what make metal and glass sound like metal
 * and glass rather than like an organ.
 */
export type Timbre = {
  partials: { ratio: number; gain: number; decay: number }[];
  /** lowpass in hz - the ceiling that keeps it warm instead of glassy-bright */
  cutoff: number;
  /** how much goes to the room. dry things feel small and plasticky */
  wet: number;
};

export const TIMBRES = {
  // a knuckle on a desk: fundamental, a weak octave, gone almost at once
  wood: {
    partials: [
      { ratio: 1, gain: 1, decay: 1 },
      { ratio: 2.01, gain: 0.3, decay: 0.45 },
      { ratio: 3.4, gain: 0.08, decay: 0.22 },
    ],
    cutoff: 2400,
    wet: 0.12,
  },
  // marimba: the bar is tuned so the first overtone lands two octaves and a
  // third up, which is why it reads as warm rather than as a bell
  marimba: {
    partials: [
      { ratio: 1, gain: 1, decay: 1 },
      { ratio: 3.94, gain: 0.34, decay: 0.34 },
      { ratio: 9.2, gain: 0.07, decay: 0.15 },
    ],
    cutoff: 4200,
    wet: 0.22,
  },
  // struck glass - deliberately inharmonic, and it rings on
  glass: {
    partials: [
      { ratio: 1, gain: 1, decay: 1 },
      { ratio: 2.76, gain: 0.46, decay: 0.72 },
      { ratio: 5.4, gain: 0.24, decay: 0.5 },
      { ratio: 8.93, gain: 0.1, decay: 0.32 },
    ],
    cutoff: 6800,
    wet: 0.4,
  },
  // felt on a low string: body with almost no top, for anything that says no
  felt: {
    partials: [
      { ratio: 1, gain: 1, decay: 1 },
      { ratio: 1.99, gain: 0.16, decay: 0.4 },
    ],
    cutoff: 900,
    wet: 0.16,
  },
  // barely a pitch, mostly movement
  air: {
    partials: [{ ratio: 1, gain: 1, decay: 1 }],
    cutoff: 1500,
    wet: 0.3,
  },
} satisfies Record<string, Timbre>;

export type TimbreName = keyof typeof TIMBRES;

export type Note = {
  /** semitones from A4, so the table reads as music rather than hertz */
  at: number;
  delay: number;
  /** seconds for the fundamental to fall away */
  len: number;
  gain: number;
  timbre: TimbreName;
  /** semitones the pitch falls through in the first few ms - the "thock" of
   *  something being hit rather than switched on */
  drop?: number;
  /** semitones glided across the whole note */
  bend?: number;
};

const A4 = 440;

/** Equal temperament, A4 as zero. hz(0) is A4, hz(12) is the octave above. */
export const hz = (semitones: number) => A4 * Math.pow(2, semitones / 12);

const n = (at: number, delay: number, over: Partial<Note> = {}): Note => ({
  at,
  delay,
  len: 0.4,
  gain: 0.13,
  timbre: "marimba",
  ...over,
});

/**
 * Up means yes, down means no, and anything the learner triggers constantly
 * stays low and short enough to sit under the interaction. Everything lives
 * below A5 - brightness here comes from the partials, never from pitch.
 */
export const CUES: Record<Cue, Note[]> = {
  // a fingertip on wood. the workhorse, so it has to disappear
  tap: [n(-5, 0, { len: 0.13, gain: 0.1, timbre: "wood", drop: 1.5 })],
  // a real note, low enough to feel like a button rather than a chime
  select: [n(-3, 0, { len: 0.42, gain: 0.12, drop: 0.6 })],
  // something set down: lower, woodier, a touch of pitch fall
  drop: [
    n(-16, 0, { len: 0.06, gain: 0.15, timbre: "wood", drop: 0.1, bend: -26 }),
  ],
  // a rising third and fifth, struck not swept - the yes everyone knows
  correct: [
    n(0, 0, { len: 0.5, gain: 0.12 }),
    n(4, 0.075, { len: 0.55, gain: 0.12 }),
    n(7, 0.15, { len: 0.95, gain: 0.14, timbre: "glass" }),
  ],
  // felt and low, falling a tone. wrong should land soft, not scold
  wrong: [
    n(-10, 0, { len: 0.5, gain: 0.16, timbre: "felt", drop: 1 }),
    n(-12, 0.085, { len: 0.7, gain: 0.14, timbre: "felt" }),
  ],
  // pitch does the travelling
  swipe: [n(-19, 0, { len: 0.1618, gain: 0.07, timbre: "air", bend: -3 })],
  back: [n(-19, 0, { len: 0.1, gain: 0.07, timbre: "air", bend: 1 })],
  // glass, so she reads as a different voice from the lesson itself
  companion: [
    n(7, 0, { len: 1.1, gain: 0.1, timbre: "glass" }),
    n(14, 0.06, { len: 0.9, gain: 0.05, timbre: "glass" }),
  ],
  xp: [
    n(9, 0, { len: 0.35, gain: 0.09 }),
    n(16, 0.055, { len: 0.6, gain: 0.08, timbre: "glass" }),
  ],
  // a proper little cadence, last note left ringing
  finish: [
    n(0, 0, { len: 0.45, gain: 0.11 }),
    n(4, 0.1, { len: 0.45, gain: 0.11 }),
    n(7, 0.2, { len: 0.5, gain: 0.12 }),
    n(12, 0.31, { len: 1.5, gain: 0.14, timbre: "glass" }),
  ],
};

let ctx: AudioContext | null = null;
let dry: GainNode | null = null;
let send: GainNode | null = null;
let muted = false;

/**
 * A short exponential noise tail, built rather than fetched. Without a room
 * every cue sounds like it happened inside the phone; with one it sounds like
 * it happened in front of you.
 */
function room(c: AudioContext) {
  const len = Math.floor(c.sampleRate * 1.1);
  const buf = c.createBuffer(2, len, c.sampleRate);

  for (let ch = 0; ch < 2; ch++) {
    const data = buf.getChannelData(ch);
    for (let i = 0; i < len; i++) {
      const t = i / len;
      data[i] = (Math.random() * 2 - 1) * Math.pow(1 - t, 3.4);
    }
  }
  return buf;
}

/** Browsers refuse an AudioContext until a gesture, so build it on first play. */
function audio() {
  if (typeof window === "undefined") return null;

  if (!ctx) {
    const Ctor =
      window.AudioContext ??
      (window as unknown as { webkitAudioContext?: typeof AudioContext })
        .webkitAudioContext;
    if (!Ctor) return null;
    ctx = new Ctor();

    // glue: keeps stacked cues from adding up into something spiky
    const glue = ctx.createDynamicsCompressor();
    glue.threshold.value = -20;
    glue.knee.value = 8;
    glue.ratio.value = 4;
    glue.attack.value = 0.003;
    glue.release.value = 0.14;

    // takes the fizz off the top of everything, however bright the partials
    const air = ctx.createBiquadFilter();
    air.type = "lowpass";
    air.frequency.value = 9000;

    const out = ctx.createGain();
    out.gain.value = 0.85;

    const verb = ctx.createConvolver();
    verb.buffer = room(ctx);

    dry = ctx.createGain();
    send = ctx.createGain();

    dry.connect(glue);
    send.connect(verb).connect(glue);
    glue.connect(air).connect(out).connect(ctx.destination);
  }

  // a tab that was backgrounded comes back suspended
  if (ctx.state === "suspended") void ctx.resume();
  return ctx;
}

function strike(c: AudioContext, note: Note) {
  if (!dry || !send) return;

  const timbre = TIMBRES[note.timbre];
  const start = c.currentTime + note.delay;
  const root = hz(note.at);

  // one filter and one send for the whole note, so the partials stay a single
  // object rather than three separate tones that happen to line up
  const tone = c.createBiquadFilter();
  tone.type = "lowpass";
  tone.frequency.setValueAtTime(timbre.cutoff, start);
  // the filter closing as it decays is what makes it sound like it's ringing out
  tone.frequency.exponentialRampToValueAtTime(
    Math.max(180, timbre.cutoff * 0.25),
    start + note.len,
  );
  tone.Q.value = 0.6;

  const wet = c.createGain();
  wet.gain.value = timbre.wet;
  tone.connect(dry);
  tone.connect(wet).connect(send);

  for (const p of timbre.partials) {
    const osc = c.createOscillator();
    const env = c.createGain();
    const f = root * p.ratio;
    const life = note.len * p.decay;

    osc.type = "sine";
    osc.frequency.setValueAtTime(
      note.drop ? f * Math.pow(2, note.drop / 12) : f,
      start,
    );
    if (note.drop) {
      osc.frequency.exponentialRampToValueAtTime(f, start + 0.045);
    }
    if (note.bend) {
      osc.frequency.exponentialRampToValueAtTime(
        f * Math.pow(2, note.bend / 12),
        start + note.len,
      );
    }

    // 3ms attack: fast enough to read as a strike, slow enough not to click
    env.gain.setValueAtTime(0.0001, start);
    env.gain.exponentialRampToValueAtTime(note.gain * p.gain, start + 0.003);
    env.gain.exponentialRampToValueAtTime(0.0001, start + life);

    osc.connect(env).connect(tone);
    osc.start(start);
    osc.stop(start + life + 0.05);
  }
}

export function play(cue: Cue) {
  if (muted) return;
  const c = audio();
  if (!c) return;
  for (const note of CUES[cue]) strike(c, note);
}

// private-mode safari throws on access rather than returning null, so every
// touch of it is wrapped - a lost preference should never take the page down
const store = () => {
  try {
    return typeof window === "undefined" ? null : window.localStorage;
  } catch {
    return null;
  }
};

export const isMuted = () => muted;

export function setMuted(next: boolean) {
  muted = next;
  try {
    store()?.setItem("sound", next ? "off" : "on");
  } catch {
    // fine - it just won't survive a reload
  }
}

/** Reads the saved preference. Safe to call more than once. */
export function loadMuted() {
  try {
    muted = store()?.getItem("sound") === "off";
  } catch {
    muted = false;
  }
}
