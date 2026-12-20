// Oyun temaları: tek kaynak. Hem içerik betikleri hem popup bu dosyayı okur.
// Oyunların kendi yazı tipleri lisanslı olduğundan, açık lisanslı (OFL) benzerleri paketlenmiştir.
// Alanlar: font/weight/fsm (yazı ailesi, kalınlık, boyut çarpanı), ls (harf aralığı),
// fg (yazı), hi (okunurken vurgu), panel (zemin), act (aktif satır arkası), blur (px),
// radius (px), shadow (yazı gölgesi), edge (panel kenar çizgisi/vurgusu), prev (popup önizleme zemini)
window.TRDUB_THEMES = [
  { id: 'default', name: 'Varsayılan',
    font: 'Roboto, "Segoe UI", Arial, sans-serif', weight: 400, fsm: 1, ls: 'normal',
    fg: '#EDEDED', hi: '#FFE08A', panel: 'rgba(0,0,0,.36)', act: 'rgba(0,0,0,.34)',
    blur: 6, radius: 10, shadow: '0 1px 2px rgba(0,0,0,.6)', edge: 'none', prev: '#1a1a1a' },
  { id: 'minecraft', name: 'Minecraft',
    font: '"TRDub Pixelify", "Courier New", monospace', weight: 500, fsm: 0.95, ls: 'normal',
    fg: '#FFFFFF', hi: '#FFFF55', panel: 'rgba(0,0,0,.50)', act: 'rgba(0,0,0,.30)',
    blur: 0, radius: 0, shadow: '2px 2px 0 #3F3F3F', edge: 'none', prev: '#2b2b2b' },
  { id: 'elden', name: 'Elden Ring',
    font: '"TRDub Garamond", Georgia, serif', weight: 500, fsm: 1.08, ls: '.01em',
    fg: '#DCD3B8', hi: '#F2D27A', panel: 'rgba(12,10,8,.58)', act: 'rgba(12,10,8,.40)',
    blur: 4, radius: 4, shadow: '0 1px 3px rgba(0,0,0,.9)', edge: 'inset 0 0 0 1px rgba(214,185,112,.38)', prev: '#14100b' },
  { id: 'cyberpunk', name: 'Cyberpunk 2077',
    font: '"TRDub Rajdhani", "Segoe UI", Arial, sans-serif', weight: 600, fsm: 1.08, ls: '.02em',
    fg: '#F5F5F5', hi: '#FCEE0A', panel: 'rgba(6,8,14,.64)', act: 'rgba(0,240,255,.10)',
    blur: 4, radius: 2, shadow: '0 0 6px rgba(0,240,255,.35)', edge: 'inset 3px 0 0 #00F0FF', prev: '#0b0e16' },
  { id: 'valorant', name: 'Valorant',
    font: '"TRDub Barlow", "Arial Narrow", Arial, sans-serif', weight: 600, fsm: 1.12, ls: '.02em',
    fg: '#ECE8E1', hi: '#FF4655', panel: 'rgba(15,25,35,.68)', act: 'rgba(255,70,85,.12)',
    blur: 4, radius: 2, shadow: '0 1px 2px rgba(0,0,0,.7)', edge: 'inset 0 -3px 0 #FF4655', prev: '#0f1923' },
  { id: 'fortnite', name: 'Fortnite',
    font: '"TRDub Rubik", "Segoe UI", Arial, sans-serif', weight: 700, fsm: 0.95, ls: 'normal',
    fg: '#FFFFFF', hi: '#FFE933', panel: 'rgba(21,16,64,.64)', act: 'rgba(0,174,255,.18)',
    blur: 4, radius: 14, shadow: '0 2px 0 rgba(0,40,120,.8)', edge: 'inset 0 0 0 2px rgba(0,174,255,.55)', prev: '#1b1550' }
];
