const PLAYER_ID_KEY = 'elit_akademi_player_id';
const PLAYER_NAME_KEY = 'elit_akademi_player_name';
const SESSION_KEY = 'elit_akademi_active_session';

// Karışabilecek karakterler (0, O, 1, I, L) hariç 6 haneli oda kodu alfabesi
const ROOM_ALPHABET = 'ABCDEFGHJKMNPQRSTUVWXYZ23456789';

// Mor tonları kesinlikle kullanılmaz — Yılbaşı + yüksek kontrast paleti
export const AVATAR_COLORS = [
  '#EF4444', // Yılbaşı Kırmızısı
  '#22C55E', // Neon Zümrüt Yeşili
  '#F59E0B', // Altın Sarısı
  '#0EA5E9', // Buz Mavisi
  '#10B981', // Çam Yeşili
  '#F97316', // Sıcak Turuncu
  '#14B8A6', // Kış Turkuazı
  '#EAB308', // Yıldız Sarısı
];

function getStorage() {
  if (typeof window !== 'undefined') {
    const params = new URLSearchParams(window.location.search);
    if (params.get('asPlayer') === '1') {
      return window.sessionStorage;
    }
  }
  return window.localStorage;
}

export function getOrCreatePlayerId() {
  try {
    const store = getStorage();
    let id = store.getItem(PLAYER_ID_KEY);
    if (!id) {
      const randomPart =
        typeof crypto !== 'undefined' && typeof crypto.randomUUID === 'function'
          ? crypto.randomUUID().replace(/-/g, '').slice(0, 16)
          : `${Date.now().toString(36)}_${Math.random().toString(36).slice(2, 10)}`;
      id = `p_${randomPart}`;
      store.setItem(PLAYER_ID_KEY, id);
    }
    return id;
  } catch {
    return `p_${Date.now().toString(36)}_${Math.random().toString(36).slice(2, 8)}`;
  }
}

export function getSavedPlayerName() {
  try {
    return getStorage().getItem(PLAYER_NAME_KEY) || '';
  } catch {
    return '';
  }
}

export function savePlayerName(name) {
  try {
    getStorage().setItem(PLAYER_NAME_KEY, name.trim());
  } catch {
    // storage kapalıysa sessizce yoksay
  }
}

export function getSavedSession() {
  try {
    const raw = getStorage().getItem(SESSION_KEY);
    if (!raw) return null;
    const parsed = JSON.parse(raw);
    if (parsed && parsed.roomCode && parsed.role) {
      return parsed;
    }
    return null;
  } catch {
    return null;
  }
}

export function saveSession({ roomCode, role, name }) {
  try {
    getStorage().setItem(
      SESSION_KEY,
      JSON.stringify({
        roomCode: normalizeRoomCode(roomCode),
        role,
        name: name || '',
        savedAt: Date.now(),
      })
    );
  } catch {
    // storage kapalıysa sessizce yoksay
  }
}

export function clearSession() {
  try {
    getStorage().removeItem(SESSION_KEY);
  } catch {
    // storage kapalıysa sessizce yoksay
  }
}

export function normalizeRoomCode(code) {
  return String(code || '')
    .toUpperCase()
    .replace(/[^A-Z0-9]/g, '')
    .slice(0, 6);
}

export function generateRoomCode() {
  let code = '';
  for (let i = 0; i < 6; i += 1) {
    const idx = Math.floor(Math.random() * ROOM_ALPHABET.length);
    code += ROOM_ALPHABET[idx];
  }
  return code;
}

export function getRoomCodeFromUrl() {
  if (typeof window === 'undefined') return '';
  const params = new URLSearchParams(window.location.search);
  return normalizeRoomCode(params.get('room') || '');
}

export function setUrlRoomCode(roomCode) {
  if (typeof window === 'undefined') return;
  const url = new URL(window.location.href);
  if (roomCode) {
    url.searchParams.set('room', normalizeRoomCode(roomCode));
  } else {
    url.searchParams.delete('room');
  }
  window.history.replaceState({}, '', url.toString());
}

export function getInviteLink(roomCode) {
  if (typeof window === 'undefined') return '';
  return `${window.location.origin}${window.location.pathname}?room=${normalizeRoomCode(roomCode)}`;
}

export function pickAvatarColor(seedStr) {
  let hash = 0;
  const str = String(seedStr || 'elit');
  for (let i = 0; i < str.length; i += 1) {
    hash = (hash * 31 + str.charCodeAt(i)) >>> 0;
  }
  return AVATAR_COLORS[hash % AVATAR_COLORS.length];
}

export function getInitials(name) {
  const parts = String(name || '')
    .trim()
    .split(/\s+/)
    .filter(Boolean);
  if (parts.length === 0) return '?';
  if (parts.length === 1) return parts[0].slice(0, 2).toUpperCase();
  return `${parts[0][0]}${parts[parts.length - 1][0]}`.toUpperCase();
}
