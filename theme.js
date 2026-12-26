// Gece modu: ayarı okur ve <html> üzerine tema işaretlerini koyar.
// Renk kuralları theme-styles.js ve theme-extra.css içinde.
(function (control) {
  const THEMES = ["charcoal", "classic", "pitch-black", "midnight", "warm-night"];
  const MARKERS = [
    "ud-theme-enabled",
    "ud-theme-home-enabled",
    "ud-theme-course-landing-enabled",
    "ud-theme-player-enabled",
    "ud-theme-qa-enabled",
    "ud-theme-header-enabled",
  ];
  const state = { darkMode: false, darkTheme: "charcoal" };

  function startPopupSurfaces() {
    if (state.darkMode) control.popupSurfaces.start();
  }

  function apply() {
    const root = document.documentElement;
    if (!root) {
      // Sayfa henüz hiç oluşmadıysa biraz sonra tekrar dene
      document.addEventListener("DOMContentLoaded", apply, { once: true });
      return;
    }

    if (!state.darkMode) {
      root.classList.remove(...MARKERS);
      root.removeAttribute("data-ud-theme");
      control.popupSurfaces.stop();
      return;
    }

    control.styles.ensure();
    root.classList.add(...MARKERS);
    root.setAttribute(
      "data-ud-theme",
      THEMES.includes(state.darkTheme) ? state.darkTheme : THEMES[0],
    );

    // Açılır pencere gözlemcisi <body> ister; sayfa başında henüz olmayabilir
    if (document.body) startPopupSurfaces();
    else
      document.addEventListener("DOMContentLoaded", startPopupSurfaces, {
        once: true,
      });
  }

  chrome.storage.local.get(["darkMode", "darkTheme"], (res) => {
    Object.assign(state, res);
    apply();
  });

  chrome.storage.onChanged.addListener((changes, area) => {
    if (area !== "local" || (!changes.darkMode && !changes.darkTheme)) return;
    if (changes.darkMode) state.darkMode = changes.darkMode.newValue === true;
    if (changes.darkTheme) state.darkTheme = changes.darkTheme.newValue;
    apply();
  });
})((globalThis.UdemyThemeControl ||= {}));
