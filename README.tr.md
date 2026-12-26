# GUNGEON ZERO

Tarayıcıda çalışan retro, kuş bakışı arena nişancı oyunu. 5 bölüm, 4 düşman tipi ve bir boss.
Hiç görsel veya ses dosyası yok: tüm çizimler ve sesler kodla üretiliyor.

[**▶ Oyna**](https://kdemirwarehouse.github.io/gungeon-zero/) · [**Tanıtım videosu**](docs/media/trailer.mp4) · [English](README.md)

![Oynanış](docs/media/preview.gif)

## Özellikler

- Dalga bazlı savaş, daire şeklinde mermi saçan boss
- Kısa süre hasar almayı engelleyen atılma (dash)
- Klavye, fare ve dokunmatik kontrol
- Duraklatma, sessize alma ve tarayıcıda saklanan en yüksek skor

## Kontroller

| Eylem         | Klavye ve fare         | Dokunmatik                             |
| ------------- | ---------------------- | -------------------------------------- |
| Hareket       | `WASD` veya ok tuşları | Sol yarıda sürükle                     |
| Nişan ve ateş | Fare, basılı tut       | Sağ yarıya basılı tut (otomatik nişan) |
| Atılma        | `Shift` veya `Space`   | Sağ yarıya ikinci parmak               |
| Duraklat      | `P` veya `Esc`         |                                        |
| Ses aç/kapat  | `M`                    |                                        |

## Çalıştırma

[Node.js](https://nodejs.org) 22.12 veya üstü gerekir.

```bash
git clone https://github.com/kdemirwarehouse/gungeon-zero.git
cd gungeon-zero
npm install
npm run dev
```

## Tanıtım videosu

Video, yapay zekâ (Claude) yardımıyla yazılan bir betikle üretildi. Görüntüler gerçek oynanış:
bir otopilot oyunu oynuyor, betik kareleri kaydedip müziği sentezliyor.

## Lisans

[MIT](LICENSE)
