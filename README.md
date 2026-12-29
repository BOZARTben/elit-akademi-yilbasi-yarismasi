# Elit Akademi • Yılbaşı Genel Kültür Yarışması

Kahoot mantığında çalışan, mobil öncelikli (mobile-first), gerçek zamanlı ve çok oyunculu Türkçe genel kültür yarışması web uygulaması.

## Mimari (%100 Firebase Realtime Database + Cloudflare)

- **Tüm uygulama verileri** (`rooms/{roomCode}`: odalar, katılımcılar, sorular, cevaplar, skorlar, geri sayım zamanlayıcısı ve podyum) doğrudan **Firebase Realtime Database** üzerinde tutulur ve tüm cihazlarda anlık senkronize edilir.
- Yerel test modu / bot / oda verisi `localStorage` yedeği bulunmaz. Tarayıcı `localStorage` yalnızca oturum devamlılığı için benzersiz `playerId`, `playerName` ve aktif oda kodunu saklar.
- Ön yüz **Cloudflare Workers (Static Assets)** veya **Cloudflare Pages** üzerinde hızlı küresel CDN ile yayınlanır (`wrangler.jsonc` + `public/_headers`).

## Cloudflare Üzerinde Yayınlama

### Seçenek 1: Cloudflare Workers (Önerilen — GitHub Entegrasyonu)
1. [Cloudflare Dashboard](https://dash.cloudflare.com) → **Workers & Pages** → **Create** → **Continue with GitHub** yolunu izleyin ve bu repoyu seçin.
2. Build ayarlarını doğrulayın:
   - **Build command**: `npm run build`
   - **Deploy command**: `npx wrangler deploy`
3. **Settings → Build → Variables and secrets** bölümüne [.env.example](.env.example) içindeki **7 `VITE_FIREBASE_*` değişkenini** ekleyin *(özellikle `VITE_FIREBASE_API_KEY`, `VITE_FIREBASE_DATABASE_URL`, `VITE_FIREBASE_PROJECT_ID`)*:
   - `VITE_FIREBASE_API_KEY`
   - `VITE_FIREBASE_AUTH_DOMAIN`
   - `VITE_FIREBASE_DATABASE_URL`
   - `VITE_FIREBASE_PROJECT_ID`
   - `VITE_FIREBASE_STORAGE_BUCKET`
   - `VITE_FIREBASE_MESSAGING_SENDER_ID`
   - `VITE_FIREBASE_APP_ID`
4. **Save and Deploy** butonuna tıklayın (değişkenleri sonradan eklerseniz yeniden deploy edin; Vite bu değerleri build anında gömer).

### Seçenek 2: Cloudflare Pages (GitHub Entegrasyonu)
1. **Workers & Pages** → **Create** → **Pages** → **Connect to Git** ile bu repoyu seçin.
2. Build ayarları:
   - **Framework preset**: `Vite`
   - **Build command**: `npm run build`
   - **Build output directory**: `dist`
3. **Environment Variables** bölümüne `VITE_FIREBASE_*` değişkenlerini ekleyip **Save and Deploy** deyin.

### Seçenek 3: CLI ile Yayınlama (Wrangler)
```bash
npm install
npx wrangler login
npm run deploy
```

## Firebase Realtime Database Kuralları

Firebase Console → **Build → Realtime Database → Rules** bölümüne [database.rules.json](database.rules.json) içeriğini yapıştırıp **Publish** butonuna tıklayın.

## Yerel Geliştirme

```bash
cp .env.example .env
# .env içine Firebase değerlerinizi girin
npm install
npm run dev
```
