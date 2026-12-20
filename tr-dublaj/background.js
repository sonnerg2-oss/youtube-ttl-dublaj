const esc = s => s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
chrome.runtime.onMessage.addListener((m, _s, send) => {
  if (m.type !== 'tts') return;
  chrome.storage.local.get({ key: '', region: 'westeurope', voice: 'tr-TR-EmelNeural' }, async o => {
    try {
      if (!o.key) throw new Error('API anahtarı yok');
      const ssml = `<speak version='1.0' xml:lang='tr-TR'><voice name='${o.voice}'>${esc(m.text)}</voice></speak>`;
      const r = await fetch(`https://${o.region}.tts.speech.microsoft.com/cognitiveservices/v1`, {
        method: 'POST',
        headers: {
          'Ocp-Apim-Subscription-Key': o.key,
          'Content-Type': 'application/ssml+xml',
          'X-Microsoft-OutputFormat': 'audio-24khz-48kbitrate-mono-mp3',
          'User-Agent': 'tr-dublaj'
        },
        body: ssml
      });
      if (!r.ok) throw new Error('HTTP ' + r.status);
      const u8 = new Uint8Array(await r.arrayBuffer());
      let s = ''; for (let i = 0; i < u8.length; i += 0x8000) s += String.fromCharCode.apply(null, u8.subarray(i, i + 0x8000));
      send({ ok: true, data: btoa(s) });
    } catch (e) { send({ ok: false, error: String(e.message || e) }); }
  });
  return true;
});
