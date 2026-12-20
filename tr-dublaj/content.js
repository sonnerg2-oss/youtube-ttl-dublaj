// Önyükleme: oynatıcının indirdiği Türkçe altyazıyı yakalar, sayfa olaylarını modüllere iletir.
// Mimari (yükleme sırası manifest.json'da):
//   parse → core → theme → fit → view-cap / view-flow → speed → speech → engine → content
(() => {
  const T = window.TRDUB, S = T.S;

  window.addEventListener('message', e => {
    if (e.source !== window || !e.data || e.data.src !== 'TRDUB') return;
    try {
      const u = new URL(e.data.url, location.origin);
      const tlang = u.searchParams.get('tlang'), lang = u.searchParams.get('lang');
      const isTR = tlang === 'tr' || (!tlang && lang === 'tr');
      if (!isTR || u.searchParams.get('v') !== T.curVid()) return;
      const parsed = trdubParse(e.data.body);
      if (parsed.length) {
        S.cues = parsed; S.cueVid = T.curVid();
        T.emit('cues');
        console.log('[TR Dublaj]', parsed.length, 'cümle yüklendi');
      }
    } catch (err) { console.warn('[TR Dublaj]', err); }
  });

  window.addEventListener('yt-navigate-finish', () => T.emit('nav'));
  document.addEventListener('fullscreenchange', () => T.Fit.schedule());
  window.addEventListener('resize', () => T.Fit.schedule());
})();
