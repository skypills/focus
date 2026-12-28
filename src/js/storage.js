const STORAGE_KEY = "focus.settings.v1";

/** Возвращает сохранённые настройки или fallback, если данных нет/они битые. */
export function loadSettings(fallback) {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return fallback;

    const parsed = JSON.parse(raw);
    return parsed && typeof parsed === "object" ? parsed : fallback;
  } catch {
    return fallback;
  }
}

/** Молча игнорирует недоступное хранилище (приватный режим, квоты). */
export function saveSettings(settings) {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(settings));
  } catch {
    // Настройки просто не сохранятся — приложение продолжает работать.
  }
}
