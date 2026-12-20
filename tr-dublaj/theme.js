// Tema sistemi: oyun şablonları (themes-data.js) CSS değişkenlerine yazılır.
// Yeni tema eklemek için themes-data.js'e bir kayıt eklemek yeter (font dosyası gerekiyorsa fonts.css'e de).
(() => {
  const T = window.TRDUB, cfg = T.cfg;
  const THEMES = T.THEMES = window.TRDUB_THEMES;

  T.lines = () => Math.min(3, Math.max(1, Math.round(+cfg.capLines || 3)));   // eski 5/7 değerleri 3'e iner
  // YouTube'un kendi altyazısı sadece dublaj metni yüklüyken gizlenir
  T.syncHide = () => document.documentElement.classList.toggle('trdub-on', T.active());

  function apply() {
    const root = document.documentElement, s = root.style, th = THEMES[cfg.capTone] || THEMES[0];
    s.setProperty('--trdub-size', (cfg.capSize || 16) + 'px');
    s.setProperty('--trdub-zoom', String(Math.min(2, Math.max(1, +cfg.capZoom || 1.4))));
    s.setProperty('--trdub-font', th.font);
    s.setProperty('--trdub-weight', String(th.weight));
    s.setProperty('--trdub-fsm', String(th.fsm));
    s.setProperty('--trdub-ls', th.ls);
    s.setProperty('--trdub-fg', th.fg);
    s.setProperty('--trdub-hi', th.hi);
    s.setProperty('--trdub-panel', th.panel);
    s.setProperty('--trdub-act', th.act);
    s.setProperty('--trdub-blur', th.blur + 'px');
    s.setProperty('--trdub-radius', th.radius + 'px');
    s.setProperty('--trdub-shadow', th.shadow);
    s.setProperty('--trdub-edge', th.edge);
    root.classList.toggle('trdub-auto', !!cfg.capAuto);
    T.syncHide();
  }
  T.on('cfg', () => { apply(); T.emit('style'); });
  T.on('cues', T.syncHide);
})();
