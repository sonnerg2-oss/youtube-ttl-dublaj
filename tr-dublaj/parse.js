// [alaycı bir şekilde], [Müzik], ♪ gibi ses/ton notlarını ayıkla (dublajda okunmaz, panelde görünmez)
function trdubStripNotes(s) {
  return s
    .replace(/\[[^\]]*\]/g, ' ')        // tam köşeli parantez
    .replace(/^[^\[\]]*\]/, ' ')         // önceki parçadan açılıp burada kapanan
    .replace(/\[[^\]]*$/, ' ')           // burada açılıp sonraki parçada kapanacak olan
    .replace(/[♪♫]+/g, ' ')
    .replace(/\s+/g, ' ').trim();
}
// timedtext (json3 / xml) -> [{s, d, text}] (saniye)
function trdubParse(body) {
  let events = [];
  body = (body || '').trim();
  if (!body) return [];
  if (body[0] === '{') {
    let j; try { j = JSON.parse(body); } catch (e) { return []; }
    events = (j.events || []).filter(e => e.segs).map(e => ({
      t: e.tStartMs, d: e.dDurationMs || 0,
      segs: e.segs.map(s => ({ w: s.utf8 || '', o: s.tOffsetMs }))
    }));
  } else if (typeof DOMParser !== 'undefined') {
    const x = new DOMParser().parseFromString(body, 'text/xml');
    events = [...x.querySelectorAll('p')].map(p => {
      const ss = [...p.querySelectorAll('s')];
      return {
        t: +p.getAttribute('t'), d: +p.getAttribute('d') || 0,
        segs: ss.length ? ss.map(s => ({ w: s.textContent, o: +s.getAttribute('t') || 0 }))
                        : [{ w: p.textContent }]
      };
    });
  }
  const clean = s => s.replace(/\s+/g, ' ').trim();
  const wordLevel = events.some(e => e.segs.length > 1 && e.segs.some(s => s.o != null && s.o > 0));
  let cues = [];

  if (wordLevel) {
    const words = [], seen = new Set();
    for (const e of events) for (const s of e.segs) {
      const w = clean(s.w); if (!w) continue;
      const t = e.t + (s.o || 0), k = t + '|' + w;
      if (seen.has(k)) continue; seen.add(k);
      words.push({ t, w });
    }
    words.sort((a, b) => a.t - b.t);
    let cur = null;
    const push = () => { if (cur) { cues.push({ s: cur.t / 1000, last: cur.last / 1000, text: cur.ws.join(' ') }); cur = null; } };
    for (const w of words) {
      if (cur && (w.t - cur.last > 800 || cur.ws.join(' ').length > 110 || w.t - cur.t > 6000)) push();
      if (!cur) cur = { t: w.t, last: w.t, ws: [] };
      cur.ws.push(w.w); cur.last = w.t;
      if (/[.?!…]$/.test(w.w)) push();
    }
    push();
  } else {
    for (const e of events) {
      const text = clean(e.segs.map(s => s.w).join(''));
      if (text) cues.push({ s: e.t / 1000, last: (e.t + e.d) / 1000, text });
    }
  }
  cues = cues.map(c => ({ ...c, text: trdubStripNotes(c.text) })).filter(c => c.text);
  cues.sort((a, b) => a.s - b.s);
  // cümle birleştirme: noktalama / boşluk / uzunluğa göre
  const merged = [];
  for (const c of cues) {
    const m = merged[merged.length - 1];
    if (m && !/[.?!…]$/.test(m.text) && c.s - m.last < 1.5 && m.text.length + c.text.length < 180 && c.s - m.s < 12) {
      m.text += ' ' + c.text; m.last = Math.max(m.last, c.last);
    } else merged.push({ ...c });
  }
  cues = merged;
  // süre: bir sonraki cue'ya kadar (en fazla 12 sn)
  cues.forEach((c, i) => {
    const next = cues[i + 1] ? cues[i + 1].s : Infinity;
    c.d = Math.max(0.8, Math.min(12, next - c.s, Math.max(c.last - c.s + 1.2, 1.5)));
    delete c.last;
  });
  return cues;
}
if (typeof module !== 'undefined') module.exports = { trdubParse, trdubStripNotes };
