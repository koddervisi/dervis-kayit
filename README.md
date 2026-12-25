# Derviş Kayıt — Ücretsiz, Sunucusuz Stüdyo Ekran & Kamera Kaydedici

![Derviş Kayıt Stüdyo Önizleme](assets/cover.png)

[![Live Demo](https://img.shields.io/badge/Live%20Demo-GitHub%20Pages-10b981?style=for-the-badge)](https://koddervisi.github.io/dervis-kayit/)
[![License: MIT](https://img.shields.io/badge/License-MIT-3b82f6?style=for-the-badge)](LICENSE)

> **Canlı Kullan (Türkçe):** https://koddervisi.github.io/dervis-kayit/  
> **Live App (English):** https://koddervisi.github.io/dervis-kayit/?lang=en

Loom ($18/ay) ve Screen Studio ($29/ay) gibi abonelikli ekran kaydedicilere karşı geliştirilmiş **%100 tarayıcı içi, sunucusuz, filigransız, üyeliksiz, çift dilli (`TR` / `EN`) ve açık kaynak (0 TL)** stüdyo ekran & kamera kaydedici.

---

## Türkçe — Neden Derviş Kayıt?

- **0 Byte Sunucuya Gider:** Ekran ve kamera akışı yalnızca senin tarayıcındaki Canvas 2D + `MediaRecorder` motorunda işlenir ve doğrudan cihazına `.webm` olarak iner.
- **Stüdyo Kalitesinde Çerçeveleme:** 6 seçkin gradyan arka plan, çerçeve boşluğu (padding), yuvarlatılmış pencere köşeleri ve derin gölge kontrolü.
- **Yuvarlak Kamera Balonu:** `getUserMedia` ile canlı kameranı 4 köşeden birine yerleştir (veya örnek modda anında test et).
- **Tek Tık Canlı Stüdyo Demo Ekranı:** Ekran paylaşım izni vermeden hemen tüm stüdyo kontrollerini ve gerçek 1080p video kaydını tarayıcıda dene.

---

## English — Why Dervis Record?

An open-source, **100% browser-only, zero-upload, watermark-free, bilingual (`TR` / `EN`) studio screen & webcam recorder**.

- **0 Bytes Sent to Any Server:** Screen (`getDisplayMedia`) and webcam (`getUserMedia`) streams are composited locally via Canvas 2D + `MediaRecorder` and downloaded directly to disk.
- **Curated Studio Framing:** 6 studio gradient wallpapers, adjustable frame padding, rounded corner radius, and drop shadow toggle.
- **Circular Webcam Bubble:** Place your live webcam in any corner (with an animated developer avatar fallback in demo mode).
- **Interactive Live Studio Demo Source:** Test 1080p/720p styled recording immediately with one click.

---

## Yerel Kurulum / Local Setup

```bash
git clone https://github.com/koddervisi/dervis-kayit.git
cd dervis-kayit
npm install
npm run dev
```

### Derleme ve Test / Build & Test

```bash
npm test
npm run build
npm run preview
```

## Lisans / License

[MIT](LICENSE) — Yazılımcı Derviş (`@koddervisi`)
