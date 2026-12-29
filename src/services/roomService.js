import {
  ref,
  get,
  set,
  update,
  remove,
  onValue,
  runTransaction,
} from 'firebase/database';
import { database, isFirebaseConfigured } from '../firebase';
import { generateRoomCode, normalizeRoomCode, pickAvatarColor } from '../utils/identity';
import { createDefaultQuestions } from '../data/defaultQuestions';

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
// Yerel Çoklu-Sekme Senkronizasyon Motoru (Firebase config boşken otomatik aktif)
// ============================================================================
const LOCAL_ROOMS_KEY = 'elit_akademi_local_rooms_v1';
const CHANNEL_NAME = 'elit_akademi_quiz_sync_v1';
const localSubscribers = new Map();
let broadcastChannel = null;

function ensureLocalChannel() {
  if (typeof window === 'undefined') return;
  if (!broadcastChannel && typeof BroadcastChannel !== 'undefined') {
    broadcastChannel = new BroadcastChannel(CHANNEL_NAME);
    broadcastChannel.onmessage = (event) => {
      const code = event?.data?.roomCode;
      if (code) notifyLocalSubscribers(code);
    };
  }
}

if (typeof window !== 'undefined' && !isFirebaseConfigured) {
  ensureLocalChannel();
  window.addEventListener('storage', (event) => {
    if (event.key === LOCAL_ROOMS_KEY) {
      localSubscribers.forEach((_, code) => notifyLocalSubscribers(code));
    }
  });
}

function readLocalRooms() {
  try {
    const raw = localStorage.getItem(LOCAL_ROOMS_KEY);
    return raw ? JSON.parse(raw) : {};
  } catch {
    return {};
  }
}

function writeLocalRooms(rooms, changedCode) {
  try {
    localStorage.setItem(LOCAL_ROOMS_KEY, JSON.stringify(rooms));
  } catch {
    // storage quota ignored
  }
  if (changedCode) {
    notifyLocalSubscribers(changedCode);
    ensureLocalChannel();
    if (broadcastChannel) {
      broadcastChannel.postMessage({ roomCode: changedCode, ts: Date.now() });
    }
  }
}

function notifyLocalSubscribers(roomCode) {
  const code = normalizeRoomCode(roomCode);
  const listeners = localSubscribers.get(code);
  if (!listeners || listeners.size === 0) return;
  const rooms = readLocalRooms();
  const data = rooms[code] ? structuredClone(rooms[code]) : null;
  listeners.forEach((cb) => {
    try {
      cb(data);
    } catch {
      // ignore subscriber error
    }
  });
}

function mutateLocalRoom(roomCode, updater) {
  const code = normalizeRoomCode(roomCode);
  const rooms = readLocalRooms();
  const current = rooms[code] ? structuredClone(rooms[code]) : null;
  const next = updater(current);
  if (next === undefined) return current;
  if (next === null) {
    delete rooms[code];
  } else {
    rooms[code] = next;
  }
  writeLocalRooms(rooms, code);
  return next;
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
// Oda İşlemleri (rooms/{roomCode})
// ============================================================================
export async function getRoomOnce(roomCode) {
  const code = normalizeRoomCode(roomCode);
  if (!code) return null;

  if (isFirebaseConfigured && database) {
    const snap = await get(ref(database, `rooms/${code}`));
    return snap.exists() ? normalizeRoomData(snap.val()) : null;
  }

  const rooms = readLocalRooms();
  return rooms[code] ? normalizeRoomData(structuredClone(rooms[code])) : null;
}

export function subscribeRoom(roomCode, callback, onError) {
  const code = normalizeRoomCode(roomCode);
  if (!code) {
    callback(null);
    return () => {};
  }

  if (isFirebaseConfigured && database) {
    const roomRef = ref(database, `rooms/${code}`);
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

  if (!localSubscribers.has(code)) {
    localSubscribers.set(code, new Set());
  }
  localSubscribers.get(code).add(callback);

  // İlk değeri hemen ilet
  const rooms = readLocalRooms();
  callback(rooms[code] ? normalizeRoomData(structuredClone(rooms[code])) : null);

  return () => {
    const setForCode = localSubscribers.get(code);
    if (setForCode) {
      setForCode.delete(callback);
      if (setForCode.size === 0) {
        localSubscribers.delete(code);
      }
    }
  };
}

export async function createRoom({ hostId, hostName = 'Oda Kurucusu' }) {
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

  if (isFirebaseConfigured && database) {
    await set(ref(database, `rooms/${code}`), roomData);
  } else {
    mutateLocalRoom(code, () => roomData);
  }

  return code;
}

export async function joinRoom({ roomCode, playerId, playerName }) {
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

  if (isFirebaseConfigured && database) {
    await set(ref(database, `rooms/${code}/players/${playerId}`), playerPayload);
  } else {
    mutateLocalRoom(code, (current) => {
      if (!current) return current;
      current.players = current.players || {};
      current.players[playerId] = playerPayload;
      return current;
    });
  }

  return code;
}

export async function kickPlayer(roomCode, targetPlayerId) {
  const code = normalizeRoomCode(roomCode);
  if (isFirebaseConfigured && database) {
    await update(ref(database, `rooms/${code}`), {
      [`players/${targetPlayerId}`]: null,
      [`kickedPlayers/${targetPlayerId}`]: true,
    });
  } else {
    mutateLocalRoom(code, (current) => {
      if (!current) return current;
      if (current.players) delete current.players[targetPlayerId];
      current.kickedPlayers = current.kickedPlayers || {};
      current.kickedPlayers[targetPlayerId] = true;
      return current;
    });
  }
}

export async function updateRoomQuestions(roomCode, questions) {
  const code = normalizeRoomCode(roomCode);
  if (!Array.isArray(questions) || questions.length === 0) return;

  if (isFirebaseConfigured && database) {
    await set(ref(database, `rooms/${code}/questions`), questions);
  } else {
    mutateLocalRoom(code, (current) => {
      if (!current) return current;
      current.questions = questions;
      return current;
    });
  }
}

export async function updateDefaultDuration(roomCode, seconds) {
  const code = normalizeRoomCode(roomCode);
  const safeSeconds = Math.max(5, Math.min(60, Number(seconds) || 15));

  if (isFirebaseConfigured && database) {
    await update(ref(database, `rooms/${code}`), {
      questionDuration: safeSeconds,
    });
  } else {
    mutateLocalRoom(code, (current) => {
      if (!current) return current;
      current.questionDuration = safeSeconds;
      return current;
    });
  }
}

export async function startGame(roomCode) {
  const code = normalizeRoomCode(roomCode);
  const room = await getRoomOnce(code);
  if (!room || !room.questions || room.questions.length === 0) {
    throw new Error('Yarışmayı başlatmak için en az 1 soru olmalıdır.');
  }

  const firstQuestion = room.questions[0];
  const duration = Number(firstQuestion?.duration) || room.questionDuration || 15;
  const now = getSyncedNow();

  const patch = {
    status: 'question',
    currentQuestionIndex: 0,
    questionStartedAt: now,
    questionEndedAt: null,
    questionReveal: false,
    activeQuestionDuration: duration,
    answers: null,
  };

  if (isFirebaseConfigured && database) {
    await update(ref(database, `rooms/${code}`), patch);
  } else {
    mutateLocalRoom(code, (current) => {
      if (!current) return current;
      return {
        ...current,
        ...patch,
        answers: {},
      };
    });
  }
}

export async function submitAnswer({
  roomCode,
  questionIndex,
  playerId,
  optionIndex,
}) {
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

  if (isFirebaseConfigured && database) {
    const answerRef = ref(database, `rooms/${code}/answers/${questionIndex}/${playerId}`);
    const txResult = await runTransaction(answerRef, (current) => {
      if (current !== null) return undefined; // Zaten cevaplanmış
      return answerPayload;
    });

    if (!txResult.committed) {
      return null;
    }

    const playerRef = ref(database, `rooms/${code}/players/${playerId}`);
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

  let accepted = false;
  mutateLocalRoom(code, (current) => {
    if (!current || current.status !== 'question' || current.questionReveal) return undefined;
    current.answers = current.answers || {};
    current.answers[questionIndex] = current.answers[questionIndex] || {};
    if (current.answers[questionIndex][playerId]) return undefined;

    current.answers[questionIndex][playerId] = answerPayload;
    const player = current.players?.[playerId];
    if (player && player.lastQuestionIndex !== questionIndex) {
      player.score = (Number(player.score) || 0) + pointsEarned;
      player.correctCount = (Number(player.correctCount) || 0) + (isCorrect ? 1 : 0);
      player.streak = isCorrect ? (Number(player.streak) || 0) + 1 : 0;
      player.lastDelta = pointsEarned;
      player.lastBasePoints = basePoints;
      player.lastSpeedBonus = speedBonus;
      player.lastCorrect = isCorrect;
      player.lastQuestionIndex = questionIndex;
    }
    accepted = true;
    return current;
  });

  return accepted ? answerPayload : null;
}

export async function revealQuestion(roomCode) {
  const code = normalizeRoomCode(roomCode);
  const now = getSyncedNow();

  if (isFirebaseConfigured && database) {
    await update(ref(database, `rooms/${code}`), {
      questionReveal: true,
      questionEndedAt: now,
    });
  } else {
    mutateLocalRoom(code, (current) => {
      if (!current || current.status !== 'question') return undefined;
      if (current.questionReveal) return undefined;
      current.questionReveal = true;
      current.questionEndedAt = now;
      return current;
    });
  }
}

export async function showLeaderboard(roomCode) {
  const code = normalizeRoomCode(roomCode);
  const now = getSyncedNow();

  if (isFirebaseConfigured && database) {
    await update(ref(database, `rooms/${code}`), {
      status: 'leaderboard',
      questionReveal: true,
      questionEndedAt: now,
    });
  } else {
    mutateLocalRoom(code, (current) => {
      if (!current) return undefined;
      current.status = 'leaderboard';
      current.questionReveal = true;
      current.questionEndedAt = current.questionEndedAt || now;
      return current;
    });
  }
}

export async function nextQuestion(roomCode) {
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

  const patch = {
    status: 'question',
    currentQuestionIndex: nextIdx,
    questionStartedAt: now,
    questionEndedAt: null,
    questionReveal: false,
    activeQuestionDuration: duration,
  };

  if (isFirebaseConfigured && database) {
    await update(ref(database, `rooms/${code}`), patch);
  } else {
    mutateLocalRoom(code, (current) => {
      if (!current) return undefined;
      return {
        ...current,
        ...patch,
      };
    });
  }
}

export async function finishGame(roomCode) {
  const code = normalizeRoomCode(roomCode);
  const now = getSyncedNow();

  if (isFirebaseConfigured && database) {
    await update(ref(database, `rooms/${code}`), {
      status: 'finished',
      questionReveal: true,
      questionEndedAt: now,
    });
  } else {
    mutateLocalRoom(code, (current) => {
      if (!current) return undefined;
      current.status = 'finished';
      current.questionReveal = true;
      current.questionEndedAt = now;
      return current;
    });
  }
}

export async function resetToLobby(roomCode) {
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

  const patch = {
    status: 'lobby',
    currentQuestionIndex: 0,
    questionStartedAt: null,
    questionEndedAt: null,
    questionReveal: false,
    answers: null,
    players: resetPlayers,
  };

  if (isFirebaseConfigured && database) {
    await update(ref(database, `rooms/${code}`), patch);
  } else {
    mutateLocalRoom(code, (current) => {
      if (!current) return undefined;
      return {
        ...current,
        ...patch,
        answers: {},
      };
    });
  }
}

export async function deleteRoom(roomCode) {
  const code = normalizeRoomCode(roomCode);
  if (isFirebaseConfigured && database) {
    await remove(ref(database, `rooms/${code}`));
  } else {
    mutateLocalRoom(code, () => null);
  }
}

// ============================================================================
// Yerel Test Modu Yardımcıları (Sadece isFirebaseConfigured === false iken)
// ============================================================================
const DEMO_NAMES = ['Zeynep K.', 'Kerem A.', 'Defne Y.', 'Emirhan T.', 'Ece S.', 'Mert Ç.'];

export async function addDemoPlayers(roomCode) {
  if (isFirebaseConfigured) return;
  const code = normalizeRoomCode(roomCode);
  const room = await getRoomOnce(code);
  if (!room) return;

  const existingNames = new Set(Object.values(room.players || {}).map((p) => p.name));
  const toAdd = DEMO_NAMES.filter((n) => !existingNames.has(n)).slice(0, 3);

  for (const name of toAdd) {
    const botId = `bot_${Math.random().toString(36).slice(2, 10)}`;
    await joinRoom({ roomCode: code, playerId: botId, playerName: name });
  }
}

export function scheduleDemoBotAnswers(roomCode, questionIndex, room) {
  if (isFirebaseConfigured || !room) return () => {};
  const bots = Object.values(room.players || {}).filter((p) => p.id.startsWith('bot_'));
  if (bots.length === 0) return () => {};

  const question = room.questions?.[questionIndex];
  if (!question) return () => {};

  const timers = bots.map((bot) => {
    const delayMs = 1800 + Math.floor(Math.random() * 5200);
    return window.setTimeout(() => {
      const pickCorrect = Math.random() < 0.68;
      let optionIndex = Number(question.correctIndex);
      if (!pickCorrect) {
        const wrongs = [0, 1, 2, 3].filter((i) => i !== optionIndex);
        optionIndex = wrongs[Math.floor(Math.random() * wrongs.length)];
      }
      submitAnswer({
        roomCode,
        questionIndex,
        playerId: bot.id,
        optionIndex,
      }).catch(() => {});
    }, delayMs);
  });

  return () => {
    timers.forEach((id) => window.clearTimeout(id));
  };
}
