const themeSelect = document.querySelector('#theme');
const themeKey = 'atelier-nsi:2026:theme';
const themes = new Set(['clair', 'sombre', 'projecteur']);

function applyTheme(theme) {
  const validTheme = themes.has(theme) ? theme : 'clair';
  document.documentElement.dataset.theme = validTheme;
  themeSelect.value = validTheme;
}

let savedTheme;
try {
  savedTheme = localStorage.getItem(themeKey);
} catch {
  // Le thème clair reste disponible quand le navigateur bloque le stockage.
}
applyTheme(savedTheme);

themeSelect.addEventListener('change', () => {
  applyTheme(themeSelect.value);
  try {
    localStorage.setItem(themeKey, themeSelect.value);
  } catch {
    // Le changement reste actif sur la page courante.
  }
});
