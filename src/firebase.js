import { initializeApp } from 'firebase/app';
import { getDatabase } from 'firebase/database';

/**
 * ============================================================================
 * ELİT AKADEMİ • FİREBASE REALTIME DATABASE YAPILANDIRMASI
 * ============================================================================
 * Uygulamadaki TÜM veriler (odalar, katılımcılar, sorular, cevaplar, skorlar,
 * geri sayım zamanlayıcısı ve podyum) doğrudan Firebase Realtime Database
 * (`rooms/{roomCode}`) üzerinde tutulur ve anlık senkronize edilir.
 *
 * Kurulum (iki yoldan birini seçin):
 * A) Cloudflare Dashboard > Workers & Pages > Settings > Build > Variables
 *    bölümüne aşağıdaki `VITE_FIREBASE_*` değişkenlerini ekleyin ve yeniden
 *    deploy edin. (Önerilen)
 * B) Veya Firebase Console > Project Settings > Web App (</>) içindeki
 *    değerleri doğrudan aşağıdaki alanlara yapıştırın.
 */
function cleanEnvValue(value, fallback) {
  if (typeof value !== 'string') return fallback;
  const trimmed = value.trim().replace(/^["']|["']$/g, '').trim();
  return trimmed || fallback;
}

function cleanDatabaseUrl(value, fallback) {
  const cleaned = cleanEnvValue(value, fallback);
  return typeof cleaned === 'string' ? cleaned.replace(/\/+$/, '') : fallback;
}

export const firebaseConfig = {
  // Firebase Web API anahtarınız (örn: "AIzaSyD-...")
  apiKey: cleanEnvValue(import.meta.env.VITE_FIREBASE_API_KEY, 'BURAYA_API_KEY_YAZIN'),

  // Firebase Auth domain adresiniz (örn: "elit-akademi-quiz.firebaseapp.com")
  authDomain: cleanEnvValue(import.meta.env.VITE_FIREBASE_AUTH_DOMAIN, 'BURAYA_AUTH_DOMAIN_YAZIN'),

  // Firebase Realtime Database URL'iniz (ZORUNLU - örn: "https://elit-akademi-quiz-default-rtdb.europe-west1.firebasedatabase.app")
  databaseURL: cleanDatabaseUrl(import.meta.env.VITE_FIREBASE_DATABASE_URL, 'BURAYA_DATABASE_URL_YAZIN'),

  // Firebase Proje ID'niz (örn: "elit-akademi-quiz")
  projectId: cleanEnvValue(import.meta.env.VITE_FIREBASE_PROJECT_ID, 'BURAYA_PROJECT_ID_YAZIN'),

  // Firebase Storage Bucket adresiniz (örn: "elit-akademi-quiz.firebasestorage.app")
  storageBucket: cleanEnvValue(import.meta.env.VITE_FIREBASE_STORAGE_BUCKET, 'BURAYA_STORAGE_BUCKET_YAZIN'),

  // Cloud Messaging Sender ID numaranız (örn: "123456789012")
  messagingSenderId: cleanEnvValue(
    import.meta.env.VITE_FIREBASE_MESSAGING_SENDER_ID,
    'BURAYA_MESSAGING_SENDER_ID_YAZIN'
  ),

  // Firebase Web Uygulama ID'niz (örn: "1:123456789012:web:abcdef123456")
  appId: cleanEnvValue(import.meta.env.VITE_FIREBASE_APP_ID, 'BURAYA_APP_ID_YAZIN'),
};

export const firebaseMissingFields = [];

if (!firebaseConfig.apiKey || firebaseConfig.apiKey.startsWith('BURAYA_')) {
  firebaseMissingFields.push('VITE_FIREBASE_API_KEY');
}
if (
  !firebaseConfig.databaseURL ||
  firebaseConfig.databaseURL.startsWith('BURAYA_') ||
  !firebaseConfig.databaseURL.startsWith('https://')
) {
  firebaseMissingFields.push('VITE_FIREBASE_DATABASE_URL');
}
if (!firebaseConfig.projectId || firebaseConfig.projectId.startsWith('BURAYA_')) {
  firebaseMissingFields.push('VITE_FIREBASE_PROJECT_ID');
}

let app = null;
let database = null;
let firebaseInitError = null;

if (firebaseMissingFields.length === 0) {
  try {
    app = initializeApp(firebaseConfig);
    database = getDatabase(app, firebaseConfig.databaseURL);
  } catch (err) {
    firebaseInitError = err?.message || 'Firebase başlatılamadı.';
    console.error('[Elit Akademi] Firebase başlatma hatası:', err);
  }
}

export const isFirebaseConfigured = Boolean(app && database);
export { app, database, firebaseInitError };
