import {
  ref,
  get,
  set,
  update,
  remove,
  onValue,
  runTransaction,
} from 'firebase/database';
import {
  database,
  isFirebaseConfigured,
  firebaseInitError,
  firebaseMissingFields,
} from '../firebase';
import { generateRoomCode, normalizeRoomCode, pickAvatarColor } from '../utils/identity';
import { createDefaultQuestions } from '../data/defaultQuestions';

// ============================================================================
// Firebase Bağlantı Kontrolü (Tüm veriler %100 Firebase RTDB üzerinde tutulur)
// ============================================================================
function requireDatabase() {
  if (!isFirebaseConfigured || !database) {
    if (firebaseInitError) {
      throw new Error(`Firebase başlatılamadı: ${firebaseInitError}`);
    }
    const missing =
      firebaseMissingFields.length > 0 ? firebaseMissingFields.join(', ') : 'firebaseConfig';
    throw new Error(
      `Firebase yapılandırması eksik (${missing}). Cloudflare > Settings > Build > Variables bölümüne veya src/firebase.js dosyasına ekleyin.`
    );
  }
  return database;
}

// ============================================================================
// Zaman Senkronizasyonu (.info/serverTimeOffset)
// ============================================================================
let serverTimeOffset = 0;

if (isFirebaseConfigured && database) {
  try {
    const offsetRef = ref(database, '.info/serverTimeOffset');
    onValue(offsetRef, (snap) => {
      const val = snap.val();
      if (typeof val === 'number' && !Number.isNaN(val)) {
        serverTimeOffset = val;
      }
    });
  } catch {
    serverTimeOffset = 0;
  }
}

export function getSyncedNow() {
  return Date.now() + serverTimeOffset;
}

// ============================================================================
// Puan Hesaplama (500 Taban + Kalan Süreye Göre En Fazla +500 Hız Bonusu)
// ============================================================================
export function calculateScore({ isCorrect, remainingMs, durationSeconds }) {
  if (!isCorrect) {
    return { basePoints: 0, speedBonus: 0, pointsEarned: 0 };
  }
  const totalMs = Math.max(1000, Number(durationSeconds || 15) * 1000);
  const clampedRemaining = Math.max(0, Math.min(totalMs, Number(remainingMs || 0)));
  const basePoints = 500;
  const speedBonus = Math.round(500 * (clampedRemaining / totalMs));
  return {
    basePoints,
    speedBonus,
    pointsEarned: basePoints + speedBonus,
  };
}

// ============================================================================
// Yardımcı: Firebase Dizilerini Güvenli Normalize Etme
// ============================================================================
export function normalizeRoomData(raw) {
  if (!raw) return null;
  const questionsRaw = raw.questions || [];
  const questions = Array.isArray(questionsRaw)
    ? questionsRaw.filter(Boolean)
    : Object.values(questionsRaw).filter(Boolean);

  return {
    ...raw,
    questions,
    players: raw.players || {},
    answers: raw.answers || {},
    kickedPlayers: raw.kickedPlayers || {},
    questionDuration: Number(raw.questionDuration) || 15,
    currentQuestionIndex: Number(raw.currentQuestionIndex) || 0,
    questionReveal: Boolean(raw.questionReveal),
  };
}

// ============================================================================
// Oda İşlemleri (rooms/{roomCode}) — %100 Firebase Realtime Database
// ============================================================================
export async function getRoomOnce(roomCode) {
  const code = normalizeRoomCode(roomCode);
  if (!code) return null;
  const db = requireDatabase();

  const snap = await get(ref(db, `rooms/${code}`));
  return snap.exists() ? normalizeRoomData(snap.val()) : null;
}

export function subscribeRoom(roomCode, callback, onError) {
  const code = normalizeRoomCode(roomCode);
  if (!code) {
    callback(null);
    return () => {};
  }

  let db;
  try {
    db = requireDatabase();
  } catch (err) {
    if (onError) onError(err);
    return () => {};
  }

  const roomRef = ref(db, `rooms/${code}`);
  const unsub = onValue(
    roomRef,
    (snap) => {
      callback(snap.exists() ? normalizeRoomData(snap.val()) : null);
    },
    (err) => {
      if (onError) onError(err);
    }
  );
  return () => unsub();
}

export async function createRoom({ hostId, hostName = 'Oda Kurucusu' }) {
  const db = requireDatabase();

  let code = generateRoomCode();
  for (let attempt = 0; attempt < 8; attempt += 1) {
    const existing = await getRoomOnce(code);
    if (!existing) break;
    code = generateRoomCode();
  }

  const now = getSyncedNow();
  const roomData = {
    roomCode: code,
    hostId,
    hostName: hostName.trim() || 'Elit Akademi',
    status: 'lobby', // 'lobby' | 'question' | 'leaderboard' | 'finished'
    createdAt: now,
    currentQuestionIndex: 0,
    questionDuration: 15,
    questionStartedAt: null,
    questionEndedAt: null,
    questionReveal: false,
    questions: createDefaultQuestions(),
    players: {},
    answers: {},
    kickedPlayers: {},
  };

  await set(ref(db, `rooms/${code}`), roomData);
  return code;
}

export async function joinRoom({ roomCode, playerId, playerName }) {
  const db = requireDatabase();
  const code = normalizeRoomCode(roomCode);
  const cleanName = String(playerName || '').trim().slice(0, 28);
  if (!code || code.length < 4) {
    throw new Error('Lütfen geçerli bir 6 haneli oda kodu girin.');
  }
  if (!cleanName) {
    throw new Error('Lütfen adınızı veya takma adınızı girin.');
  }

  const room = await getRoomOnce(code);
  if (!room) {
    throw new Error('Bu kodla eşleşen aktif bir yarışma odası bulunamadı.');
  }
  if (room.kickedPlayers && room.kickedPlayers[playerId]) {
    throw new Error('Oda kurucusu tarafından bu yarışmadan çıkarıldınız.');
  }
  if (room.status === 'finished' && !room.players?.[playerId]) {
    throw new Error('Bu yarışma sona ermiş durumda.');
  }

  const existingPlayer = room.players?.[playerId];
  const playerPayload = existingPlayer
    ? {
        ...existingPlayer,
        name: cleanName,
      }
    : {
        id: playerId,
        name: cleanName,
        avatarColor: pickAvatarColor(playerId + cleanName),
        score: 0,
        correctCount: 0,
        streak: 0,
        joinedAt: getSyncedNow(),
        lastDelta: 0,
        lastBasePoints: 0,
        lastSpeedBonus: 0,
        lastCorrect: null,
        lastQuestionIndex: -1,
      };

  await set(ref(db, `rooms/${code}/players/${playerId}`), playerPayload);
  return code;
}

export async function kickPlayer(roomCode, targetPlayerId) {
  const db = requireDatabase();
  const code = normalizeRoomCode(roomCode);
  await update(ref(db, `rooms/${code}`), {
    [`players/${targetPlayerId}`]: null,
    [`kickedPlayers/${targetPlayerId}`]: true,
  });
}

export async function updateRoomQuestions(roomCode, questions) {
  const db = requireDatabase();
  const code = normalizeRoomCode(roomCode);
  if (!Array.isArray(questions) || questions.length === 0) return;

  await set(ref(db, `rooms/${code}/questions`), questions);
}

export async function updateDefaultDuration(roomCode, seconds) {
  const db = requireDatabase();
  const code = normalizeRoomCode(roomCode);
  const safeSeconds = Math.max(5, Math.min(60, Number(seconds) || 15));

  await update(ref(db, `rooms/${code}`), {
    questionDuration: safeSeconds,
  });
}

export async function startGame(roomCode) {
  const db = requireDatabase();
  const code = normalizeRoomCode(roomCode);
  const room = await getRoomOnce(code);
  if (!room || !room.questions || room.questions.length === 0) {
    throw new Error('Yarışmayı başlatmak için en az 1 soru olmalıdır.');
  }

  const firstQuestion = room.questions[0];
  const duration = Number(firstQuestion?.duration) || room.questionDuration || 15;
  const now = getSyncedNow();

  await update(ref(db, `rooms/${code}`), {
    status: 'question',
    currentQuestionIndex: 0,
    questionStartedAt: now,
    questionEndedAt: null,
    questionReveal: false,
    activeQuestionDuration: duration,
    answers: null,
  });
}

export async function submitAnswer({
  roomCode,
  questionIndex,
  playerId,
  optionIndex,
}) {
  const db = requireDatabase();
  const code = normalizeRoomCode(roomCode);
  const room = await getRoomOnce(code);
  if (!room) return null;
  if (room.status !== 'question' || room.questionReveal) return null;
  if (room.currentQuestionIndex !== questionIndex) return null;
  if (!room.players?.[playerId]) return null;

  const question = room.questions[questionIndex];
  if (!question) return null;

  const duration = Number(room.activeQuestionDuration || question.duration || room.questionDuration || 15);
  const now = getSyncedNow();
  const elapsedMs = Math.max(0, now - Number(room.questionStartedAt || now));
  const remainingMs = Math.max(0, duration * 1000 - elapsedMs);

  // Süre dolduysa yeni cevap kabul etme
  if (remainingMs <= 0) return null;

  const isCorrect = Number(optionIndex) === Number(question.correctIndex);
  const { basePoints, speedBonus, pointsEarned } = calculateScore({
    isCorrect,
    remainingMs,
    durationSeconds: duration,
  });

  const answerPayload = {
    optionIndex: Number(optionIndex),
    answeredAt: now,
    remainingMs,
    isCorrect,
    basePoints,
    speedBonus,
    pointsEarned,
  };

  const answerRef = ref(db, `rooms/${code}/answers/${questionIndex}/${playerId}`);
  const txResult = await runTransaction(answerRef, (current) => {
    if (current !== null) return undefined; // Zaten cevaplanmış
    return answerPayload;
  });

  if (!txResult.committed) {
    return null;
  }

  const playerRef = ref(db, `rooms/${code}/players/${playerId}`);
  await runTransaction(playerRef, (player) => {
    if (!player) return player;
    if (player.lastQuestionIndex === questionIndex) return player;
    return {
      ...player,
      score: (Number(player.score) || 0) + pointsEarned,
      correctCount: (Number(player.correctCount) || 0) + (isCorrect ? 1 : 0),
      streak: isCorrect ? (Number(player.streak) || 0) + 1 : 0,
      lastDelta: pointsEarned,
      lastBasePoints: basePoints,
      lastSpeedBonus: speedBonus,
      lastCorrect: isCorrect,
      lastQuestionIndex: questionIndex,
    };
  });

  return answerPayload;
}

export async function revealQuestion(roomCode) {
  const db = requireDatabase();
  const code = normalizeRoomCode(roomCode);
  const now = getSyncedNow();

  await update(ref(db, `rooms/${code}`), {
    questionReveal: true,
    questionEndedAt: now,
  });
}

export async function showLeaderboard(roomCode) {
  const db = requireDatabase();
  const code = normalizeRoomCode(roomCode);
  const now = getSyncedNow();

  await update(ref(db, `rooms/${code}`), {
    status: 'leaderboard',
    questionReveal: true,
    questionEndedAt: now,
  });
}

export async function nextQuestion(roomCode) {
  const db = requireDatabase();
  const code = normalizeRoomCode(roomCode);
  const room = await getRoomOnce(code);
  if (!room) return;

  const nextIdx = (Number(room.currentQuestionIndex) || 0) + 1;
  if (nextIdx >= room.questions.length) {
    await finishGame(code);
    return;
  }

  const nextQ = room.questions[nextIdx];
  const duration = Number(nextQ?.duration) || room.questionDuration || 15;
  const now = getSyncedNow();

  await update(ref(db, `rooms/${code}`), {
    status: 'question',
    currentQuestionIndex: nextIdx,
    questionStartedAt: now,
    questionEndedAt: null,
    questionReveal: false,
    activeQuestionDuration: duration,
  });
}

export async function finishGame(roomCode) {
  const db = requireDatabase();
  const code = normalizeRoomCode(roomCode);
  const now = getSyncedNow();

  await update(ref(db, `rooms/${code}`), {
    status: 'finished',
    questionReveal: true,
    questionEndedAt: now,
  });
}

export async function resetToLobby(roomCode) {
  const db = requireDatabase();
  const code = normalizeRoomCode(roomCode);
  const room = await getRoomOnce(code);
  if (!room) return;

  const resetPlayers = {};
  Object.entries(room.players || {}).forEach(([pid, p]) => {
    resetPlayers[pid] = {
      ...p,
      score: 0,
      correctCount: 0,
      streak: 0,
      lastDelta: 0,
      lastBasePoints: 0,
      lastSpeedBonus: 0,
      lastCorrect: null,
      lastQuestionIndex: -1,
    };
  });

  await update(ref(db, `rooms/${code}`), {
    status: 'lobby',
    currentQuestionIndex: 0,
    questionStartedAt: null,
    questionEndedAt: null,
    questionReveal: false,
    answers: null,
    players: resetPlayers,
  });
}

export async function deleteRoom(roomCode) {
  const db = requireDatabase();
  const code = normalizeRoomCode(roomCode);
  await remove(ref(db, `rooms/${code}`));
}
