import React, { useCallback, useEffect, useMemo, useState } from 'react';
import Snowfall from './components/Snowfall';
import Header from './components/Header';
import HomeView from './components/HomeView';
import LobbyView from './components/LobbyView';
import QuestionView from './components/QuestionView';
import LeaderboardView from './components/LeaderboardView';
import FinishedView from './components/FinishedView';
import {
  clearSession,
  getOrCreatePlayerId,
  getRoomCodeFromUrl,
  getSavedPlayerName,
  getSavedSession,
  savePlayerName,
  saveSession,
  setUrlRoomCode,
} from './utils/identity';
import {
  createRoom,
  finishGame,
  getRoomOnce,
  joinRoom,
  kickPlayer,
  nextQuestion,
  resetToLobby,
  revealQuestion,
  showLeaderboard,
  startGame,
  submitAnswer,
  subscribeRoom,
  updateDefaultDuration,
  updateRoomQuestions,
} from './services/roomService';
import {
  firebaseInitError,
  firebaseMissingFields,
  isFirebaseConfigured,
} from './firebase';

export default function App() {
  const playerId = useMemo(() => getOrCreatePlayerId(), []);
  const [savedName, setSavedName] = useState(() => getSavedPlayerName());
  const [inviteCode, setInviteCode] = useState(() => getRoomCodeFromUrl());
  const [activeSession, setActiveSession] = useState(null); // { roomCode, role: 'host' | 'player', name }
  const [room, setRoom] = useState(null);
  const [restoring, setRestoring] = useState(true);
  const [globalError, setGlobalError] = useState('');

  // Sayfa yenilendiğinde veya davet linkiyle girildiğinde oturumu kurtar
  useEffect(() => {
    let cancelled = false;

    async function restoreSession() {
      const urlRoom = getRoomCodeFromUrl();
      const saved = getSavedSession();

      // 1) Öncelik: Eğer kayıtlı oturumdaki oda hâlâ açıksa ve URL başka bir odayı işaret etmiyorsa doğrudan geri bağlan
      if (saved && (!urlRoom || urlRoom === saved.roomCode)) {
        try {
          const existingRoom = await getRoomOnce(saved.roomCode);
          if (!cancelled && existingRoom) {
            const stillHost = saved.role === 'host' && existingRoom.hostId === playerId;
            const stillPlayer =
              saved.role === 'player' &&
              Boolean(existingRoom.players?.[playerId]) &&
              !existingRoom.kickedPlayers?.[playerId];

            if (stillHost || stillPlayer) {
              setActiveSession(saved);
              setRoom(existingRoom);
              setUrlRoomCode(saved.roomCode);
              setRestoring(false);
              return;
            }
          }
        } catch {
          // Devam et, temiz başlangıç yap
        }
        clearSession();
      }

      // 2) URL'de ?room=ODA_KODU varsa doğrudan "Adını Gir ve Katıl" ekranını aç
      if (!cancelled && urlRoom) {
        try {
          const existingRoom = await getRoomOnce(urlRoom);
          if (!cancelled && existingRoom) {
            // Aynı kullanıcı bu odanın kurucusuysa veya halihazırda katılımcısıysa tekrar ad sorma
            if (existingRoom.hostId === playerId) {
              const hostSession = {
                roomCode: urlRoom,
                role: 'host',
                name: existingRoom.hostName || 'Elit Akademi',
              };
              saveSession(hostSession);
              setActiveSession(hostSession);
              setRoom(existingRoom);
              setRestoring(false);
              return;
            }
            if (
              existingRoom.players?.[playerId] &&
              !existingRoom.kickedPlayers?.[playerId]
            ) {
              const playerSession = {
                roomCode: urlRoom,
                role: 'player',
                name: existingRoom.players[playerId].name,
              };
              saveSession(playerSession);
              setActiveSession(playerSession);
              setRoom(existingRoom);
              setRestoring(false);
              return;
            }
          }
        } catch {
          // Bağlantı hatası olursa kullanıcı katılım ekranında görsün
        }
        setInviteCode(urlRoom);
      }

      if (!cancelled) {
        setRestoring(false);
      }
    }

    restoreSession();
    return () => {
      cancelled = true;
    };
  }, [playerId]);

  // Aktif odaya gerçek zamanlı abonelik (rooms/{roomCode})
  useEffect(() => {
    if (!activeSession?.roomCode) {
      setRoom(null);
      return undefined;
    }

    const unsubscribe = subscribeRoom(
      activeSession.roomCode,
      (nextRoom) => {
        if (!nextRoom) {
          clearSession();
          setActiveSession(null);
          setRoom(null);
          setUrlRoomCode('');
          setGlobalError('Yarışma odası kapatıldı veya bulunamadı.');
          return;
        }

        // Oyuncu kurucu tarafından çıkarıldıysa (Kick) hemen bildir
        if (
          activeSession.role === 'player' &&
          (nextRoom.kickedPlayers?.[playerId] || !nextRoom.players?.[playerId])
        ) {
          clearSession();
          setActiveSession(null);
          setRoom(null);
          setInviteCode('');
          setUrlRoomCode('');
          setGlobalError('Oda kurucusu tarafından yarışmadan çıkarıldınız.');
          return;
        }

        setRoom(nextRoom);
      },
      (err) => {
        const detail = err?.code || err?.message || 'Bilinmeyen bağlantı hatası';
        console.error('[Elit Akademi] Firebase abonelik hatası:', err);
        setGlobalError(
          detail.includes('PERMISSION_DENIED')
            ? 'Firebase izin hatası (PERMISSION_DENIED): Realtime Database kurallarında okuma/yazma iznini kontrol edin.'
            : `Firebase veritabanına bağlanılamadı (${detail}). Lütfen firebaseConfig ve internet bağlantınızı kontrol edin.`
        );
      }
    );

    return () => unsubscribe();
  }, [activeSession, playerId]);

  // Ekran veya soru değiştiğinde sayfayı en üste al (mobilde yarım kaydırılmış açılmasını önler)
  useEffect(() => {
    window.scrollTo({ top: 0, left: 0, behavior: 'auto' });
  }, [room?.status, room?.currentQuestionIndex, Boolean(activeSession)]);

  const handleCreateRoom = useCallback(
    async (hostName) => {
      setGlobalError('');
      const roomCode = await createRoom({ hostId: playerId, hostName });
      const session = { roomCode, role: 'host', name: hostName };
      saveSession(session);
      setUrlRoomCode(roomCode);
      setInviteCode('');
      setActiveSession(session);
    },
    [playerId]
  );

  const handleJoinRoom = useCallback(
    async ({ roomCode, playerName }) => {
      setGlobalError('');
      const code = await joinRoom({ roomCode, playerId, playerName });
      savePlayerName(playerName);
      setSavedName(playerName);
      const session = { roomCode: code, role: 'player', name: playerName };
      saveSession(session);
      setUrlRoomCode(code);
      setInviteCode('');
      setActiveSession(session);
    },
    [playerId]
  );

  const handleLeaveRoom = useCallback(() => {
    clearSession();
    setActiveSession(null);
    setRoom(null);
    setInviteCode('');
    setUrlRoomCode('');
    setGlobalError('');
  }, []);

  const handleClearInviteCode = useCallback(() => {
    setInviteCode('');
    setUrlRoomCode('');
    setGlobalError('');
  }, []);

  const isHost = activeSession?.role === 'host' && room?.hostId === playerId;
  const currentRoomCode = activeSession?.roomCode || '';
  const firebaseConfigNotice = !isFirebaseConfigured
    ? firebaseInitError
      ? `Firebase başlatılamadı: ${firebaseInitError}`
      : `Firebase bağlantısı henüz ayarlanmadı (eksik: ${firebaseMissingFields.join(', ')}). Cloudflare > Settings > Build > Variables bölümüne VITE_FIREBASE_* değerlerini ekleyip yeniden deploy edin.`
    : '';

  return (
    <div className="relative min-h-[100dvh] bg-[#0B0D11] text-slate-50">
      {/* iOS/Android uyumlu sabit kareli defter arka planı */}
      <div className="notebook-grid-layer" aria-hidden="true" />

      {/* Geniş ekranlarda ince kırmızı defter kenar çizgisi */}
      <div className="notebook-margin-line hidden lg:block" aria-hidden="true" />

      {/* Performans dostu hafif kar tanesi animasyonu */}
      <Snowfall />

      {/* Sabit Üst Çubuk ("Elit Akademi • Yılbaşı Özel") */}
      <Header
        roomCode={currentRoomCode}
        isHost={isHost}
        playerName={activeSession?.name}
        onLeaveRoom={currentRoomCode ? handleLeaveRoom : null}
      />

      {restoring ? (
        <main className="relative z-10 flex min-h-[70vh] items-center justify-center px-4">
          <div className="notebook-card flex items-center gap-3 rounded-2xl border border-white/12 px-6 py-4 text-sm font-bold text-slate-200">
            <span className="h-3 w-3 animate-ping rounded-full bg-[#22C55E]" />
            Yarışma odası kontrol ediliyor...
          </div>
        </main>
      ) : !activeSession || !room ? (
        <HomeView
          initialInviteCode={inviteCode}
          savedPlayerName={savedName}
          onCreateRoom={handleCreateRoom}
          onJoinRoom={handleJoinRoom}
          onClearInviteCode={handleClearInviteCode}
          externalError={globalError || firebaseConfigNotice}
        />
      ) : room.status === 'lobby' ? (
        <LobbyView
          room={room}
          isHost={isHost}
          playerId={playerId}
          onStartGame={() => startGame(room.roomCode)}
          onKickPlayer={(targetId) => kickPlayer(room.roomCode, targetId)}
          onSaveQuestions={(questions) => updateRoomQuestions(room.roomCode, questions)}
          onUpdateDuration={(sec) => updateDefaultDuration(room.roomCode, sec)}
        />
      ) : room.status === 'question' ? (
        <QuestionView
          room={room}
          isHost={isHost}
          playerId={playerId}
          onSubmitAnswer={(qIdx, optionIdx) =>
            submitAnswer({
              roomCode: room.roomCode,
              questionIndex: qIdx,
              playerId,
              optionIndex: optionIdx,
            })
          }
          onRevealQuestion={() => revealQuestion(room.roomCode)}
          onShowLeaderboard={() => showLeaderboard(room.roomCode)}
          onNextQuestion={() => nextQuestion(room.roomCode)}
          onFinishGame={() => finishGame(room.roomCode)}
        />
      ) : room.status === 'leaderboard' ? (
        <LeaderboardView
          room={room}
          isHost={isHost}
          playerId={playerId}
          onNextQuestion={() => nextQuestion(room.roomCode)}
          onFinishGame={() => finishGame(room.roomCode)}
        />
      ) : (
        <FinishedView
          room={room}
          isHost={isHost}
          playerId={playerId}
          onResetToLobby={() => resetToLobby(room.roomCode)}
          onLeaveRoom={handleLeaveRoom}
        />
      )}
    </div>
  );
}
