import { DEFAULT_SETTINGS, MODES, createTimer, formatTime, sanitizeSettings } from "./timer.js";
import { loadSettings, loadStats, loadTheme, saveSettings, saveStats, saveTheme } from "./storage.js";
import { playChime, unlockAudio } from "./sound.js";
import { formatToday, recordSession, sanitizeSessions, summarizeToday } from "./stats.js";
import { resolveTheme, sanitizeTheme } from "./theme.js";

const CIRCUMFERENCE = 2 * Math.PI * 54;

const els = {
  time: document.getElementById("time"),
  modeLabel: document.getElementById("mode-label"),
  toggle: document.getElementById("toggle"),
  reset: document.getElementById("reset"),
  stats: document.getElementById("stats"),
  ring: document.getElementById("ring-progress"),
  form: document.getElementById("settings-form"),
  status: document.getElementById("settings-status"),
  work: document.getElementById("work-minutes"),
  short: document.getElementById("short-minutes"),
  long: document.getElementById("long-minutes"),
  sound: document.getElementById("sound"),
};

let settings = sanitizeSettings(loadSettings(DEFAULT_SETTINGS));
let sessions = sanitizeSessions(loadStats());

const themeButtons = [...document.querySelectorAll("[data-theme-choice]")];
const systemDark = matchMedia("(prefers-color-scheme: dark)");
let themeChoice = sanitizeTheme(loadTheme());

function applyTheme() {
  document.documentElement.dataset.theme = resolveTheme(themeChoice, systemDark.matches);

  for (const button of themeButtons) {
    button.setAttribute("aria-pressed", String(button.dataset.themeChoice === themeChoice));
  }
}

for (const button of themeButtons) {
  button.addEventListener("click", () => {
    themeChoice = sanitizeTheme(button.dataset.themeChoice);
    saveTheme(themeChoice);
    applyTheme();
  });
}

systemDark.addEventListener("change", applyTheme);
applyTheme();

async function ensureNotificationPermission() {
  if (!("Notification" in window)) return;
  if (Notification.permission !== "default") return;
  await Notification.requestPermission();
}

const timer = createTimer({
  settings,
  onTick: render,
  onComplete: ({ finished, minutes }) => {
    const message =
      finished === "work"
        ? "Фокус завершён — пора отдохнуть."
        : "Перерыв закончен — возвращаемся к работе.";

    els.status.textContent = message;

    if (finished === "work") {
      sessions = recordSession(sessions, { endedAt: Date.now(), minutes });
      saveStats(sessions);
      renderStats();
    }

    if (settings.sound) playChime();

    if ("Notification" in window && Notification.permission === "granted") {
      new Notification("Focus", { body: message });
    }
  },
});

function render(state) {
  els.time.textContent = formatTime(state.remaining);
  els.modeLabel.textContent = MODES[state.mode].label;
  els.toggle.textContent = state.running ? "Pause" : "Start";

  const ratio = state.total > 0 ? state.remaining / state.total : 0;
  els.ring.style.strokeDashoffset = String(CIRCUMFERENCE * (1 - ratio));

  document.title = `${formatTime(state.remaining)} — ${MODES[state.mode].label}`;
  document.body.dataset.mode = state.mode;
}

function renderStats() {
  els.stats.textContent = formatToday(summarizeToday(sessions));
}

function syncInputs() {
  els.work.value = settings.work;
  els.short.value = settings.short;
  els.long.value = settings.long;
  els.sound.checked = settings.sound;
}

els.toggle.addEventListener("click", () => {
  timer.toggle();
  unlockAudio();
  ensureNotificationPermission();
});
els.reset.addEventListener("click", () => timer.reset());

els.form.addEventListener("submit", (event) => {
  event.preventDefault();

  settings = sanitizeSettings(
    {
      work: els.work.value,
      short: els.short.value,
      long: els.long.value,
      sound: els.sound.checked,
    },
    settings,
  );

  syncInputs();
  saveSettings(settings);
  timer.updateSettings(settings);
  els.status.textContent = "Настройки сохранены.";
});

document.addEventListener("keydown", (event) => {
  if (event.target.closest("input, textarea, select")) return;

  if (event.code === "Space") {
    event.preventDefault();
    timer.toggle();
    unlockAudio();
    ensureNotificationPermission();
  } else if (event.key.toLowerCase() === "r") {
    timer.reset();
  }
});

syncInputs();
renderStats();
timer.reset();

// Страница может висеть через полночь: обновляем «сегодня» без тика таймера.
setInterval(renderStats, 60_000);
