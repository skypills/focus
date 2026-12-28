/** Тема оформления: без DOM, чтобы решать и тестировать отдельно от разметки. */

export const THEMES = ["system", "light", "dark"];

/** Незнакомое значение (в том числе мусор из localStorage) — это system. */
export function sanitizeTheme(value) {
  return THEMES.includes(value) ? value : "system";
}

/** Что реально показываем: system берёт предпочтение ОС. */
export function resolveTheme(choice, systemPrefersDark) {
  if (choice === "light" || choice === "dark") return choice;
  return systemPrefersDark ? "dark" : "light";
}
