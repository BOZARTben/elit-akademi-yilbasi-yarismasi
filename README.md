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

## Kurulum ve Çalıştırma

```bash
npm install
npm run dev
```

Üretim derlemesi ve sunucu:

```bash
npm run build
npm start
```

## Firebase Realtime Database Yapılandırması

Çoklu cihaz (telefon/bilgisayar) senkronizasyonu için [src/firebase.js](src/firebase.js) dosyasındaki `firebaseConfig` alanlarını kendi Firebase projenizin bilgileriyle doldurun (veya `.env` üzerinden `VITE_FIREBASE_*` değişkenlerini tanımlayın).

Örnek Realtime Database güvenlik kuralları [database.rules.json](database.rules.json) dosyasında yer alır.

> **Not:** `src/firebase.js` yapılandırılmadan önce de uygulamayı hemen test edebilirsiniz; aynı tarayıcıdaki sekmeler arasında çalışan yerel test modu otomatik olarak aktif olur.
