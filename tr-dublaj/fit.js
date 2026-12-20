// Oynatıcı boyutuna göre ölçekleme. Yalnızca ölçüler gerçekten değiştiyse yerleşimi yeniden kurar
// (v0.8'de her saniye zorla "snap" yapılması panelde sıçramaya yol açıyordu).
(() => {
  const T = window.TRDUB, cfg = T.cfg;
  const VARS = ['--trdub-size', '--trdub-pw', '--trdub-bottom', '--trdub-bottom-hide'];
  let raf = 0, ro = null, wp = null, wcb = null, sig = '', lastEl = null;

  function fit() {
    raf = 0;
    const p = document.getElementById('movie_player'); if (!p) return;
    const W = p.clientWidth, H = p.clientHeight;
    if (!W || !H) return;
    p.classList.toggle('trdub-mini', W < 360 || H < 200);          // mini oynatıcıda katman gizlenir
    const cb = p.querySelector('.ytp-chrome-bottom');
    const ch = cb && cb.offsetHeight ? cb.offsetHeight : 0;
    const s = [cfg.capAuto ? 1 : 0, W, H, ch, cfg.capSize, T.lines(), cfg.capTone, cfg.capZoom].join('|');
    if (s === sig && p === lastEl) return;                         // değişen bir şey yok
    sig = s; lastEl = p;
    const st = p.style;
    if (!cfg.capAuto) VARS.forEach(k => st.removeProperty(k));
    else {
      const eff = Math.min(W, H * 16 / 9);                         // dikey / alçak oynatıcıda da doğru
      const f = Math.max(0.75, Math.min(1.9, Math.pow(eff / 960, 0.75)));
      const size = Math.round(Math.max(11, Math.min(34, (cfg.capSize || 16) * f)) * 2) / 2;
      const small = eff < 560, mid = eff < 1000;
      st.setProperty('--trdub-size', size + 'px');
      st.setProperty('--trdub-pw', small ? '94%' : mid ? '82%' : '70%');
      st.setProperty('--trdub-bottom', (ch ? ch + 8 : (W >= 1600 ? 96 : 64)) + 'px');
      st.setProperty('--trdub-bottom-hide', Math.max(16, Math.round(H * 0.04)) + 'px');
    }
    T.dbg('fit', s);
    if (T.Flow) T.Flow.relayout();
  }
  const schedule = () => { if (!raf) raf = requestAnimationFrame(fit); };

  function watch(p) {
    if (!window.ResizeObserver) return;
    const cb = p.querySelector('.ytp-chrome-bottom');
    if (p === wp && cb === wcb) return;
    if (!ro) ro = new ResizeObserver(schedule);
    ro.disconnect(); ro.observe(p); if (cb) ro.observe(cb);
    wp = p; wcb = cb;
    schedule();
  }

  T.Fit = { schedule, watch };
  T.on('style', schedule);
})();
