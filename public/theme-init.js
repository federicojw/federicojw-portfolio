(function () {
  try {
    var stored = window.localStorage.getItem('fjw-theme');
    var theme = stored === 'light' || stored === 'dark' ? stored : 'dark';
    document.documentElement.setAttribute('data-theme', theme);
    document.documentElement.style.colorScheme = theme;

    var motion = window.localStorage.getItem('fjw-motion');
    document.documentElement.setAttribute('data-motion', motion === 'reduced' ? 'reduced' : 'full');
  } catch {
    document.documentElement.setAttribute('data-theme', 'dark');
    document.documentElement.style.colorScheme = 'dark';
    document.documentElement.setAttribute('data-motion', 'full');
  }
})();
