import React, { useState } from 'react';
import {
  PlusCircle,
  LogIn,
  ArrowRight,
  Sparkles,
  Trophy,
  Zap,
  Users,
  AlertCircle,
  ArrowLeft,
} from 'lucide-react';
import { normalizeRoomCode } from '../utils/identity';

export default function HomeView({
  initialInviteCode,
  savedPlayerName,
  onCreateRoom,
  onJoinRoom,
  onClearInviteCode,
  externalError,
}) {
  const [joinCode, setJoinCode] = useState(initialInviteCode || '');
  const [playerName, setPlayerName] = useState(savedPlayerName || '');
  const [hostName, setHostName] = useState('Elit Akademi');
  const [busyAction, setBusyAction] = useState(null); // 'create' | 'join' | null
  const [localError, setLocalError] = useState('');

  const errorMsg = localError || externalError;
  const isDirectInvite = Boolean(initialInviteCode);

  const handleCreate = async (e) => {
    e.preventDefault();
    setLocalError('');
    setBusyAction('create');
    try {
      await onCreateRoom(hostName.trim() || 'Elit Akademi');
    } catch (err) {
      setLocalError(err?.message || 'Oda oluşturulurken bir hata oluştu.');
    } finally {
      setBusyAction(null);
    }
  };

  const handleJoin = async (e) => {
    e.preventDefault();
    const cleanCode = normalizeRoomCode(isDirectInvite ? initialInviteCode : joinCode);
    const cleanName = playerName.trim();

    if (cleanCode.length < 4) {
      setLocalError('Lütfen 6 haneli oda kodunu eksiksiz girin.');
      return;
    }
    if (cleanName.length < 2) {
      setLocalError('Lütfen en az 2 karakterlik ad veya takma ad yazın.');
      return;
    }

    setLocalError('');
    setBusyAction('join');
    try {
      await onJoinRoom({ roomCode: cleanCode, playerName: cleanName });
    } catch (err) {
      setLocalError(err?.message || 'Odaya katılınırken bir hata oluştu.');
    } finally {
      setBusyAction(null);
    }
  };

  // =========================================================================
  // Davet Linki (?room=ODA_KODU) ile Gelen Öğrenciler İçin Doğrudan Katılım Ekranı
  // =========================================================================
  if (isDirectInvite) {
    return (
      <main className="safe-bottom relative z-10 mx-auto flex min-h-[calc(100dvh-56px)] max-w-lg flex-col justify-center px-3.5 py-6 sm:px-4 sm:py-8">
        <div className="notebook-card animate-pop-in rounded-3xl border border-[#22C55E]/30 p-5 sm:p-8">
          <div className="mb-5 text-center sm:mb-6">
            <div className="mx-auto mb-3 inline-flex items-center gap-2 rounded-full border border-[#F59E0B]/35 bg-[#F59E0B]/12 px-3.5 py-1 text-xs font-bold text-[#FDE68A]">
              <Sparkles className="h-3.5 w-3.5 text-[#F59E0B]" />
              Davet Linki Algılandı
            </div>
            <h1 className="text-2xl font-extrabold tracking-tight text-white sm:text-3xl">
              Adını Gir ve Katıl
            </h1>
            <p className="mt-1.5 text-sm text-slate-400">
              Yılbaşı Genel Kültür Yarışması seni bekliyor!
            </p>
          </div>

          {/* Otomatik Seçili Oda Kodu */}
          <div className="mb-5 flex items-center justify-between gap-2 rounded-2xl border border-[#22C55E]/35 bg-[#22C55E]/10 px-4 py-3">
            <div className="min-w-0">
              <p className="text-[11px] font-bold uppercase tracking-wider text-[#86EFAC]">
                Seçili Yarışma Odası
              </p>
              <p className="font-mono text-2xl font-extrabold tracking-[0.18em] text-white sm:tracking-[0.2em]">
                {initialInviteCode}
              </p>
            </div>
            <span className="shrink-0 rounded-xl bg-[#22C55E]/20 px-2.5 py-1 text-xs font-bold text-[#86EFAC]">
              Hazır
            </span>
          </div>

          <form onSubmit={handleJoin} className="space-y-4">
            <div>
              <label
                htmlFor="invite-player-name"
                className="mb-1.5 block text-xs font-bold uppercase tracking-wider text-slate-300"
              >
                Ad / Takma Ad
              </label>
              <input
                id="invite-player-name"
                type="text"
                maxLength={28}
                autoFocus
                autoComplete="nickname"
                enterKeyHint="go"
                value={playerName}
                onChange={(e) => setPlayerName(e.target.value)}
                placeholder="Örn: Zeynep Kaya"
                className="min-h-[52px] w-full rounded-2xl border border-white/15 bg-[#0C0F15] px-4 py-3.5 text-base font-semibold text-white placeholder:text-slate-500 outline-none transition focus:border-[#22C55E] focus:ring-2 focus:ring-[#22C55E]/25"
              />
            </div>

            {errorMsg && (
              <div className="flex items-start gap-2 rounded-xl border border-[#EF4444]/40 bg-[#EF4444]/12 px-3.5 py-3 text-xs font-semibold text-[#FCA5A5]">
                <AlertCircle className="mt-0.5 h-4 w-4 shrink-0 text-[#EF4444]" />
                <span>{errorMsg}</span>
              </div>
            )}

            <button
              id="invite-join-submit"
              type="submit"
              disabled={busyAction === 'join'}
              className="flex min-h-[54px] w-full items-center justify-center gap-2 rounded-2xl bg-[#22C55E] px-6 py-4 text-base font-extrabold text-slate-950 shadow-lg shadow-[#22C55E]/20 transition hover:bg-[#16A34A] active:scale-[0.98] disabled:opacity-60"
            >
              <LogIn className="h-5 w-5" />
              {busyAction === 'join' ? 'Odaya Bağlanılıyor...' : 'Yarışmaya Katıl'}
              <ArrowRight className="h-5 w-5" />
            </button>
          </form>

          <button
            type="button"
            onClick={() => {
              setLocalError('');
              onClearInviteCode();
            }}
            className="mt-4 flex min-h-[44px] w-full items-center justify-center gap-1.5 py-2 text-xs font-semibold text-slate-400 transition hover:text-white"
          >
            <ArrowLeft className="h-3.5 w-3.5" />
            Ana Ekrana Dön / Farklı Oda Seç
          </button>
        </div>
      </main>
    );
  }

  // =========================================================================
  // Standart Ana Ekran: "Yeni Yarışma Odası Kur" & "Odaya Katıl"
  // =========================================================================
  return (
    <main className="safe-bottom relative z-10 mx-auto max-w-5xl px-3.5 py-6 sm:px-6 sm:py-12">
      {/* Başlık Bölümü */}
      <section className="mx-auto mb-6 max-w-3xl text-center sm:mb-11">
        <div className="mb-3.5 inline-flex items-center gap-1.5 rounded-full border border-[#EF4444]/35 bg-[#EF4444]/12 px-3.5 py-1.5 text-[11px] font-bold tracking-wide text-[#FCA5A5] sm:gap-2 sm:px-4 sm:text-xs">
          <Sparkles className="h-3.5 w-3.5 shrink-0 text-[#F59E0B]" />
          CANLI SINIF YARIŞMASI • KAYIT YOK, HEMEN OYNA
        </div>
        <h1 className="text-[26px] font-extrabold leading-tight tracking-tight text-white sm:text-5xl sm:leading-[1.12]">
          Elit Akademi
          <span className="mt-1 block text-[#F59E0B]">
            Yılbaşı Genel Kültür Yarışması
          </span>
        </h1>
        <p className="mx-auto mt-2.5 max-w-xl text-sm leading-relaxed text-slate-300 sm:mt-3 sm:text-base">
          Hız ve bilginin yarıştığı canlı genel kültür gecesi! Öğretmen odasını kurup linki paylaşsın, öğrenciler telefonlarından saniyeler içinde katılsın.
        </p>
      </section>

      {errorMsg && (
        <div className="mx-auto mb-5 flex max-w-3xl items-center gap-2.5 rounded-2xl border border-[#EF4444]/40 bg-[#EF4444]/12 px-4 py-3 text-sm font-semibold text-[#FCA5A5]">
          <AlertCircle className="h-4 w-4 shrink-0 text-[#EF4444]" />
          <span>{errorMsg}</span>
        </div>
      )}

      {/* İki Net Seçenek: Oda Kur (Host) ve Odaya Katıl (Oyuncu) */}
      <div className="grid gap-4 sm:gap-5 md:grid-cols-2 md:gap-6">
        {/* KART 1: Odaya Katıl (Mobil Öğrenciler İçin Öncelikli ve Hızlı) */}
        <section className="notebook-card order-1 flex flex-col justify-between rounded-3xl border border-[#22C55E]/30 p-4 sm:p-7 md:order-2">
          <div>
            <div className="mb-3.5 flex items-center justify-between sm:mb-4">
              <div className="flex h-11 w-11 items-center justify-center rounded-2xl bg-[#22C55E]/15 text-[#22C55E] sm:h-12 sm:w-12">
                <LogIn className="h-5 w-5 sm:h-6 sm:w-6" />
              </div>
              <span className="rounded-full border border-[#22C55E]/35 bg-[#22C55E]/10 px-3 py-1 text-[11px] font-bold uppercase tracking-wider text-[#86EFAC]">
                Oyuncu
              </span>
            </div>

            <h2 className="text-xl font-extrabold text-white sm:text-2xl">
              Odaya Katıl
            </h2>
            <p className="mt-1 text-sm text-slate-400">
              Ekrandaki 6 haneli oda kodunu ve takma adını yazarak doğrudan lobiye bağlan.
            </p>

            <form onSubmit={handleJoin} className="mt-4 space-y-3.5 sm:mt-5">
              <div>
                <label
                  htmlFor="home-room-code"
                  className="mb-1.5 block text-xs font-bold uppercase tracking-wider text-slate-300"
                >
                  Oda Kodu
                </label>
                <input
                  id="home-room-code"
                  type="text"
                  maxLength={6}
                  autoCapitalize="characters"
                  autoCorrect="off"
                  spellCheck={false}
                  enterKeyHint="next"
                  value={joinCode}
                  onChange={(e) => setJoinCode(normalizeRoomCode(e.target.value))}
                  placeholder="ÖRN: A7K4M9"
                  className="min-h-[52px] w-full rounded-2xl border border-white/15 bg-[#0C0F15] px-4 py-3.5 font-mono text-lg font-extrabold tracking-[0.2em] text-white uppercase placeholder:font-sans placeholder:text-sm placeholder:font-medium placeholder:tracking-normal placeholder:text-slate-500 outline-none transition focus:border-[#22C55E] focus:ring-2 focus:ring-[#22C55E]/25"
                />
              </div>

              <div>
                <label
                  htmlFor="home-player-name"
                  className="mb-1.5 block text-xs font-bold uppercase tracking-wider text-slate-300"
                >
                  Ad / Takma Ad
                </label>
                <input
                  id="home-player-name"
                  type="text"
                  maxLength={28}
                  autoComplete="nickname"
                  enterKeyHint="go"
                  value={playerName}
                  onChange={(e) => setPlayerName(e.target.value)}
                  placeholder="Adını yaz..."
                  className="min-h-[52px] w-full rounded-2xl border border-white/15 bg-[#0C0F15] px-4 py-3.5 text-base font-semibold text-white placeholder:text-slate-500 outline-none transition focus:border-[#22C55E] focus:ring-2 focus:ring-[#22C55E]/25"
                />
              </div>

              <button
                id="join-room-btn"
                type="submit"
                disabled={busyAction !== null}
                className="mt-2 flex min-h-[54px] w-full items-center justify-center gap-2 rounded-2xl bg-[#22C55E] px-5 py-4 text-base font-extrabold text-slate-950 shadow-lg shadow-[#22C55E]/15 transition hover:bg-[#16A34A] active:scale-[0.98] disabled:opacity-60"
              >
                {busyAction === 'join' ? 'Katılınıyor...' : 'Odaya Katıl'}
                <ArrowRight className="h-5 w-5" />
              </button>
            </form>
          </div>
        </section>

        {/* KART 2: Yeni Yarışma Odası Kur (Oda Kurucusu) */}
        <section className="notebook-card order-2 flex flex-col justify-between rounded-3xl border border-[#EF4444]/30 p-4 sm:p-7 md:order-1">
          <div>
            <div className="mb-3.5 flex items-center justify-between sm:mb-4">
              <div className="flex h-11 w-11 items-center justify-center rounded-2xl bg-[#EF4444]/15 text-[#EF4444] sm:h-12 sm:w-12">
                <PlusCircle className="h-5 w-5 sm:h-6 sm:w-6" />
              </div>
              <span className="rounded-full border border-[#F59E0B]/35 bg-[#F59E0B]/10 px-3 py-1 text-[11px] font-bold uppercase tracking-wider text-[#FDE68A]">
                Oda Kurucusu
              </span>
            </div>

            <h2 className="text-xl font-extrabold text-white sm:text-2xl">
              Yeni Yarışma Odası Kur
            </h2>
            <p className="mt-1 text-sm text-slate-400">
              6 haneli oda kodu ve tek tıkla kopyalanabilir WhatsApp davet linki oluştur. 20 hazır soruyla hemen başla veya kendi sorularını ekle.
            </p>

            <form onSubmit={handleCreate} className="mt-4 space-y-3.5 sm:mt-5">
              <div>
                <label
                  htmlFor="host-name-input"
                  className="mb-1.5 block text-xs font-bold uppercase tracking-wider text-slate-300"
                >
                  Kurucu / Sınıf Adı (İsteğe Bağlı)
                </label>
                <input
                  id="host-name-input"
                  type="text"
                  maxLength={32}
                  enterKeyHint="done"
                  value={hostName}
                  onChange={(e) => setHostName(e.target.value)}
                  placeholder="Elit Akademi"
                  className="min-h-[52px] w-full rounded-2xl border border-white/15 bg-[#0C0F15] px-4 py-3.5 text-base font-semibold text-white placeholder:text-slate-500 outline-none transition focus:border-[#F59E0B] focus:ring-2 focus:ring-[#F59E0B]/25"
                />
              </div>

              <div className="rounded-2xl border border-white/10 bg-[#0C0F15]/80 p-3.5 text-xs text-slate-300">
                <ul className="space-y-1.5">
                  <li className="flex items-center gap-2">
                    <span className="h-1.5 w-1.5 shrink-0 rounded-full bg-[#EF4444]" />
                    20 soruluk hazır Türkçe genel kültür havuzu
                  </li>
                  <li className="flex items-center gap-2">
                    <span className="h-1.5 w-1.5 shrink-0 rounded-full bg-[#F59E0B]" />
                    Dershaneye ve hocalara özel soru ekleme editörü
                  </li>
                  <li className="flex items-center gap-2">
                    <span className="h-1.5 w-1.5 shrink-0 rounded-full bg-[#22C55E]" />
                    Tam akış kontrolü, canlı istatistik ve podyum
                  </li>
                </ul>
              </div>

              <button
                id="create-room-btn"
                type="submit"
                disabled={busyAction !== null}
                className="flex min-h-[54px] w-full items-center justify-center gap-2 rounded-2xl bg-[#EF4444] px-5 py-4 text-base font-extrabold text-white shadow-lg shadow-[#EF4444]/20 transition hover:bg-[#DC2626] active:scale-[0.98] disabled:opacity-60"
              >
                <PlusCircle className="h-5 w-5" />
                {busyAction === 'create' ? 'Oda Kuruluyor...' : 'Yeni Yarışma Odası Kur'}
              </button>
            </form>
          </div>
        </section>
      </div>

      {/* Alt Bilgi Kartları */}
      <section className="mt-8 grid gap-3 sm:grid-cols-3">
        <div className="rounded-2xl border border-white/10 bg-[#12161E]/80 p-4">
          <div className="mb-2 flex items-center gap-2 text-sm font-bold text-white">
            <Zap className="h-4 w-4 text-[#F59E0B]" />
            Hız Bonusu Sistemi
          </div>
          <p className="text-xs leading-relaxed text-slate-400">
            Her doğru cevap 500 taban puan ve kalan süreye göre en fazla +500 hız bonusu kazandırır.
          </p>
        </div>

        <div className="rounded-2xl border border-white/10 bg-[#12161E]/80 p-4">
          <div className="mb-2 flex items-center gap-2 text-sm font-bold text-white">
            <Users className="h-4 w-4 text-[#22C55E]" />
            Sayfa Yenilemeye Dayanıklı
          </div>
          <p className="text-xs leading-relaxed text-slate-400">
            E-posta veya şifre gerekmez. Telefon ekranı yenilense bile oyuncu odadan ve puanından düşmez.
          </p>
        </div>

        <div className="rounded-2xl border border-white/10 bg-[#12161E]/80 p-4">
          <div className="mb-2 flex items-center gap-2 text-sm font-bold text-white">
            <Trophy className="h-4 w-4 text-[#EF4444]" />
            Yılbaşı Konfetili Podyum
          </div>
          <p className="text-xs leading-relaxed text-slate-400">
            Her soru sonrası şık dağılımları ve canlı liderlik tablosu, finalde ise görkemli ilk 3 podyumu!
          </p>
        </div>
      </section>
    </main>
  );
}
