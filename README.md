# Elit Akademi • Yılbaşı Genel Kültür Yarışması

Kahoot mantığında çalışan, mobil öncelikli (mobile-first), gerçek zamanlı ve çok oyunculu Türkçe genel kültür yarışması web uygulaması.

## Özellikler

- **Gerçek Zamanlı Senkronizasyon**: Google Firebase Realtime Database (`rooms/{roomCode}`) ile oda durumu (`lobby` → `question` → `leaderboard` → `finished`), katılımcılar, geri sayım ve puanlar anlık eşitlenir.
- **Kayıt / Giriş Yok**: Tarayıcı `localStorage` üzerinde benzersiz `playerId` ve oturum bilgisi saklanır; sayfa yenilense bile oda kurucusu veya öğrenciler odadan düşmez.
- **Tek Tıkla WhatsApp Davet Linki**: 6 haneli oda kodu ve `?room=ODA_KODU` davet linkiyle tıklayan öğrenciler doğrudan **Adını Gir ve Katıl** ekranına geçer.
- **Yılbaşı + Kareli Defter Tasarımı**: Koyu antrasit kareli defter dokusu, hafif kar tanesi animasyonu, Yılbaşı kırmızısı (`#EF4444`), neon zümrüt yeşili (`#22C55E`), altın sarısı (`#F59E0B`) ve buz mavisi (`#0EA5E9`) paletiyle yüksek kontrastlı, dokunmatik mobil arayüz.
- **Hız Bonuslu Puanlama**: Doğru cevaplara `500 taban puan` + kalan süreye göre en fazla `+500 hız bonusu`.
- **20 Hazır Soru + Özel Soru Editörü**: Tarih, coğrafya, bilim & teknoloji, kültür & sanat, spor ve yılbaşı kültürünü kapsayan 20 gömülü soru; ayrıca lobideki **Özel Soru Ekle** sekmesinden dershaneye veya hocalara özel sorular ekleme, düzenleme, sıralama ve silme.
- **Kurucu Kontrolleri & Podyum**: Oyuncu çıkarma (Kick), otomatik cevap açılma, şık dağılım yüzdeleri, İlk 5 / İlk 10 canlı sıralama ve Yılbaşı konfetili (`canvas-confetti`) 1., 2., 3. podyumu.

## Render Üzerinde Yayınlama (Önerilen)

Depoda hazır [render.yaml](render.yaml) (Static Site, ücretsiz ve uyku moduna girmez) dosyası bulunur.

### Seçenek 1: Blueprint ile Tek Tıkta Kurulum (`render.yaml`)
1. [Render Dashboard](https://dashboard.render.com) → **New + → Blueprint** seçin ve `BOZARTben/elit-akademi-yilbasi-yarismasi` reposunu bağlayın.
2. Render otomatik olarak `render.yaml` dosyasını okuyacak ve **7 `VITE_FIREBASE_*` değişkenini** soracaktır.
3. Değerleri girip **Apply** dediğinizde site otomatik derlenir ve `https://elit-akademi-yilbasi-yarismasi.onrender.com` adresinde yayına alınır.

### Seçenek 2: Manuel Static Site
1. **New + → Static Site** → GitHub reposunu seçin.
2. Ayarlar:
   - **Build Command**: `npm install && npm run build`
   - **Publish Directory**: `dist`
3. **Environment** sekmesinden [.env.example](.env.example) içindeki `VITE_FIREBASE_*` değişkenlerini ekleyin.
4. **Redirects / Rewrites** sekmesine `Source: /*` → `Destination: /index.html` (`Action: Rewrite`) kuralını ekleyin.

*(Web Service olarak kurmak isterseniz `server.js` Render'da otomatik olarak `0.0.0.0:$PORT` üzerinde dinler: Build `npm install && npm run build`, Start `npm start`.)*

## Cloudflare Üzerinde Yayınlama

Proje hem **Cloudflare Workers (Static Assets)** hem de **Cloudflare Pages** ile doğrudan çalışacak şekilde yapılandırılmıştır (`wrangler.jsonc` + `public/_headers`).

### Seçenek 1: Cloudflare Workers (Önerilen — GitHub Entegrasyonu)
1. [Cloudflare Dashboard](https://dash.cloudflare.com) → **Workers & Pages** → **Create** → **Continue with GitHub** yolunu izleyin ve bu repoyu seçin.
2. Build ayarlarını şu şekilde doğrulayın:
   - **Build command**: `npm run build`
   - **Deploy command**: `npx wrangler deploy`
3. (İsteğe bağlı) **Settings → Build → Variables and secrets** bölümüne `.env.example` içindeki `VITE_FIREBASE_*` değişkenlerini ekleyin (ya da doğrudan `src/firebase.js` dosyasını düzenleyin).
4. **Save and Deploy** butonuna tıklayın. `wrangler.jsonc` otomatik olarak `./dist` klasörünü SPA yönlendirmesi (`single-page-application`) ile yayınlar.

### Seçenek 2: Cloudflare Pages (GitHub Entegrasyonu)
1. **Workers & Pages** → **Create** → **Pages** → **Connect to Git** ile bu repoyu seçin.
2. Build ayarları:
   - **Framework preset**: `Vite`
   - **Build command**: `npm run build`
   - **Build output directory**: `dist`
3. Ortam değişkenleri (Environment Variables) kısmına `.env.example` içindeki `VITE_FIREBASE_*` değerlerini ekleyip **Save and Deploy** deyin.

### Seçenek 3: CLI ile Tek Komutta Yayınlama (Wrangler)
```bash
npm install
npx wrangler login
npm run deploy
```

## Yerel Geliştirme

```bash
npm install
npm run dev
```

Cloudflare Workers ortamında yerel önizleme için:

```bash
npm run cf:dev
```

## Firebase Realtime Database Yapılandırması

Çoklu cihaz (telefon/bilgisayar) senkronizasyonu için:
- Ya [src/firebase.js](src/firebase.js) dosyasındaki `firebaseConfig` alanlarını kendi Firebase projenizin bilgileriyle doldurun,
- Ya da `.env.example` dosyasındaki `VITE_FIREBASE_*` değişkenlerini Cloudflare ortam değişkenlerine / yerel `.env` dosyanıza ekleyin.

Örnek Realtime Database güvenlik kuralları [database.rules.json](database.rules.json) dosyasında yer alır.

> **Not:** Firebase yapılandırılmadan önce de uygulamayı hemen test edebilirsiniz; aynı tarayıcıdaki sekmeler arasında çalışan yerel test modu otomatik olarak aktif olur.
