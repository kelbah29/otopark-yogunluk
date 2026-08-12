# Otopark Yoğunluk Haritası — Proje Planı

## Amaç

İBB'nin İSPARK açık verisini kullanarak İstanbul otoparklarının canlı doluluk durumunu
haritada gösteren, [ispark-map.vercel.app](https://ispark-map.vercel.app/) ile işlevsel
olarak benzer ama görsel kimliği farklı bir web uygulaması.

**Gereksinimler:**
- Otoparkları haritada gösterme ve navigasyon (yol tarifi)
- Canlı doluluk oranı
- Her otopark için kart: isim, adres, yön/navigasyon, yoğunluk, küçük görsel
- Bonus: otopark çevresi trafik yoğunluğu

## Veri kaynağı

İBB İSPARK API'si (auth gerektirmez, ancak CORS header'ı yok — bu yüzden Next.js API
route'ları üzerinden proxy'leniyor):

| Endpoint | Açıklama |
|---|---|
| `GET https://api.ibb.gov.tr/ispark/Park` | Tüm otoparkların listesi (konum, kapasite, boş yer, açık/kapalı) |
| `GET https://api.ibb.gov.tr/ispark/ParkDetay?id={id}` | Tek otoparkın adres/tarife detayı |

Trafik katmanı için [TomTom Traffic Flow Tiles API](https://developer.tomtom.com/traffic-api/documentation/traffic-flow/flow-tiles)
kullanılıyor (Google Maps'in aksine kredi kartı gerektirmiyor, günlük 50k tile ücretsiz).

## Mimari

- **Next.js 16 (App Router) + TypeScript + Tailwind 4**, kendi lokal git repo'sunda.
- `src/lib/ispark.ts`, `src/lib/geo.ts`, `src/lib/density.ts`, `src/lib/directions.ts`:
  saf veri/yardımcı fonksiyonlar.
- `src/app/api/parks`, `src/app/api/parks/[id]`, `src/app/api/traffic/tile/[z]/[x]/[y]`:
  dış servisleri proxy'leyen ince API route'ları (API anahtarları sadece sunucuda kalır).
- `src/components/ParkMap.tsx`: react-leaflet tabanlı harita (OSM tile + isteğe bağlı
  TomTom trafik overlay'i), `next/dynamic(..., { ssr:false })` ile client-only yüklenir.
- `src/components/ParkCard.tsx`, `ParkTypeIcon.tsx`, `DensityLegend.tsx`: UI bileşenleri.
- `src/app/page.tsx`: liste (arama/filtre/geolocation) + harita split view, marker↔kart
  çift yönlü senkron.

## Fazlar (tamamlandı)

1. **İskelet + veri katmanı** — Next.js kurulumu, İSPARK proxy route'ları.
2. **Harita + canlı marker'lar** — Leaflet haritası, doluluk oranına göre 4 kademeli
   renkli marker'lar (Müsait/Dolmakta/Yoğun/Dolu/Veri yok), 40 saniyede bir polling.
3. **Kart UI + liste/harita senkronu** — arama, ilçe filtresi, otopark kartları
   (adres lazy-load, "Yol Tarifi Al" → Google Maps directions).
4. **Navigasyon + cila** — geolocation ile "yakınımdaki otoparklar", mesafeye göre
   sıralama, responsive (mobil/masaüstü) düzen.
5. **Bonus: Trafik katmanı** — seçili bölgedeki TomTom trafik akışını haritada
   aç/kapa yapılabilen bir katman olarak gösterme.

Her faz gerçek tarayıcıda (Playwright ile ekran görüntüsü + konsol hatası kontrolü)
canlı İBB verisiyle test edilip onaylandıktan sonra bir sonrakine geçildi.

## Ortam değişkenleri

```
TOMTOM_API_KEY=   # developer.tomtom.com üzerinden ücretsiz alınır, kredi kartı istemez
```

`.env.local` içinde tutulur, git'e dahil edilmez. Vercel projesinde Production ve
Preview ortamları için ayrıca tanımlıdır.

## Dağıtım

- **Kod:** [github.com/kelbah29/otopark-yogunluk](https://github.com/kelbah29/otopark-yogunluk)
- **Canlı:** [otopark-yogunluk.vercel.app](https://otopark-yogunluk.vercel.app)
- GitHub reposu Vercel projesine bağlı; `main`'e yapılan push'lar otomatik deploy tetikler.

## Sonraki adımlar (yapılmadı)

- Otopark bazlı gerçek fotoğraf/Street View entegrasyonu (şu an parkType'a göre ikon
  kullanılıyor, API'de fotoğraf alanı yok).
- Trafik katmanını sadece seçili otoparkın etrafına odaklayan mini-harita/detay paneli
  (şu an tüm harita için global aç/kapa toggle'ı var).
- Otomatik test paketi (şu an manuel + Playwright ile canlı doğrulama yapıldı).
