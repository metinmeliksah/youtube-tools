<div align="center">
  <a href="https://yt.meliksah.org/tr">
    <img src="logo.png" alt="Melikşah YouTube Araçları" width="230" />
  </a>

  <h1>YouTube Araçları — Melikşah</h1>

  <p>
    <strong>React 19, Vite ve Cloudflare Pages Functions ile geliştirilmiş açık kaynaklı, çok dilli YouTube araç seti.</strong><br />
    Giriş yapmadan playlist süresini hesaplayın, playlist verilerini dışa aktarın, thumbnail indirin, link dönüştürün ve zaman damgalı URL oluşturun.
  </p>

  <p>
    <a href="https://yt.meliksah.org/tr"><strong>Canlı Kullan (yt.meliksah.org)</strong></a>
    &nbsp;·&nbsp;
    <a href="https://meliksah.org"><strong>Detaylı Bilgi (meliksah.org)</strong></a>
    &nbsp;·&nbsp;
    <a href="./README.md"><strong>English README</strong></a>
    &nbsp;·&nbsp;
    <a href="https://github.com/metinmeliksah/youtube-tools/issues">Hata Bildir</a>
  </p>

  <p>
    <a href="./LICENSE"><img src="https://img.shields.io/badge/Lisans-MIT-e1002d?style=flat-square" alt="MIT Lisansı" /></a>
    <img src="https://img.shields.io/badge/React-19-111115?style=flat-square&logo=react" alt="React 19" />
    <img src="https://img.shields.io/badge/Vite-8-111115?style=flat-square&logo=vite" alt="Vite 8" />
    <img src="https://img.shields.io/badge/Cloudflare-Pages%20Functions-111115?style=flat-square&logo=cloudflare" alt="Cloudflare Pages Functions" />
    <img src="https://img.shields.io/badge/Dil-10%20Dil%20(RTL%20Destekli)-111115?style=flat-square" alt="10 Dil" />
  </p>
</div>

---

> **Kurulumla uğraşmadan hemen kullanmak ister misiniz?**
> Tüm araçları tarayıcınızdan ücretsiz, hızlı ve giriş yapmadan kullanmak için **[yt.meliksah.org](https://yt.meliksah.org/tr)** adresini ziyaret edebilirsiniz.
> Proje hakkında detaylı bilgi almak ve Melikşah'ın diğer açık kaynak çalışmalarına göz atmak için **[meliksah.org](https://meliksah.org)** adresini ziyaret edebilirsiniz.

---

## Özellikler

- **Playlist Süre Hesaplayıcı**: Tek seferde en fazla 5 playlist analiz edin, birleşik toplamı görün, oynatma hızlarını (`1x`, `1.25x`, `1.5x`, `1.75x`, `2x`, `2.5x`, `3x` + özel hızlar) karşılaştırın ve günlük izleme sürenize göre bitirme gününü hesaplayın.
- **Playlist Dışa Aktarıcı**: Video başlığı, kanal, süre ve URL bilgilerini filtrelenebilir tabloya aktarın; **TXT** (sadece linkler veya başlık + link), **CSV** (formül enjeksiyonu korumalı) ya da **JSON** olarak indirin.
- **Thumbnail İndirici**: Videonun mevcut tüm çözünürlüklerini (`maxres`, `standard`, `high`, `medium`, `default`) piksel boyutlarıyla görüntüleyin, tek tıkla kopyalayın veya açın.
- **YouTube Link Dönüştürücü**: Tek bir video URL'sinden Watch, Kısa (`youtu.be`), Embed, Gizlilik Dostu Embed (`youtube-nocookie.com`) ve Shorts bağlantılarını üretin.
- **Zaman Damgalı URL Oluşturucu**: Videoyu belirlediğiniz saniyeden başlatan watch, kısa ve embed bağlantıları oluşturun.
- **10 Dil ve RTL Desteği**: Türkçe (`/tr`), İngilizce (`/`), Çince (`/zh`), Hintçe (`/hi`), İspanyolca (`/es`), Fransızca (`/fr`), Arapça (`/ar`, tam RTL), Bengalce (`/bn`), Portekizce (`/pt`) ve Rusça (`/ru`).
- **Açık, Koyu ve Sistem Teması**: Katı CSP (`script-src 'self'`) kurallarıyla uyumlu, açılışta titreme yapmayan tema altyapısı.

---

## Mimari ve Teknolojiler

- **Arayüz (Frontend)**: React 19, React Router 7, i18next, Vite 8
- **Sunucu / Edge**: Cloudflare Pages Functions ([`functions/api/youtube.js`](./functions/api/youtube.js), [`functions/[[path]].js`](./functions/[[path]].js), [`functions/_lib/youtube.js`](./functions/_lib/youtube.js))
- **API**: YouTube Data API v3 (yalnızca sunucu tarafında çalışır; istemciye asla sızmaz)

---

## Yerel Kurulum ve Çalıştırma

### Gereksinimler

- **Node.js** `18+` (LTS `20+` veya `22+` önerilir) ve `npm`
- **YouTube Data API v3** etkinleştirilmiş bir **Google Cloud** projesi ve API anahtarı

### 1. YouTube Data API v3 Anahtarı Alma

1. [Google Cloud Console](https://console.cloud.google.com/) adresine girin.
2. Yeni bir proje oluşturun veya mevcut bir projeyi seçin.
3. **APIs & Services → Library** bölümünden **YouTube Data API v3** aratıp **Enable (Etkinleştir)** deyin.
4. **APIs & Services → Credentials → Create Credentials → API key** adımlarıyla API anahtarınızı oluşturun.
5. *(Önerilen)* Anahtarı yalnızca **YouTube Data API v3** ile kısıtlayın. HTTP yönlendirici (referrer) kısıtlaması eklerseniz canlı ortamda `YOUTUBE_API_REFERER` değişkenini de tanımlayabilirsiniz.

### 2. Repoyu Klonlayın ve Bağımlılıkları Kurun

```bash
git clone https://github.com/metinmeliksah/youtube-tools.git
cd youtube-tools
npm install
```

### 3. Ortam Değişkenlerini Ayarlayın

Örnek dosyadan `.dev.vars` dosyasını oluşturun:

```bash
cp .dev.vars.example .dev.vars
```

`.dev.vars` dosyasını açıp YouTube Data API v3 anahtarınızı ekleyin:

```env
YOUTUBE_API_KEY=buraya_youtube_data_api_anahtarinizi_yazin
```

> **Güvenlik uyarısı:** `.dev.vars` veya `.env` dosyalarını asla Git'e göndermeyin ve API anahtarınızın başına kesinlikle `VITE_` öneki koymayın. Yerel geliştirme sırasında [`vite.config.js`](./vite.config.js) `YOUTUBE_API_KEY` değerini `.dev.vars` üzerinden yalnızca Node sunucu tarafında okur; tarayıcı paketine gömmez.

### 4. Geliştirme Sunucusunu Başlatın

```bash
npm run dev
```

Terminalde görünen adresi (genellikle `http://localhost:5173`) tarayıcıda açın. Hem arayüz hem de `/api/youtube` uç noktaları doğrudan çalışacaktır.

### 5. Cloudflare Pages Ortamını Yerelde Test Etme (İsteğe Bağlı)

Canlı Cloudflare Pages Functions ortamını yerelde Wrangler ile birebir test etmek için:

```bash
npm run pages:dev
```

Bu komut `dist/` derlemesini alır ve `.dev.vars` dosyasını kullanarak `wrangler pages dev` sunucusunu ayağa kaldırır.

---

## Kullanılabilir Komutlar

| Komut | Açıklama |
| --- | --- |
| `npm run dev` | Yerel `/api/youtube` ara katmanıyla Vite geliştirme sunucusunu başlatır |
| `npm run build` | Üretim derlemesini `dist/` klasörüne oluşturur |
| `npm run preview` | Derlenmiş `dist/` çıktısını yerelde önizler |
| `npm run lint` | Kod tabanında ESLint denetimi yapar |
| `npm run pages:dev` | Derleme alıp Wrangler ile Cloudflare Pages Functions'ı yerelde çalıştırır |
| `npm run pages:deploy` | Derleme alıp doğrudan Cloudflare Pages üzerine dağıtım yapar |

---

## Cloudflare Pages ile Yayınlama

Projeyi GitHub üzerinden Cloudflare Dashboard'a bağlayarak veya doğrudan `npm run pages:deploy` komutuyla yayınlayabilirsiniz:

1. Repoyu **Cloudflare Pages** projenize bağlayın.
2. Derleme (Build) ayarlarını girin:
   - **Build command**: `npm run build`
   - **Build output directory**: `dist`
   - **Root directory**: `/`
3. **Cloudflare Pages → Settings → Environment Variables** altından ortam değişkenlerini ekleyin:
   - `YOUTUBE_API_KEY` *(Secret)*: YouTube Data API v3 anahtarınız
   - `YOUTUBE_API_REFERER` *(İsteğe bağlı)*: Google API anahtarınızda referrer kısıtlaması varsa kullanılacak özel `Referer` değeri
4. Dağıtımı başlatın (değişken ekledikten sonra Functions'ın görmesi için yeniden deploy alın).

Detaylı adımlar için [DEPLOYMENT.md](./DEPLOYMENT.md) dosyasına bakabilirsiniz.

---

## API Referansı

### `GET /api/youtube`

| Parametre | Zorunluluk | Açıklama |
| --- | --- | --- |
| `action` | Zorunlu | `playlist-duration`, `playlist-export` veya `thumbnail` |
| `playlistId` | Playlist işlemleri için | Geçerli YouTube playlist kimliği (`13–64` karakter) |
| `videoId` | `thumbnail` için | Geçerli 11 karakterlik YouTube video kimliği |

`GET` dışındaki HTTP istekleri `405 Method Not Allowed` döndürür.

---

## Güvenlik Tasarımı

- **Sunucu Taraflı API Anahtarı**: `YOUTUBE_API_KEY` yalnızca sunucu tarafında (Cloudflare Pages Functions veya Vite geliştirme ara katmanı) okunur, istemci JS paketine dahil edilmez.
- **Katı Content Security Policy (CSP)**: `script-src 'self'`, `object-src 'none'`, `frame-ancestors 'none'`, `connect-src 'self'` ve yalnızca HTTPS YouTube küçük resim kaynakları (`https://*.ytimg.com`, `https://img.youtube.com`).
- **HTTP Güvenlik Başlıkları**: `X-Content-Type-Options: nosniff`, `X-Frame-Options: DENY`, `Referrer-Policy: strict-origin-when-cross-origin`, `Cross-Origin-Opener-Policy: same-origin`, `Cross-Origin-Resource-Policy: same-origin`, `Permissions-Policy` ve `Strict-Transport-Security`.
- **Girdi ve Dışa Aktarım Güvenliği**: Katı regex ve YouTube alan adı doğrulaması, CSV formül enjeksiyonu temizleme, `10sn` üst kaynak zaman aşımı ve sayfalama limiti (`MAX_PLAYLIST_PAGES = 20`).
- **Hız Sınırı ve Önbellekleme**: IP başına dakikada `30` istek sınırı (`CF-Connecting-IP`) ve `600sn` (10 dakika) Cloudflare edge önbelleği.

Güvenlik bildirimleri ve test kontrol listesi için [SECURITY.md](./SECURITY.md) ve [TESTING.md](./TESTING.md) dosyalarını inceleyebilirsiniz.

---

## Marka ve Logo Özelleştirme

Header ve footer alanlarında kullanılan kelime işaretini değiştirmek için kök dizindeki [`logo.png`](./logo.png) dosyasını, tarayıcı sekmesi simgesi için [`public/favicon.svg`](./public/favicon.svg) dosyasını güncelleyebilirsiniz.

---

## Bağlantılar ve Geliştirici

- **Canlı Uygulama**: [yt.meliksah.org](https://yt.meliksah.org/tr)
- **Detaylı Bilgi ve Projeler**: [meliksah.org](https://meliksah.org)
- **GitHub Deposu**: [github.com/metinmeliksah/youtube-tools](https://github.com/metinmeliksah/youtube-tools)
- **Geliştirici**: Metin Melikşah Dermencioğlu ([metinmeliksah.com](https://metinmeliksah.com))
- **İletişim**: [contact@metinmeliksah.com](mailto:contact@metinmeliksah.com)
- **GitHub / LinkedIn**: [@metinmeliksah](https://github.com/metinmeliksah) · [LinkedIn](https://linkedin.com/in/metinmeliksah)

---

## Lisans ve Teşekkür

[MIT Lisansı](./LICENSE) ile lisanslanmıştır — Copyright (c) 2026 Metin Melikşah Dermencioğlu.

Bu projeyi kendi sitenizde kullanır veya yayınlarsanız, footer bölümünde [meliksah.org](https://meliksah.org) bağlantısı ve kısa bir teşekkür bırakmanız yeterlidir.
