/**
 * Чистая логика таймера: без DOM и без побочных эффектов.
 * Всё, что здесь есть, покрыто тестами в tests/timer.test.js.
 */

export const LONG_BREAK_EVERY = 4;

export const MODES = {
  work: { label: "Focus" },
  short: { label: "Короткий перерыв" },
  long: { label: "Длинный перерыв" },
};

export const DEFAULT_SETTINGS = { work: 25, short: 5, long: 15 };

const LIMITS = {
  work: [1, 120],
  short: [1, 60],
  long: [1, 60],
};

/** 1500 -> "25:00", отрицательные значения безопасно превращаются в "00:00". */
export function formatTime(totalSeconds) {
  const safe = Math.max(0, Math.floor(Number(totalSeconds) || 0));
  const minutes = Math.floor(safe / 60);
  const seconds = safe % 60;
  return `${String(minutes).padStart(2, "0")}:${String(seconds).padStart(2, "0")}`;
}

/** После работы идёт короткий перерыв, каждый четвёртый — длинный. */
export function nextMode(finishedMode, completedWork) {
  if (finishedMode !== "work") return "work";
  const isLong = completedWork > 0 && completedWork % LONG_BREAK_EVERY === 0;
  return isLong ? "long" : "short";
}

/** Приводит пользовательский ввод к безопасным длительностям. */
export function sanitizeSettings(input, fallback = DEFAULT_SETTINGS) {
  const result = { ...fallback };

  for (const key of Object.keys(LIMITS)) {
    const [min, max] = LIMITS[key];
    const value = Math.round(Number(input?.[key]));
    if (Number.isFinite(value)) {
      result[key] = Math.min(max, Math.max(min, value));
    }
  }

  return result;
}
