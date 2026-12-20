# 🎙️ YouTube TTL Dublaj (`youtube-ttl-dublaj`)

[![License: MIT](https://img.shields.io/badge/License-MIT-blue.svg)](LICENSE)
[![Manifest V3](https://img.shields.io/badge/Chrome%20Extension-Manifest%20V3-brightgreen.svg)](#kurulum-rehberi)
[![Claude Ready](https://img.shields.io/badge/AI%20Ready-Claude%20%C4%B0le%20Dil%20Ekle-orange.svg)](#claude-ortamında-kendi-dilinizi-ekleme)

**YouTube videolarında birden fazla metin satırında canlı çeviri, akıcı altyazı takibi ve gerçek zamanlı seslendirme (dublaj) sunan açık kaynaklı Chrome eklentisi.**

Bu proje, kaynak kodu tamamen açık ve bağımlılıksız (build adımı olmadan) paylaşılmıştır. Varsayılan olarak **Türkçe** yapılandırılmış olsa da, kodu indirip **Claude** (Claude Code, Claude.ai vb.) ortamında dakikalar içinde **kendi dilinize (İngilizce, Almanca, İspanyolca, Japonca, Arapça, Fransızca vb.)** kolayca uyarlayabilirsiniz.

> **[🇬🇧 English Summary & Claude Adaptation Guide](#-english-overview--adapt-to-your-language-in-claude)**

---

## ✨ Öne Çıkan Özellikler

- **Birden Fazla Metinde Canlı Çeviri ve Seslendirme:** YouTube'un yerel veya otomatik çevrilmiş (`Auto-translate`) altyazı akışlarını (`/api/timedtext`) anlık yakalar; önceki, okunan ve sonraki cümleleri **1, 2 veya 3 satır** halinde aynı anda akan bir panelde gösterirken eşzamanlı olarak seslendirir.
- **Okunan Cümle Vurgusu & Otomatik Senkronizasyon:** Seslendirilen metin panelde anlık vurgulanır; konuşma videonun gerisinde kalırsa video geçici olarak yavaşlatılarak ses-görüntü uyumu korunur.
- **Orijinal Ses Kısma (Audio Ducking):** Dublaj okunurken videonun orijinal sesini belirlediğiniz orana (`%0–%60`) otomatik kısar.
- **Ücretsiz Tarayıcı Sesi + Opsiyonel Azure Neural TTS:** Kurar kurmaz tarayıcınızın yerleşik Web Speech API sesiyle **tamamen ücretsiz** çalışır; dilerseniz daha doğal ses için kendi Azure Neural TTS anahtarınızı ekleyebilirsiniz.
- **6 Oyun Temalı Altyazı Şablonu:** *Varsayılan, Minecraft, Elden Ring, Cyberpunk 2077, Valorant* ve *Fortnite* temaları + ekrana göre otomatik ölçekleme (`960 px` referanslı).
- **Akıllı Temizlik ve Reklam Koruması:** `[Müzik]`, `♪` gibi ses efekt notlarını seslendirmeden ayıklar; YouTube reklamları sırasında dublajı ve hız kontrolünü otomatik duraklatır.
- **%100 Gizlilik:** Hiçbir sunucuya veri göndermez, takip kodu içermez. Varsa Azure API anahtarınız yalnızca kendi tarayıcınızda (`chrome.storage.local`) saklanır.

---

## 📸 Ekran Görüntüleri

### Oynatıcı İçi Çok Satırlı Canlı Altyazı ve Dublaj Paneli
Birden fazla metin satırını aynı anda gösteren, okunan cümleyi anlık vurgulayan şeffaf katman:

![Oynatıcı İçi Canlı Altyazı Paneli](docs/images/preview-subtitle.jpg)

### Eklenti Ayar Paneli (Popup)
Ses kısma, video/konuşma hızı, görünen satır sayısı (1–3), punto boyutu, 6 oyun teması ve ses motoru seçimi:

<p align="center">
  <img src="docs/images/preview-popup.png" alt="Eklenti Ayar Paneli" width="320" />
</p>

---

## 📦 Kurulum Rehberi (Görselli Adım Adım)

### Yöntem 1: Hazır ZIP Paketini İndir (En Hızlı)
1. [Releases sayfasından](../../releases) veya doğrudan [`dist/youtube-ttl-dublaj-v0.10.zip`](dist/youtube-ttl-dublaj-v0.10.zip) dosyasını indirin.
2. ZIP dosyasını bilgisayarınızda bir klasöre çıkarın (içinden `tr-dublaj` klasörü çıkacaktır).

*(Alternatif olarak repoyu klonlayabilirsiniz: `git clone https://github.com/sonnerg2-oss/youtube-ttl-dublaj.git`)*

### Adım 1 — Chrome Eklentiler Sayfasını Açın ve Geliştirici Modunu Etkinleştirin
Chrome adres çubuğuna `chrome://extensions` yazıp Enter'a basın ve sağ üst köşedeki **Geliştirici modu (Developer mode)** anahtarını açın:

![Adım 1: Geliştirici Modunu Açma](docs/images/install-step-1-extensions.jpg)

### Adım 2 — Paketlenmemiş Öğe Olarak Yükleyin
Sol üstteki **Paketlenmemiş öğe yükle (Load unpacked)** butonuna tıklayın ve açılan pencereden `tr-dublaj` klasörünü (içinde `manifest.json` bulunan klasör) seçin:

![Adım 2: Paketlenmemiş Öğe Yükleme](docs/images/install-step-2-load-unpacked.jpg)

### Adım 3 — YouTube'da Altyazıyı (CC) Açın ve İzlemeye Başlayın
Herhangi bir YouTube videosunda **Altyazılar (CC)** butonunu açıp dilinizi (veya *Otomatik çevir → Türkçe*) seçin. Sağ üstteki eklenti simgesinden **Türkçe dublaj açık** seçeneğinin aktif olduğundan emin olun:

![Adım 3: YouTube'da Altyazı Açma ve Kullanım](docs/images/install-step-3-youtube-cc.jpg)

---

## 🤖 Claude Ortamında Kendi Dilinizi Ekleme

Bu eklentinin temel amacı, **herkesin kaynak kodu alıp Claude ortamında kendi diline uygun canlı çeviri ve seslendirme sürümünü üretebilmesidir.** Repo kökünde Claude için özel olarak hazırlanmış [`CLAUDE.md`](CLAUDE.md) talimat dosyası bulunur.

### Nasıl Yapılır?
1. Bu repoyu bilgisayarınıza indirin veya klonlayın.
2. Projeyi **Claude Code**, **Claude.ai (Projects)** veya sevdiğiniz yapay zeka kod editöründe açın.
3. Aşağıdaki hazır istemi (prompt) kendi hedef dilinizi yazarak Claude'a verin:

```text
CLAUDE.md dosyasındaki talimatları takip ederek bu Chrome eklentisini [HEDEF DİL — örn. Almanca (de / de-DE)] için uyarla.
- YouTube altyazı yakalama filtresini (tr-dublaj/content.js),
- Tarayıcı Web Speech API ses seçimini (tr-dublaj/speech.js),
- Azure Neural TTS dil/ses ayarlarını (tr-dublaj/background.js, popup.html, popup.js),
- Arayüz metinlerini (manifest.json, popup.html, popup.js, themes-data.js)
hedef dile göre güncelle.
```

### Dil Uyarlamasında Değişen 4 Ana Nokta

| Dosya | Görevi | Örnek Değişiklik (`tr` → `de`) |
| --- | --- | --- |
| `tr-dublaj/content.js` | YouTube altyazı dil filtresi | `tlang === 'tr' \|\| (!tlang && lang === 'tr')` → `'de'` |
| `tr-dublaj/speech.js` | Tarayıcı TTS sesi ve dili | `startsWith('tr')`, `u.lang = 'tr-TR'` → `'de'`, `'de-DE'` |
| `tr-dublaj/background.js` | Azure Neural TTS SSML dili | `xml:lang='tr-TR'`, `tr-TR-EmelNeural` → `de-DE`, `de-DE-KatjaNeural` |
| `tr-dublaj/popup.html` & `manifest.json` | Arayüz etiketleri ve ses listesi | Menü metinleri ve ses seçenekleri |

> **İpucu:** Hata ayıklama günlüklerini görmek için herhangi bir YouTube video adresinin sonuna `&trdubdebug` ekleyip tarayıcı konsolunu (`F12`) açabilirsiniz.

---

## 🏗️ Kod Yapısı ve Modül Mimarisi

Eklenti tamamen saf JavaScript (Vanilla JS) ile yazılmıştır; derleme (build) veya dış paket gerektirmez.

```mermaid
flowchart LR
    YT["YouTube /api/timedtext"] --> INJ["inject.js (MAIN world)"]
    INJ -->|postMessage| CNT["content.js"]
    CNT --> PRS["parse.js (json3 / xml)"]
    PRS --> CORE["core.js (TRDUB state & bus)"]
    CORE --> ENG["engine.js (Zamanlayıcı & Senkron)"]
    ENG --> FLOW["view-flow.js (Çok satırlı panel)"]
    ENG --> SPD["speed.js (Hız & Ses Kısma)"]
    ENG --> SPC["speech.js (Web Speech / Azure)"]
    SPC -->|Azure TTS| BG["background.js (Service Worker)"]
    THM["themes-data.js + theme.js + fit.js"] --> FLOW
```

### Klasör ve Dosya Özeti

```text
youtube-ttl-dublaj/
├── tr-dublaj/               # Chrome'a doğrudan yüklenen eklenti kaynak kodu
│   ├── manifest.json        # Manifest V3 yapılandırması ve betik yükleme sırası
│   ├── inject.js            # YouTube timedtext ağ yanıtlarını yakalar (MAIN world)
│   ├── parse.js             # json3/xml altyazıları cümlelere birleştirir, [Müzik] notlarını temizler
│   ├── core.js              # window.TRDUB isim alanı, ayarlar ve olay yolu
│   ├── themes-data.js       # 6 oyun temasının tek kaynak tanımları
│   ├── theme.js             # Seçili temayı CSS değişkenlerine uygular
│   ├── fit.js               # Oynatıcı genişliğine göre otomatik font ölçekleme
│   ├── view-flow.js         # 1–3 satırlı akan canlı altyazı katmanı ve cümle vurgusu
│   ├── speed.js             # Video hızı, ses kısma (ducking) ve gecikmede yavaşlatma
│   ├── speech.js            # Tarayıcı TTS ve önbellekli Azure Neural TTS oynatıcı
│   ├── engine.js            # Cümle kuyruğu, reklam algılama ve panel odak senkronizasyonu
│   ├── content.js           # Dil filtresi ve YouTube SPA geçiş dinleyicisi
│   ├── background.js        # Azure TTS istekleri için Service Worker
│   ├── popup.html / .js     # Eklenti ayar penceresi
│   └── fonts/               # Açık lisanslı (OFL) tema yazı tipleri ve lisans metinleri
├── docs/
│   ├── images/              # Önizleme ve kurulum ekran görüntüleri
│   └── SHARE.md             # Sosyal medya / topluluk paylaşım şablonları
├── dist/
│   └── youtube-ttl-dublaj-v0.10.zip
├── CLAUDE.md                # Claude için otomatik dil uyarlama rehberi
├── LICENSE                  # MIT Lisansı
└── README.md
```

---

## 🇬🇧 English Overview — Adapt to Your Language in Claude

**YouTube TTL Dublaj** is a free, open-source (MIT) Manifest V3 Chrome extension that captures YouTube's live / auto-translated subtitles, displays a **multi-line (1–3 lines) live scrolling subtitle overlay** with active sentence highlighting, and performs **real-time voiceover (dubbing)** via the free browser Web Speech API or optional Azure Neural TTS.

It ships with Turkish (`tr-TR`) by default, and includes a dedicated [`CLAUDE.md`](CLAUDE.md) file so you can open this repo in **Claude** (Claude Code or Claude.ai) and ask:

> *"Follow `CLAUDE.md` and adapt this Chrome extension to **[Your Language, e.g. Spanish `es-ES` / Japanese `ja-JP` / German `de-DE`]**."*

Then load the `tr-dublaj/` folder via `chrome://extensions` → **Developer mode** → **Load unpacked**.

---

## 📄 Lisans

Bu proje **MIT Lisansı** altında tamamen ücretsiz ve açık kaynak olarak sunulmaktadır. Ayrıntılar için [`LICENSE`](LICENSE) dosyasına bakın.  
Oyun temalarında kullanılan paketli yazı tipleri açık kaynaklıdır (OFL / Apache); lisans metinleri [`tr-dublaj/fonts/LICENSES.txt`](tr-dublaj/fonts/LICENSES.txt) içinde yer alır.
