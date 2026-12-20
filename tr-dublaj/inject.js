// Sayfa dünyasında: oynatıcının indirdiği timedtext yanıtlarını yakalar.
(() => {
  const post = (url, body) => { try { window.postMessage({ src: 'TRDUB', url: String(url), body }, '*'); } catch (e) {} };
  const isTT = u => String(u).includes('/api/timedtext');

  const of = window.fetch;
  window.fetch = function (...a) {
    const p = of.apply(this, a);
    try {
      const u = typeof a[0] === 'string' ? a[0] : (a[0] && a[0].url) || a[0];
      if (isTT(u)) p.then(r => r.clone().text().then(t => post(u, t))).catch(() => {});
    } catch (e) {}
    return p;
  };

  const oo = XMLHttpRequest.prototype.open;
  XMLHttpRequest.prototype.open = function (m, u, ...r) {
    if (isTT(u)) {
      this.addEventListener('load', () => {
        try {
          let b = '';
          if (this.responseType === '' || this.responseType === 'text') b = this.responseText;
          else if (this.responseType === 'arraybuffer') b = new TextDecoder().decode(this.response);
          else if (this.responseType === 'json') b = JSON.stringify(this.response);
          post(u, b);
        } catch (e) {}
      });
    }
    return oo.call(this, m, u, ...r);
  };
})();
