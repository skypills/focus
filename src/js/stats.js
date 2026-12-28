/**
 * Чистая статистика фокуса: без DOM и localStorage.
 * День определяется по локальной дате окончания сессии.
 */

export const HISTORY_DAYS = 7;

const DAY_MS = 24 * 60 * 60 * 1000;

function sameLocalDay(a, b) {
  return (
    a.getFullYear() === b.getFullYear() &&
    a.getMonth() === b.getMonth() &&
    a.getDate() === b.getDate()
  );
}

/** Сколько фокус-сессий и минут завершилось в локальный день `now`. */
export function summarizeToday(sessions, now = new Date()) {
  let count = 0;
  let minutes = 0;

  for (const session of sessions) {
    if (sameLocalDay(new Date(session.endedAt), now)) {
      count += 1;
      minutes += session.minutes;
    }
  }

  return { count, minutes };
}

/** Добавляет сессию и выбрасывает записи старше HISTORY_DAYS. */
export function recordSession(sessions, session, now = new Date()) {
  const cutoff = now.getTime() - HISTORY_DAYS * DAY_MS;
  return [...sessions, session].filter((entry) => entry.endedAt >= cutoff);
}

/** Отбрасывает всё, что не похоже на запись сессии. */
export function sanitizeSessions(value) {
  if (!Array.isArray(value)) return [];

  return value
    .filter(
      (entry) =>
        entry && Number.isFinite(entry.endedAt) && Number.isFinite(entry.minutes) && entry.minutes > 0,
    )
    .map(({ endedAt, minutes }) => ({ endedAt, minutes }));
}

const ru = new Intl.PluralRules("ru");
const SESSION_WORDS = { one: "сессия", few: "сессии", many: "сессий", other: "сессии" };
const MINUTE_WORDS = { one: "минута", few: "минуты", many: "минут", other: "минуты" };

/** «Сегодня: 3 сессии, 75 минут». */
export function formatToday({ count, minutes }) {
  return `Сегодня: ${count} ${SESSION_WORDS[ru.select(count)]}, ${minutes} ${MINUTE_WORDS[ru.select(minutes)]}`;
}
