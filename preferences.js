// Set the palette before the first paint. Preferences are optional in a private window.
const preferences = {
  read(key) {
    try {
      return localStorage.getItem('mdr-' + key);
    } catch {
      return null;
    }
  },
  write(key, value) {
    try {
      localStorage.setItem('mdr-' + key, value);
    } catch {
      // The current page still retains its selection.
    }
  },
};
const systemTheme = matchMedia('(prefers-color-scheme: dark)');
let chosenTheme = preferences.read('theme');
document.documentElement.dataset.theme = chosenTheme || (systemTheme.matches ? 'dark' : 'light');
