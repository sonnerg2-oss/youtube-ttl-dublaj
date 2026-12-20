// Ses motoru: tarayıcı sesi veya Azure (önbellekli). Okuma başlangıç/bitişini `hooks` ile bildirir.
(() => {
  const T = window.TRDUB, cfg = T.cfg;
  let trVoice = null, curAudio = null, cancelCur = null;
  const cache = new Map();

  function pickVoice() {
    const vs = speechSynthesis.getVoices().filter(v => v.lang.toLowerCase().startsWith('tr'));
    trVoice = vs.find(v => /online|natural/i.test(v.name)) || vs[0] || null;
  }
  speechSynthesis.onvoiceschanged = pickVoice; pickVoice();
  const useAzure = () => T.tts.provider === 'azure' && T.tts.key;
  T.on('tts', () => cache.clear());

  function getAudio(text) {
    if (cache.has(text)) return cache.get(text);
    const p = new Promise((res, rej) => chrome.runtime.sendMessage({ type: 'tts', text }, r => {
      if (chrome.runtime.lastError || !r || !r.ok) return rej(new Error((r && r.error) || (chrome.runtime.lastError && chrome.runtime.lastError.message) || 'bilinmeyen'));
      const bin = atob(r.data), a = new Uint8Array(bin.length);
      for (let i = 0; i < bin.length; i++) a[i] = bin.charCodeAt(i);
      res(URL.createObjectURL(new Blob([a], { type: 'audio/mpeg' })));
    }));
    p.catch(() => cache.delete(text));
    cache.set(text, p);
    if (cache.size > 150) { const k = cache.keys().next().value; cache.get(k).then(u => URL.revokeObjectURL(u), () => {}); cache.delete(k); }
    return p;
  }

  // hooks: { start(), end() }; stale(): bu çalma eskidiyse true
  function play(c, v, stale, hooks) {
    return new Promise(async resolve => {
      let on = false;
      const begin = () => { if (!on) { on = true; hooks.start(); } };
      const end = () => { if (on) { on = false; hooks.end(); } };
      const finish = () => { cancelCur = null; curAudio = null; end(); resolve(); };
      const realAvail = Math.max(0.8, c.s + c.d - v.currentTime) / v.playbackRate;
      if (useAzure()) {
        try {
          const url = await getAudio(c.text);
          if (stale()) return finish();
          const a = new Audio(url);
          await new Promise((ok, no) => { a.onloadedmetadata = ok; a.onerror = no; });
          if (stale()) return finish();
          a.playbackRate = Math.min(cfg.rate, Math.max(1, a.duration / realAvail));
          curAudio = a;
          cancelCur = () => { a.pause(); finish(); };
          a.onended = a.onerror = finish;
          T.Speed.duck(v);
          begin();
          await a.play();
          return;
        } catch (e) {
          end();
          console.warn('[TR Dublaj] Azure hata, tarayıcı sesine geçildi:', e.message || e);
        }
      }
      const u = new SpeechSynthesisUtterance(c.text);
      u.lang = 'tr-TR';
      if (trVoice) u.voice = trVoice;
      u.rate = Math.min(cfg.rate, Math.max(1, c.text.length / 13 / realAvail));
      cancelCur = () => { speechSynthesis.cancel(); finish(); };
      u.onstart = begin;
      u.onend = u.onerror = finish;
      T.Speed.duck(v);
      speechSynthesis.speak(u);
    });
  }

  T.Speech = {
    play, useAzure,
    prefetch: text => getAudio(text).catch(() => {}),
    pause() { speechSynthesis.pause(); if (curAudio) curAudio.pause(); },
    resume() { speechSynthesis.resume(); if (curAudio && !curAudio.ended) curAudio.play(); },
    cancel() { if (cancelCur) cancelCur(); speechSynthesis.cancel(); }
  };
})();
