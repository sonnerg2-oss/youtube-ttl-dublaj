// Video hızı ("verimli mod"), ses kısma ve geçici yavaşlatma.
(() => {
  const T = window.TRDUB, cfg = T.cfg;
  let expected = null, origRate = null, speedFor = null, manual = false, slowed = null;
  let origVol = 1, ducked = false;

  const setPR = (v, r) => { expected = r; v.playbackRate = r; };
  function restore() {
    const v = T.vid();
    if (v && speedFor !== null && !manual && origRate) setPR(v, origRate);
    slowed = null; speedFor = null; manual = false; origRate = null;
  }
  function apply(v) {
    if (manual) return;
    const want = cfg.vrate || 1;
    if (speedFor !== T.curVid()) {
      if (speedFor !== null) restore();
      origRate = v.playbackRate; speedFor = T.curVid(); setPR(v, want);
      return;
    }
    // ayar popup'tan değişmişse yeni hızı uygula (yavaşlatma sırasında değil)
    if (!slowed && expected !== null && Math.abs(expected - want) > 0.001) setPR(v, want);
  }
  function duck(v) { if (!ducked) { origVol = v.volume; ducked = true; } v.volume = origVol * cfg.duck / 100; }
  function unduck(v) { if (v && ducked) { v.volume = origVol; ducked = false; } }
  function startSlow(v) {
    if (slowed || manual) return;
    const base = v.playbackRate, val = Math.max(0.75, +(base * 0.85).toFixed(2));
    setPR(v, val); slowed = { base, val };
  }
  function restoreSlow(v) {
    if (slowed && v && Math.abs(v.playbackRate - slowed.val) < 0.001) setPR(v, slowed.base);
    slowed = null;
  }
  function updateSlow(v, queueLen) {
    if (queueLen >= 1 && !slowed) startSlow(v);
    else if (queueLen === 0) restoreSlow(v);
  }
  // hız değişikliği bizden değilse kullanıcının elle yaptığı kabul edilir
  function watch(v) {
    v.addEventListener('ratechange', () => {
      if (expected !== null && Math.abs(v.playbackRate - expected) < 0.001) return;
      if (speedFor !== null) { manual = true; slowed = null; expected = null; }
    });
  }

  T.Speed = { apply, restore, duck, unduck, startSlow, restoreSlow, updateSlow, watch,
              isSet: () => speedFor !== null, slowed: () => slowed };
})();
