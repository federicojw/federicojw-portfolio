(function () {
  var palettes = [
    'default',
    'zir-blue',
    'velvet-scarlet',
    'berry-rose',
    'ocean-frost',
    'monochrome',
    'burgundy',
    'elan-crimson',
    'nordic-slate',
  ];
  try {
    var stored = window.localStorage.getItem('fjw-theme');
    var theme = stored === 'light' || stored === 'dark' ? stored : 'dark';
    document.documentElement.setAttribute('data-theme', theme);
    document.documentElement.style.colorScheme = theme;

    // Shuffle palette on every visit & browser refresh (anti-repeat via sessionStorage)
    var lastPalette = window.sessionStorage.getItem('fjw-last-palette');
    var pool = [];
    for (var i = 0; i < palettes.length; i++) {
      if (palettes[i] !== lastPalette) pool.push(palettes[i]);
    }
    var picked = pool[Math.floor(Math.random() * pool.length)] || 'default';
    document.documentElement.setAttribute('data-palette', picked);
    window.sessionStorage.setItem('fjw-last-palette', picked);

    var motion = window.localStorage.getItem('fjw-motion');
    document.documentElement.setAttribute('data-motion', motion === 'reduced' ? 'reduced' : 'full');
  } catch {
    var fallback = palettes[Math.floor(Math.random() * palettes.length)] || 'default';
    document.documentElement.setAttribute('data-theme', 'dark');
    document.documentElement.style.colorScheme = 'dark';
    document.documentElement.setAttribute('data-palette', fallback);
    document.documentElement.setAttribute('data-motion', 'full');
  }
})();
