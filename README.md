# CodeClone AI — Otonom Ürün Klonlama & Yerelleştirme Stüdyosu

YZM301 — Yazılım Mühendisliği Gerçekleme ve Test **Ödev 3 (Yeni Deprem Üretmek)** kapsamında geliştirilmiş, **2026 YC RFS / Hacker News** ürün fikirlerini Türkiye pazarına uyarlanmış, KVKK uyumlu, test edilmiş başlangıç mimarilerine dönüştüren etkileşimli web stüdyosu.

- **Canlı Uygulama (GitHub Pages):** `https://grabesss.github.io/codeclone-ai/`
- **GitHub Repo:** `https://github.com/Grabesss/codeclone-ai`
- **Mevcut LinkedIn Sunumu:** [YZM301 Ödev 3 — CodeClone AI](https://lnkd.in/p/dCeZv4MM)
- **Demo Video:** *(yerel kayıt: `demo-video/codeclone-ai-demo.webm`)*

## Ekran Görüntüleri
| 1. Stüdyo & Mimari Çıktısı | 2. Üretilen Kodlar & SQL Şeması |
| :---: | :---: |
| ![Stüdyo](docs/screenshots/01-studio.png) | ![Üretilen Kodlar](docs/screenshots/02-code-audit.png) |

## Öne Çıkan Özellikler
- **6 Hazır 2026 YC RFS / HN Şablonu:** `RandevuAkışı`, `StokNabız`, `FaturaOto`, `DestekKalkanı`, `MikroCRM TR`, `ApiGözcü`.
- **4 Aç/Kapat Yerelleştirme Modülü:** KVKK m.10/12 (+10p), TL / İyzico & E-Arşiv (+8p), Türkçe UX & WCAG AA (+6p), CI/CD Test Kapısı (+8p).
- **Klon (max 85p) vs. Yerelleştirilmiş Yenilik (100+p)** karşılaştırma matrisi ve **JSON Blueprint dışa aktarma**.
- **Güvenli Girdi Doğrulama:** Boş veya `<script>` / XSS içeren istekleri reddeder.

## Kurulum (3 Komut)
```bash
npm install
npm run dev
npm test
```

## AI Ajan Beyanı
- Bu web uygulaması, mevcut Ödev 3 LinkedIn sunumunu (**CodeClone AI**) çalışan bir ürüne taşımak için **Antigravity** ile geliştirildi; tüm şablonlar, kalite kapısı ve XSS koruması Vitest + Playwright testleriyle doğrulandı.
