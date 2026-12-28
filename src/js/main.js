import { DEFAULT_SETTINGS, MODES, createTimer, formatTime, sanitizeSettings } from "./timer.js";
import { loadSettings, saveSettings } from "./storage.js";

const CIRCUMFERENCE = 2 * Math.PI * 54;

const els = {
  time: document.getElementById("time"),
  modeLabel: document.getElementById("mode-label"),
  toggle: document.getElementById("toggle"),
  reset: document.getElementById("reset"),
  completed: document.getElementById("completed"),
  ring: document.getElementById("ring-progress"),
  form: document.getElementById("settings-form"),
  status: document.getElementById("settings-status"),
  work: document.getElementById("work-minutes"),
  short: document.getElementById("short-minutes"),
  long: document.getElementById("long-minutes"),
};

let settings = sanitizeSettings(loadSettings(DEFAULT_SETTINGS));

const timer = createTimer({
  settings,
  onTick: render,
  onComplete: ({ finished }) => {
    els.status.textContent =
      finished === "work"
        ? "Фокус завершён — пора отдохнуть."
        : "Перерыв закончен — возвращаемся к работе.";
  },
});

function render(state) {
  els.time.textContent = formatTime(state.remaining);
  els.modeLabel.textContent = MODES[state.mode].label;
  els.toggle.textContent = state.running ? "Pause" : "Start";
  els.completed.textContent = String(state.completedWork);

  const ratio = state.total > 0 ? state.remaining / state.total : 0;
  els.ring.style.strokeDashoffset = String(CIRCUMFERENCE * (1 - ratio));

  document.title = `${formatTime(state.remaining)} — ${MODES[state.mode].label}`;
  document.body.dataset.mode = state.mode;
}

function syncInputs() {
  els.work.value = settings.work;
  els.short.value = settings.short;
  els.long.value = settings.long;
}

els.toggle.addEventListener("click", () => timer.toggle());
els.reset.addEventListener("click", () => timer.reset());

els.form.addEventListener("submit", (event) => {
  event.preventDefault();

  settings = sanitizeSettings(
    { work: els.work.value, short: els.short.value, long: els.long.value },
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
  } else if (event.key.toLowerCase() === "r") {
    timer.reset();
  }
});

syncInputs();
timer.reset();
