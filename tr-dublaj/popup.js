const DS = { enabled: true, duck: 12, rate: 1, vrate: 0.9, capSize: 16, capTone: 0, capHi: true, capLines: 3, capAuto: true };
const DL = { provider: 'browser', key: '', region: 'westeurope', voice: 'tr-TR-EmelNeural' };
const $ = id => document.getElementById(id);
// tema düğmeleri themes-data.js'ten üretilir (tek kaynak)
window.TRDUB_THEMES.forEach((t, i) => {
  const b = document.createElement('button');
  b.dataset.v = i; b.title = t.name;
  b.style.cssText = 'background:' + t.prev + ';color:' + t.fg + ';font-family:' + t.font + ';font-weight:' + t.weight + ';text-shadow:' + t.shadow + ';border-radius:' + Math.min(t.radius, 8) + 'px';
  b.innerHTML = 'Aa<small></small>'; b.querySelector('small').textContent = t.name;
  $('tone').appendChild(b);
});
function show() { $('az').style.display = $('provider').value === 'azure' ? 'block' : 'none'; }
const fmt = v => Number.isInteger(+v) ? (+v).toFixed(1) : String(+v);
const cur = { vrate: 0.9, rate: 1 };
function hdr() { $('speedHdr').textContent = 'Hız (video ' + fmt(cur.vrate) + 'x, konuşma en çok ' + fmt(cur.rate) + 'x)'; }
function mark(box, v) { [...box.children].forEach(b => b.classList.toggle('on', b.dataset.v === String(v))); }

chrome.storage.sync.get(DS, s => {
  const rate = Math.min(s.rate, 1.5);
  $('enabled').checked = s.enabled; $('duck').value = s.duck; $('rate').value = rate;
  $('dv').textContent = s.duck; $('rv').textContent = rate;
  cur.vrate = s.vrate; cur.rate = rate; hdr();
  $('capHi').checked = s.capHi; $('capAuto').checked = s.capAuto;
  mark($('size'), s.capSize); mark($('tone'), s.capTone in window.TRDUB_THEMES ? s.capTone : 0);
  mark($('vrate'), s.vrate); mark($('lines'), Math.min(3, Math.max(1, Math.round(s.capLines))));
});
chrome.storage.local.get(DL, s => {
  for (const k of ['provider', 'key', 'region', 'voice']) $(k).value = s[k];
  show();
});
function saveS() {
  const s = { enabled: $('enabled').checked, duck: +$('duck').value, rate: +$('rate').value };
  $('dv').textContent = s.duck; $('rv').textContent = s.rate;
  cur.rate = s.rate; hdr();
  chrome.storage.sync.set(s);
}
function saveL() {
  show();
  chrome.storage.local.set({
    provider: $('provider').value, key: $('key').value.trim(),
    region: $('region').value.trim() || 'westeurope', voice: $('voice').value
  });
}
function seg(id, key) {
  const box = $(id);
  box.addEventListener('click', e => {
    const b = e.target.closest('button'); if (!b) return;
    mark(box, b.dataset.v);
    if (key === 'vrate') { cur.vrate = +b.dataset.v; hdr(); }
    chrome.storage.sync.set({ [key]: +b.dataset.v });
  });
}
seg('size', 'capSize'); seg('tone', 'capTone'); seg('vrate', 'vrate'); seg('lines', 'capLines');
['capHi', 'capAuto'].forEach(i => $(i).addEventListener('input', () => chrome.storage.sync.set({ [i]: $(i).checked })));
['enabled', 'duck', 'rate'].forEach(i => $(i).addEventListener('input', saveS));
['provider', 'key', 'region', 'voice'].forEach(i => $(i).addEventListener('input', saveL));
