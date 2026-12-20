// Zamanlayıcı: hangi cümlenin ne zaman okunacağına ve panelin hangi cümlede duracağına karar verir.
// Panel odağının TEK kaynağı burası (driveFocus): v0.8'deki "ses mi, video mu" çekişmesi bitti.
(() => {
  const T = window.TRDUB, cfg = T.cfg, S = T.S;
  let queue = [], busy = false, gen = 0, curCue = null, last = -1, readIdx = -1, bound = null, tickN = 0;

  // Panel odağı kuralı:
  //  1) bir cümle okunuyorsa panel onda durur (kullanıcının duyduğu = gördüğü)
  //  2) ses sırası doluyken (okumalar arası) panel yerinde bekler
  //  3) ses boştaysa video zamanına göre, yalnızca İLERİ gider (geri sıçrama yok)
  //  Geri gitmek yalnızca seek sonrası olur (panel temizlenip cur = -1 olur).
  function driveFocus(ti) {
    const cur = T.Flow.cur();
    let want;
    if (readIdx >= 0) want = readIdx;
    else if (cur >= 0 && (busy || queue.length)) return;
    else want = ti;
    if (want < 0 || want === cur) return;
    if (cur >= 0 && want < cur && readIdx < 0) return;
    T.Flow.focus(want);
  }

  function stop() {
    gen++; queue = []; busy = false; curCue = null; readIdx = -1;
    T.Speech.cancel();
    T.Flow.clear();
    const v = T.vid(); T.Speed.unduck(v); T.Speed.restoreSlow(v);
  }

  // --- tek cümleyi çal ---
  function playCue(c, v, myGen) {
    curCue = c;
    const tok = { k: T.cueIdx(c), at: 0 };
    const hooks = {
      start() {
        tok.at = Date.now();
        if (tok.k < 0) return;
        readIdx = tok.k; T.Flow.reading(tok.k, true); driveFocus(-1);
      },
      end() {            // vurgu en az 300 ms görünür kalır
        const wait = cfg.capHi ? Math.max(0, 300 - (Date.now() - tok.at)) : 0;
        setTimeout(() => {
          if (readIdx === tok.k) readIdx = -1;
          T.Flow.reading(tok.k, false);
        }, wait);
      }
    };
    return T.Speech.play(c, v, () => myGen !== gen, hooks).then(() => { if (curCue === c) curCue = null; });
  }

  async function pump() {
    if (busy) return;
    busy = true;
    const myGen = gen, v = T.vid();
    while (queue.length && myGen === gen) {
      const c = queue.shift();
      if (v.currentTime > c.s + c.d + 4) continue;   // çok geç kaldı, atla
      T.Speed.updateSlow(v, queue.length);
      await playCue(c, v, myGen);
      if (myGen !== gen) return;
      T.Speed.updateSlow(v, queue.length);
    }
    if (myGen === gen) { T.Speed.unduck(v); T.Speed.restoreSlow(v); busy = false; }
  }

  function bind(v) {
    if (v === bound) return;
    bound = v;
    v.addEventListener('pause', () => T.Speech.pause());
    v.addEventListener('play', () => T.Speech.resume());
    v.addEventListener('seeking', () => { stop(); last = -1; });
    v.addEventListener('ended', stop);
    T.Speed.watch(v);
  }

  function tick() {
    const v = T.vid(); if (!v) return;
    bind(v);
    const pl = document.getElementById('movie_player');
    if (pl) T.Fit.watch(pl);
    if (++tickN % 10 === 0) T.Fit.schedule();
    if (pl && pl.classList.contains('ad-showing')) {   // reklam sırasında dublaj, hız ve katman yok
      T.Speed.restore();
      if (busy || queue.length || T.Flow.cur() >= 0) stop();
      return;
    }
    const active = T.active();
    if (active) T.Speed.apply(v); else if (T.Speed.isSet()) T.Speed.restore();
    if (!active) return;

    const cues = S.cues, t = v.currentTime;
    let i = -1;
    for (let k = 0; k < cues.length; k++) {
      if (cues[k].s <= t && t < cues[k].s + cues[k].d) { i = k; break; }
      if (cues[k].s > t) { i = -2 - k; break; }
    }
    // video zamanına göre son geçilen cümle (akan panel için)
    const ti = i >= 0 ? i : (i <= -2 ? -2 - i - 1 : cues.length - 1);
    driveFocus(ti);                                    // duraklatılmışken de güncellenir

    if (v.paused) return;

    // ses video akışının gerisinde kalırsa videoyu geçici yavaşlat
    if (busy) {
      const over = curCue && t > curCue.s + curCue.d + 0.3;
      const need = queue.length >= 1 || over;
      if (need && !T.Speed.slowed()) T.Speed.startSlow(v);
      else if (!need && T.Speed.slowed()) T.Speed.restoreSlow(v);
    }
    // Azure: sonraki cümleleri önceden üret
    if (T.Speech.useAzure()) {
      const from = i >= 0 ? i + 1 : i <= -2 ? -2 - i : cues.length;
      for (let k = from; k < Math.min(from + 4, cues.length); k++) T.Speech.prefetch(cues[k].text);
    }
    if (i < 0 || i === last) return;
    last = i;
    if (t - cues[i].s > 1.2) return;                   // sarma sonrası yarım cümleyi atla (sesi)
    queue.push(cues[i]);
    pump();
  }

  T.Engine = { stop };
  setInterval(tick, 100);

  T.on('cfg', () => {
    if (!cfg.enabled) stop();
    T.syncHide();
  });
  T.on('cues', () => { last = -1; T.Flow.clear(); });   // yeni metin: panel baştan kurulur
  T.on('nav', () => {
    stop();
    T.Speed.restore();
    if (S.cueVid !== T.curVid()) { S.cues = []; last = -1; }
    T.syncHide();
    T.Fit.schedule();
  });
})();
