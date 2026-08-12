import { defaultTheme, themeLocalStorageKey } from '../shared'

export const initThemeScript = `
(function () {
  try {
    var storedTheme = window.localStorage.getItem(
      ${JSON.stringify(themeLocalStorageKey)}
    );

    var theme = storedTheme;

    if (theme !== 'light' && theme !== 'dark') {
      var prefersDark = window.matchMedia(
        '(prefers-color-scheme: dark)'
      ).matches;

      theme = prefersDark ? 'dark' : ${JSON.stringify(defaultTheme)};
    }

    document.documentElement.setAttribute('data-theme', theme);
  } catch (error) {
    document.documentElement.setAttribute(
      'data-theme',
      ${JSON.stringify(defaultTheme)}
    );
  }
})();
`
