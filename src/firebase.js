import { initializeApp } from 'firebase/app';
import { getDatabase } from 'firebase/database';

/**
 * ============================================================================
 * ELİT AKADEMİ • FİREBASE REALTIME DATABASE YAPILANDIRMASI
 * ============================================================================
 * Gerçek zamanlı çoklu cihaz (telefon/bilgisayar) senkronizasyonu için
 * Firebase Console (https://console.firebase.google.com) üzerinden
 * oluşturduğunuz projenin bilgilerini aşağıdaki alanlara yapıştırın:
 *
 * 1) Firebase Console > Build > Realtime Database > "Create Database"
 * 2) Project Settings > Your Apps > Web App (</>) > SDK setup & configuration
 * 3) Özellikle `databaseURL` alanının eksiksiz olduğundan emin olun.
 *
 * NOT: Aşağıdaki yer tutucu değerler doldurulmadan da uygulamayı hemen
 * test edebilirsiniz. Yapılandırma girilene kadar uygulama aynı tarayıcıdaki
 * sekmeler arasında çalışan "Yerel Test Modu"nda otomatik olarak açılır.
 */
export const firebaseConfig = {
  // Firebase Web API anahtarınız (örn: "AIzaSyD-...")
  apiKey: import.meta.env.VITE_FIREBASE_API_KEY || 'BURAYA_API_KEY_YAZIN',

  // Firebase Auth domain adresiniz (örn: "elit-akademi-quiz.firebaseapp.com")
  authDomain: import.meta.env.VITE_FIREBASE_AUTH_DOMAIN || 'BURAYA_AUTH_DOMAIN_YAZIN',

  // Firebase Realtime Database URL'iniz (ZORUNLU - örn: "https://elit-akademi-quiz-default-rtdb.europe-west1.firebasedatabase.app")
  databaseURL: import.meta.env.VITE_FIREBASE_DATABASE_URL || 'BURAYA_DATABASE_URL_YAZIN',

  // Firebase Proje ID'niz (örn: "elit-akademi-quiz")
  projectId: import.meta.env.VITE_FIREBASE_PROJECT_ID || 'BURAYA_PROJECT_ID_YAZIN',

  // Firebase Storage Bucket adresiniz (örn: "elit-akademi-quiz.firebasestorage.app")
  storageBucket: import.meta.env.VITE_FIREBASE_STORAGE_BUCKET || 'BURAYA_STORAGE_BUCKET_YAZIN',

  // Cloud Messaging Sender ID numaranız (örn: "123456789012")
  messagingSenderId: import.meta.env.VITE_FIREBASE_MESSAGING_SENDER_ID || 'BURAYA_MESSAGING_SENDER_ID_YAZIN',

  // Firebase Web Uygulama ID'niz (örn: "1:123456789012:web:abcdef123456")
  appId: import.meta.env.VITE_FIREBASE_APP_ID || 'BURAYA_APP_ID_YAZIN',
};

/**
 * Gerçek Firebase bilgilerinin doldurulup doldurulmadığını kontrol eder.
 */
export const isFirebaseConfigured = Boolean(
  firebaseConfig.apiKey &&
    !firebaseConfig.apiKey.startsWith('BURAYA_') &&
    firebaseConfig.databaseURL &&
    !firebaseConfig.databaseURL.startsWith('BURAYA_') &&
    firebaseConfig.databaseURL.startsWith('https://')
);

let app = null;
let database = null;

if (isFirebaseConfigured) {
  app = initializeApp(firebaseConfig);
  database = getDatabase(app);
}

export { app, database };
