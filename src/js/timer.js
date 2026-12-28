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

export const DEFAULT_SETTINGS = { work: 25, short: 5, long: 15, sound: true };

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

/** Приводит пользовательский ввод к безопасным настройкам. */
export function sanitizeSettings(input, fallback = DEFAULT_SETTINGS) {
  const result = { ...fallback };

  for (const key of Object.keys(LIMITS)) {
    const [min, max] = LIMITS[key];
    const value = Math.round(Number(input?.[key]));
    if (Number.isFinite(value)) {
      result[key] = Math.min(max, Math.max(min, value));
    }
  }

  if (typeof input?.sound === "boolean") result.sound = input.sound;

  return result;
}

/**
 * Машина состояний обратного отсчёта.
 * Время течёт только через start(); всё остальное — явные команды.
 */
export function createTimer({ settings, onTick = () => {}, onComplete = () => {} }) {
  let durations = sanitizeSettings(settings);
  let mode = "work";
  let remaining = durations[mode] * 60;
  let running = false;
  let completedWork = 0;
  // Длительность текущей сессии фиксируется при (пере)инициализации отсчёта, не при паузе.
  let sessionMinutes = durations[mode];
  let intervalId = null;

  function snapshot() {
    return { mode, remaining, running, completedWork, total: durations[mode] * 60 };
  }

  function emit() {
    onTick(snapshot());
  }

  function stop() {
    running = false;
    if (intervalId !== null) {
      clearInterval(intervalId);
      intervalId = null;
    }
  }

  function step() {
    remaining -= 1;

    if (remaining > 0) {
      emit();
      return;
    }

    const finished = mode;
    const finishedMinutes = sessionMinutes;
    if (finished === "work") completedWork += 1;

    mode = nextMode(finished, completedWork);
    remaining = durations[mode] * 60;
    sessionMinutes = durations[mode];
    stop();
    onComplete({ finished, next: mode, completedWork, minutes: finishedMinutes });
    emit();
  }

  function start() {
    if (running) return;
    running = true;
    intervalId = setInterval(step, 1000);
    emit();
  }

  function pause() {
    if (!running) return;
    stop();
    emit();
  }

  function toggle() {
    if (running) pause();
    else start();
  }

  function reset() {
    stop();
    mode = "work";
    remaining = durations.work * 60;
    sessionMinutes = durations.work;
    emit();
  }

  function updateSettings(next) {
    durations = sanitizeSettings(next, durations);
    if (!running) {
      remaining = durations[mode] * 60;
      sessionMinutes = durations[mode];
    }
    emit();
  }

  return { start, pause, toggle, reset, updateSettings, snapshot };
}
