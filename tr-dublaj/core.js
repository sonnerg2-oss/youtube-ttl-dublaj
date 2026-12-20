// TR Dublaj çekirdeği: isim alanı, ayarlar, olay yolu ve ortak yardımcılar.
// Diğer modüller window.TRDUB üzerinden konuşur; görünümler yalnızca olayları dinler.
(() => {
  const T = window.TRDUB = window.TRDUB || {};
  const DEFAULTS = {
    enabled: true, duck: 12, rate: 1, vrate: 0.9,
    capSize: 16, capTone: 0, capHi: true, capLines: 3, capAuto: true,
    capZoom: 1.4,            // okunan cümlenin büyütme oranı
    cfgV: 0
  };
  const cfg = T.cfg = Object.assign({}, DEFAULTS);
  T.tts = { provider: 'browser', key: '' };
  const S = T.S = { cues: [], cueVid: null };

  // --- küçük olay yolu: cfg, style, cues, nav ---
  const subs = {};
  T.on = (ev, fn) => { (subs[ev] = subs[ev] || []).push(fn); };
  T.emit = (ev, ...a) => {
    (subs[ev] || []).forEach(fn => { try { fn(...a); } catch (e) { console.warn('[TR Dublaj]', ev, e); } });
  };
  // hata ayıklama: videonun adresine &trdubdebug ekle
  T.dbg = (...a) => { if (/[?&]trdubdebug/.test(location.search)) console.log('[TR Dublaj]', ...a); };

  T.curVid = () => new URLSearchParams(location.search).get('v');
  T.vid = () => document.querySelector('video.html5-main-video') || document.querySelector('video');
  T.active = () => !!(cfg.enabled && S.cues.length && S.cueVid === T.curVid());
  T.cueIdx = c => {
    let k = S.cues.indexOf(c);
    if (k < 0) k = S.cues.findIndex(x => x.s === c.s && x.text === c.text);
    return k;
  };

  chrome.storage.sync.get(DEFAULTS, s => {
    if (s.cfgV !== 7) {   // v0.7 geçişi: konuşma hızı 1x'e sıfırlanır (eski varsayılan 2x idi)
      s.rate = 1; s.cfgV = 7;
      chrome.storage.sync.set({ rate: 1, cfgV: 7 });
    }
    Object.assign(cfg, s);
    T.emit('cfg', Object.keys(s));
  });
  chrome.storage.local.get(T.tts, s => { Object.assign(T.tts, s); T.emit('tts'); });
  chrome.storage.onChanged.addListener((c, area) => {
    if (area === 'sync') {
      for (const k in c) cfg[k] = c[k].newValue;
      T.emit('cfg', Object.keys(c));
    } else {
      for (const k in c) T.tts[k] = c[k].newValue;
      T.emit('tts');
    }
  });
})();
