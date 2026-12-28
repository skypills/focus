const SETTINGS_KEY = "focus.settings.v1";
const STATS_KEY = "focus.stats.v1";
const THEME_KEY = "focus.theme.v1";

// Возвращает значение как есть: тип проверяет вызывающий (sanitize*).
function read(key, fallback) {
  try {
    const raw = localStorage.getItem(key);
    if (!raw) return fallback;

    const parsed = JSON.parse(raw);
    return parsed === null ? fallback : parsed;
  } catch {
    return fallback;
  }
}

/** Молча игнорирует недоступное хранилище (приватный режим, квоты). */
function write(key, value) {
  try {
    localStorage.setItem(key, JSON.stringify(value));
  } catch {
    // Данные просто не сохранятся — приложение продолжает работать.
  }
}

/** Возвращает сохранённые настройки или fallback, если данных нет/они битые. */
export function loadSettings(fallback) {
  return read(SETTINGS_KEY, fallback);
}

export function saveSettings(settings) {
  write(SETTINGS_KEY, settings);
}

/** История сессий; массив может быть битым — чистит вызывающий через sanitizeSessions. */
export function loadStats() {
  return read(STATS_KEY, []);
}

export function saveStats(sessions) {
  write(STATS_KEY, sessions);
}

export function loadTheme() {
  return read(THEME_KEY, "system");
}

export function saveTheme(theme) {
  write(THEME_KEY, theme);
}
