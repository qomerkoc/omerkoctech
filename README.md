# @omerkoctech Reels / Shorts — Remotion şablonu

Kameraya konuştuğun videoyu (A-roll) alır; üstüne **kelime kelime altyazı**, **ekran kaydı + zoom**, **başlık / ikon / ok animasyonları**, **ses efekti + müzik** ekler ve aynı videodan **Reels** ve **Shorts** versiyonunu ayrı ayrı çıkarır.

Kod yazmana gerek yok: her video için Claude sana bir `video.json` (kurgu planı) verir, sen dosyaları koyup tek komut çalıştırırsın.

---

## 1. Bir kere kurulum (Mac)

1. Node.js kur: https://nodejs.org (LTS sürümü).
2. Terminal'i aç:
   ```bash
   git clone https://github.com/qomerkoc/omerkoctech.git
   cd omerkoctech
   npm install
   ```
3. Altyazı için Whisper ilk çalıştırmada kendi kendine kurulur. Bunun için Xcode araçları lazım; yoksa: `xcode-select --install`

## 2. Her video için akış

```bash
npm run yeni -- chatgpt-gizli-ozellik      # klasörü aç
```

1. `public/videolar/chatgpt-gizli-ozellik/` içine at:
   - `aroll.mp4` → kameraya konuştuğun çekim (iPhone, dikey)
   - `ekran1.mp4`, `ekran2.mp4` … → ekran kayıtları (ya da `.png` ekran görüntüsü)
   - B-roll varsa onları da
2. `video.json` dosyasını Claude'un verdiği kurgu planıyla değiştir.
3. Altyazıyı çıkar (Türkçe, kelime kelime):
   ```bash
   npm run altyazi -- chatgpt-gizli-ozellik
   ```
   Yanlış yazılan kelime olursa `altyazi.json` içinde `text` alanını düzelt.
4. Önizle (tarayıcıda açılır, sağdaki props'tan `slug`'ı değiştir):
   ```bash
   npm run studio
   ```
5. Çıktı al:
   ```bash
   npm run hepsi -- chatgpt-gizli-ozellik     # ikisi birden
   npm run reels -- chatgpt-gizli-ozellik     # sadece Reels
   npm run shorts -- chatgpt-gizli-ozellik    # sadece Shorts
   ```
   Videolar `cikti/` klasörüne düşer.

Müzik: `public/muzik/` içine telifsiz bir mp3 koy, `video.json`'da `"muzik": { "dosya": "parca.mp3", "ses": 0.12 }` yaz.
Ses efektleri hazır: `public/sfx/` → `whoosh.mp3`, `pop.mp3`, `ding.mp3`, `click.mp3` (istediğin mp3'ü ekleyebilirsin).

---

## 3. `video.json` formatı

Zamanlar **saniye**. A-roll hep en altta akar, sesi oradan gelir; sahneler onun üstüne biner.

```jsonc
{
  "baslik": "ChatGPT'nin gizli özelliği",
  "renkler": { "ana": "#0B0F19", "vurgu": "#22E584", "yazi": "#FFFFFF" },
  "font": "Montserrat",               // Montserrat | Poppins | Inter | Anton | Bebas Neue
  "aroll": "aroll.mp4",
  "arollBas": 0.4,                    // baştaki boşluğu kırp (sn)
  "sure": 38,                         // boşsa A-roll uzunluğu
  "muzik": { "dosya": "lofi.mp3", "ses": 0.12 },
  "altyazi": { "vurgu": ["chatgpt", "gizli"], "konum": 26 },   // vurgu kelimeler renkli; konum = alttan %
  "sahneler": [
    { "tip": "zoomAroll", "bas": 0, "sure": 1.5, "olcek": 1.18 },
    { "tip": "popup", "bas": 0.3, "sure": 1.5, "ikon": "🤯", "metin": "10 SN", "konum": "ust", "sfx": "pop.mp3" },
    { "tip": "ekran", "bas": 2, "sure": 4, "dosya": "ekran1.mp4", "kaynakBas": 0,
      "zoom": { "baslangic": 1, "bitis": 1.6, "x": 70, "y": 30 },
      "ok": { "x": 70, "y": 30, "aci": 135 }, "sfx": "whoosh.mp3" },
    { "tip": "baslik", "bas": 6, "sure": 1.8, "metin": "Adım 1", "altMetin": "Ayarlar > Kişiselleştir", "ikon": "⚙️", "sfx": "whoosh.mp3" },
    { "tip": "araSahne", "bas": 9, "sure": 2, "dosya": "broll1.mp4" }
  ],
  "cta": {
    "reels":  { "metin": "Promptu DM'den atayım, yorumlara yaz:", "anahtarKelime": "PROMPT" },
    "shorts": { "metin": "Prompt sabit yorumda 👇" },
    "sure": 3
  }
}
```

| Sahne tipi | Ne yapar |
|---|---|
| `zoomAroll` | Konuşurken yüze punch-in zoom |
| `popup` | A-roll üstünde zıplayan ikon / etiket |
| `ekran` | Ekran kaydı kart içinde, yumuşak zoom/pan, istersen ok |
| `baslik` | Tam ekran başlık kartı |
| `araSahne` | B-roll video ya da görsel (hafif Ken Burns) |

`ok` ve `zoom` içindeki `x`, `y`: ekranın yüzde kaçında (0-100).

Son `cta.sure` saniyede CTA kartı çıkar: Reels'te anahtar kelime + @omerkoctech, Shorts'ta kendi metni.

---

Fontlar `public/fontlar/` içinde (SIL Open Font License), internetsiz çalışır.
