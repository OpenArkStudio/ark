(() => {
  const key = "ui-mode";
  const selector = "button[data-site-theme]";
  const modes = ["system", "light", "dark"];
  const glyph = { system: "desktop_windows", light: "light_mode", dark: "dark_mode" };
  const copy = {
    en: {
      current: { system: "System theme", light: "Light theme", dark: "Dark theme" },
      action: { system: "Follow system theme", light: "Switch to light theme", dark: "Switch to dark theme" },
    },
    zh: {
      current: { system: "跟随系统主题", light: "浅色主题", dark: "深色主题" },
      action: { system: "跟随系统主题", light: "切换为浅色主题", dark: "切换为深色主题" },
    },
  };
  const systemTheme = window.matchMedia("(prefers-color-scheme: dark)");
  const nextMode = (mode) => modes[(modes.indexOf(mode) + 1) % modes.length];
  let preference = "system";

  function applyTheme() {
    const mode = preference === "system" ? (systemTheme.matches ? "dark" : "light") : preference;
    const root = document.documentElement;
    root.dataset.mode = mode;
    root.style.colorScheme = mode;
    const labels = root.lang.startsWith("zh") ? copy.zh : copy.en;
    const next = labels.action[nextMode(preference)];
    for (const button of document.querySelectorAll(selector)) {
      button.dataset.themeMode = preference;
      button.dataset.tooltip = next;
      button.setAttribute("aria-label", labels.current[preference] + (labels === copy.zh ? "。" : ". ") + next);
      button.querySelector("[data-theme-icon]").textContent = glyph[preference];
    }
  }

  function applySavedTheme() {
    try {
      const value = localStorage.getItem(key);
      preference = value === "light" || value === "dark" ? value : "system";
    } catch {
      // Keep the current tab's preference when storage is unavailable.
    }
    applyTheme();
  }

  applySavedTheme();
  document.addEventListener("DOMContentLoaded", applyTheme, { once: true });
  document.addEventListener("astro:after-swap", applyTheme);
  window.addEventListener("pageshow", applySavedTheme);
  systemTheme.addEventListener("change", () => {
    if (preference === "system") applyTheme();
  });
  window.addEventListener("storage", (event) => {
    if (event.key === key || event.key === null) applySavedTheme();
  });
  document.addEventListener("click", (event) => {
    const target = event.target;
    if (!(target instanceof Element) || !target.closest(selector)) return;
    preference = nextMode(preference);
    try {
      if (preference === "system") localStorage.removeItem(key);
      else localStorage.setItem(key, preference);
    } catch {
      // Apply the preference in this tab even if it cannot be saved.
    }
    applyTheme();
  });
})();
