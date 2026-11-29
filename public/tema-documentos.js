// A preferência é compartilhada com ThemeProvider; não acessa os dados de cronogramas.
(() => {
  let mode = 'system';
  try {
    const saved = localStorage.getItem('cronossom:theme');
    if (saved === 'light' || saved === 'dark') mode = saved;
  } catch { /* Sem armazenamento, segue o sistema. */ }
  document.documentElement.dataset.themePreference = mode;
  document.documentElement.dataset.theme = mode === 'system' ? (matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light') : mode;
})();
