// Akan metin paneli (tek görünüm).
// Satırlar mutlak konumlu; konum ve büyütme yalnızca `transform` ile verilir.
// Yükseklikler bir kez ölçülür, hedef konumlar hesapla bulunur, hareketi CSS geçişi yapar:
//  - yeniden satır kırılması (reflow) yok  → "atlama" yok
//  - süzülme zaman tabanlı (CSS)           → kare hızından bağımsız
//  - panel yüksekliği görünen cümlelere göre ayarlanır (1 / 2 / 3 cümle)
(() => {
  const T = window.TRDUB, cfg = T.cfg, S = T.S;
  const RANGE = 5;                                   // odağın üstünde/altında DOM'da tutulan satır sayısı
  const els = new Map(), hs = new Map();            // sıra -> element / ölçülen yükseklik
  let flow = null, track = null, ro = null, raf = 0, cur = -1, readIdx = -1, lastW = 0;
  const zoom = () => Math.min(2, Math.max(1, +cfg.capZoom || 1.4));

  function ensure() {
    const p = document.getElementById('movie_player');
    if (!p) return null;
    if (!flow || flow.parentNode !== p) {
      if (flow) flow.remove();
      flow = document.createElement('div'); flow.id = 'trdub-flow';
      track = document.createElement('div'); track.className = 'trdub-track';
      flow.appendChild(track); p.appendChild(flow);
      els.clear(); hs.clear(); cur = -1; lastW = 0;
      if (window.ResizeObserver) {
        if (ro) ro.disconnect();
        // yalnızca GENİŞLİK değişince yeniden kur (yükseklik değişimini biz yapıyoruz)
        ro = new ResizeObserver(() => { const w = flow.clientWidth; if (w !== lastW) { lastW = w; soon(); } });
        ro.observe(flow);
      }
    }
    return flow;
  }

  function render() {
    const cues = S.cues;
    const lo = Math.max(0, cur - RANGE), hi = Math.min(cues.length - 1, cur + RANGE);
    for (const [i, el] of [...els]) if (i < lo || i > hi) { el.remove(); els.delete(i); hs.delete(i); }
    const fresh = [];
    for (let i = lo; i <= hi; i++) {
      if (els.has(i)) continue;
      const el = document.createElement('div');
      el.className = 'fl' + (i < cur ? ' past' : '');
      const sp = document.createElement('span'); sp.textContent = cues[i].text; el.appendChild(sp);
      el._new = true;
      track.appendChild(el); els.set(i, el); fresh.push(i);
    }
    fresh.forEach(i => hs.set(i, els.get(i).offsetHeight));   // yükseklikler tek geçişte ölçülür
  }

  // Görünen pencere: 1 → yalnız şu an; 2 → şu an + sonraki; 3 → önceki + şu an + sonraki
  function layout(snap) {
    if (!flow || cur < 0 || !els.has(cur)) return;
    const z = zoom(), L = T.lines();
    const hc = (hs.get(cur) || 0) * z;
    const keys = [...els.keys()], lo = Math.min(...keys), hi = Math.max(...keys);
    const ys = new Map([[cur, 0]]);
    for (let i = cur - 1; i >= lo; i--) ys.set(i, ys.get(i + 1) - (hs.get(i) || 0));
    for (let i = cur + 1; i <= hi; i++) ys.set(i, ys.get(i - 1) + (i - 1 === cur ? hc : (hs.get(i - 1) || 0)));
    const a = Math.max(lo, cur - (L === 3 ? 1 : 0)), b = Math.min(hi, cur + (L === 1 ? 0 : 1));
    const fs = parseFloat(getComputedStyle(flow).fontSize) || 16, pad = fs * 0.45;
    const top = ys.get(a), bottom = ys.get(b) + (b === cur ? hc : (hs.get(b) || 0));
    const base = pad - top;
    const quick = [];
    if (snap) { flow.style.transition = 'none'; quick.push(flow); }
    flow.style.height = Math.ceil(bottom - top + 2 * pad) + 'px';
    els.forEach((el, i) => {
      if (snap || el._new) { el.style.transition = 'none'; quick.push(el); }   // anında yerleş
      el.style.transform = 'translate3d(0,' + (ys.get(i) + base).toFixed(1) + 'px,0) scale(' + (i === cur ? z : 1) + ')';
      el.classList.toggle('hid', i < a || i > b);
      el._new = false;
    });
    if (quick.length) { void flow.offsetWidth; quick.forEach(el => { el.style.transition = ''; }); }
  }

  function focus(idx) {
    const cues = S.cues;
    if (idx < 0 || idx >= cues.length || idx === cur) return;
    if (!ensure()) return;
    const snap = cur < 0 || Math.abs(idx - cur) > 3;
    T.dbg('focus', cur, '->', idx, snap ? 'snap' : 'glide');
    cur = idx;
    render();
    els.forEach((el, i) => {
      el.classList.toggle('cur', i === idx);
      el.classList.toggle('past', i < idx);
      el.classList.toggle('reading', !!cfg.capHi && i === readIdx);
    });
    layout(snap);
  }

  function relayout() {
    if (!flow || cur < 0) return;
    els.forEach((el, i) => hs.set(i, el.offsetHeight));
    layout(true);
  }
  function soon() { if (!raf) raf = requestAnimationFrame(() => { raf = 0; relayout(); }); }

  function reading(idx, on) {
    if (on) readIdx = idx; else if (readIdx === idx) readIdx = -1;
    els.forEach((el, i) => el.classList.toggle('reading', !!cfg.capHi && i === readIdx));
  }
  function clear() {
    els.forEach(el => el.remove()); els.clear(); hs.clear();
    cur = -1; readIdx = -1;
    if (flow) flow.style.height = '0px';
  }

  T.Flow = { cur: () => cur, focus, reading, clear, relayout };
  // tema / satır sayısı değişti: yeniden ölç. Yazı tipi geç yüklenirse de yeniden ölç.
  T.on('style', () => { reading(readIdx, true); soon(); });
  if (document.fonts && document.fonts.addEventListener) document.fonts.addEventListener('loadingdone', soon);
})();
