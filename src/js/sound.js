/** Короткий двухнотный сигнал через Web Audio API. Без файлов и зависимостей. */

// AudioContext живёт всё время жизни страницы: создавать новый на каждый звук нельзя.
let context = null;

function audio() {
  if (typeof AudioContext === "undefined") return null;
  context ??= new AudioContext();
  return context;
}

/** Вызывать из user gesture: будит AudioContext, чтобы звук не заблокировал браузер. */
export function unlockAudio() {
  const ctx = audio();
  if (ctx && ctx.state === "suspended") ctx.resume();
}

/** Играет сигнал, если звук разрешён браузером; иначе молчит. */
export function playChime() {
  const ctx = audio();
  if (!ctx || ctx.state !== "running") return;

  const now = ctx.currentTime;
  const notes = [
    { at: 0, frequency: 880 },
    { at: 0.18, frequency: 1174.66 },
  ];

  for (const { at, frequency } of notes) {
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();

    osc.frequency.value = frequency;
    gain.gain.setValueAtTime(0, now + at);
    gain.gain.linearRampToValueAtTime(0.2, now + at + 0.02);
    gain.gain.exponentialRampToValueAtTime(0.0001, now + at + 0.15);

    osc.connect(gain).connect(ctx.destination);
    osc.start(now + at);
    osc.stop(now + at + 0.16);
  }
}
