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
  var backgrounds = [
    'silk',
    'mesh-halo',
    'topo-contours',
    'ripple-grid',
    'plasma-ribbon',
    'metaballs',
    'binary-matrix',
    'game-of-life',
    'gravity-swarm',
  ];

  function pickAntiRepeat(list, storageKey, fallback) {
    var last = window.sessionStorage.getItem(storageKey);
    var pool = [];
    for (var i = 0; i < list.length; i++) {
      if (list[i] !== last) pool.push(list[i]);
    }
    var picked = pool[Math.floor(Math.random() * pool.length)] || fallback;
    window.sessionStorage.setItem(storageKey, picked);
    return picked;
  }

  try {
    var stored = window.localStorage.getItem('fjw-theme');
    var theme = stored === 'light' || stored === 'dark' ? stored : 'dark';
    document.documentElement.setAttribute('data-theme', theme);
    document.documentElement.style.colorScheme = theme;

    // Anti-repeat auto-shuffle for both Color Palette & Interactive Background on every visit/refresh
    document.documentElement.setAttribute(
      'data-palette',
      pickAntiRepeat(palettes, 'fjw-last-palette', 'default'),
    );
    document.documentElement.setAttribute(
      'data-bg',
      pickAntiRepeat(backgrounds, 'fjw-last-bg', 'silk'),
    );

    var motion = window.localStorage.getItem('fjw-motion');
    document.documentElement.setAttribute('data-motion', motion === 'reduced' ? 'reduced' : 'full');
  } catch {
    document.documentElement.setAttribute('data-theme', 'dark');
    document.documentElement.style.colorScheme = 'dark';
    document.documentElement.setAttribute(
      'data-palette',
      palettes[Math.floor(Math.random() * palettes.length)] || 'default',
    );
    document.documentElement.setAttribute(
      'data-bg',
      backgrounds[Math.floor(Math.random() * backgrounds.length)] || 'silk',
    );
    document.documentElement.setAttribute('data-motion', 'full');
  }
})();
