import React, { useState } from 'react';
import {
  Copy,
  Check,
  Users,
  Play,
  UserX,
  FileEdit,
  Share2,
  Clock,
  Sparkles,
  Bot,
  ExternalLink,
  Info,
} from 'lucide-react';
import { getInitials, getInviteLink } from '../utils/identity';
import { isFirebaseConfigured } from '../firebase';
import QuestionEditor from './QuestionEditor';

export default function LobbyView({
  room,
  isHost,
  playerId,
  onStartGame,
  onKickPlayer,
  onSaveQuestions,
  onUpdateDuration,
  onAddDemoPlayers,
}) {
  const [activeTab, setActiveTab] = useState('lobby'); // 'lobby' | 'questions'
  const [copiedLink, setCopiedLink] = useState(false);
  const [starting, setStarting] = useState(false);

  const inviteLink = getInviteLink(room.roomCode);
  const players = Object.values(room.players || {}).sort(
    (a, b) => (a.joinedAt || 0) - (b.joinedAt || 0)
  );
  const questions = room.questions || [];

  const handleCopyInviteLink = async () => {
    try {
      await navigator.clipboard.writeText(inviteLink);
      setCopiedLink(true);
      window.setTimeout(() => setCopiedLink(false), 2200);
    } catch {
      // Fallback kopyalama
      const textarea = document.createElement('textarea');
      textarea.value = inviteLink;
      document.body.appendChild(textarea);
      textarea.select();
      document.execCommand('copy');
      document.body.removeChild(textarea);
      setCopiedLink(true);
      window.setTimeout(() => setCopiedLink(false), 2200);
    }
  };

  const handleWhatsAppShare = () => {
    const text = `Elit Akademi Yılbaşı Genel Kültür Yarışması başlıyor! Hemen katıl (Oda Kodu: ${room.roomCode}): ${inviteLink}`;
    window.open(`https://wa.me/?text=${encodeURIComponent(text)}`, '_blank', 'noopener,noreferrer');
  };

  const handleStart = async () => {
    setStarting(true);
    try {
      await onStartGame();
    } finally {
      setStarting(false);
    }
  };

  // =========================================================================
  // ÖĞRENCİ (KATILIMCI) LOBİ EKRANI
  // =========================================================================
  if (!isHost) {
    const me = room.players?.[playerId];
    return (
      <main className="safe-bottom relative z-10 mx-auto max-w-3xl px-3.5 py-5 sm:px-6 sm:py-10">
        <div className="notebook-card animate-pop-in rounded-3xl border border-[#22C55E]/30 p-5 text-center sm:p-8">
          <div className="mx-auto mb-4 flex h-16 w-16 items-center justify-center rounded-2xl bg-[#22C55E]/15 text-2xl font-extrabold text-[#22C55E]">
            {getInitials(me?.name || 'OY')}
          </div>
          <div className="mb-2 inline-flex items-center gap-2 rounded-full border border-[#22C55E]/35 bg-[#22C55E]/12 px-3 py-1 text-xs font-bold text-[#86EFAC]">
            <span className="h-2 w-2 animate-pulse rounded-full bg-[#22C55E]" />
            Lobiye Bağlandın
          </div>
          <h1 className="text-2xl font-extrabold text-white sm:text-3xl">
            Hoş geldin, {me?.name || 'Yarışmacı'}!
          </h1>
          <p className="mx-auto mt-2 max-w-md text-sm text-slate-300">
            Oda kurucusu yarışmayı başlattığında ilk soru ekranında otomatik olarak açılacak. Telefonunu hazır tut!
          </p>

          <div className="mt-6 grid grid-cols-3 gap-2.5 text-center">
            <div className="rounded-2xl border border-white/10 bg-[#0D1016] p-3">
              <p className="text-[11px] font-semibold uppercase text-slate-400">Oda Kodu</p>
              <p className="mt-1 font-mono text-base font-extrabold text-[#F59E0B] sm:text-lg">
                {room.roomCode}
              </p>
            </div>
            <div className="rounded-2xl border border-white/10 bg-[#0D1016] p-3">
              <p className="text-[11px] font-semibold uppercase text-slate-400">Katılımcı</p>
              <p className="mt-1 font-mono text-base font-extrabold text-[#22C55E] sm:text-lg">
                {players.length}
              </p>
            </div>
            <div className="rounded-2xl border border-white/10 bg-[#0D1016] p-3">
              <p className="text-[11px] font-semibold uppercase text-slate-400">Soru</p>
              <p className="mt-1 font-mono text-base font-extrabold text-white sm:text-lg">
                {questions.length}
              </p>
            </div>
          </div>
        </div>

        {/* Canlı Katılımcı Listesi */}
        <section className="notebook-card mt-5 rounded-3xl border border-white/12 p-5">
          <div className="mb-4 flex items-center justify-between">
            <h2 className="flex items-center gap-2 text-sm font-bold text-white">
              <Users className="h-4 w-4 text-[#22C55E]" />
              Odadaki Yarışmacılar ({players.length})
            </h2>
            <span className="text-xs text-slate-400">Canlı Liste</span>
          </div>

          <div className="flex flex-wrap gap-2">
            {players.map((p) => {
              const isMe = p.id === playerId;
              return (
                <div
                  key={p.id}
                  className={`animate-pop-in inline-flex items-center gap-2 rounded-xl border px-3 py-2 text-xs font-bold ${
                    isMe
                      ? 'border-[#22C55E]/50 bg-[#22C55E]/15 text-white'
                      : 'border-white/10 bg-[#0D1016] text-slate-200'
                  }`}
                >
                  <span
                    className="flex h-6 w-6 items-center justify-center rounded-lg text-[10px] font-extrabold text-slate-950"
                    style={{ backgroundColor: p.avatarColor || '#F59E0B' }}
                  >
                    {getInitials(p.name)}
                  </span>
                  <span>{p.name}</span>
                  {isMe && (
                    <span className="rounded bg-[#22C55E] px-1.5 py-0.5 text-[10px] font-extrabold text-slate-950">
                      Sen
                    </span>
                  )}
                </div>
              );
            })}
          </div>
        </section>
      </main>
    );
  }

  // =========================================================================
  // ODA KURUCUSU (HOST) LOBİ EKRANI
  // =========================================================================
  return (
    <main className="relative z-10 mx-auto max-w-5xl px-3.5 pt-4 pb-28 sm:px-6 sm:py-8">
      {/* Kurucu Sekme Çubuğu: Mobilde tam genişlik 2 sütun */}
      <div className="mb-5 flex flex-col gap-3 sm:mb-6 sm:flex-row sm:items-center sm:justify-between">
        <div className="grid w-full grid-cols-2 rounded-2xl border border-white/12 bg-[#12161E] p-1 sm:inline-flex sm:w-auto">
          <button
            id="tab-lobby-btn"
            type="button"
            onClick={() => setActiveTab('lobby')}
            className={`inline-flex min-h-[42px] items-center justify-center gap-1.5 rounded-xl px-2.5 py-2 text-xs font-bold transition sm:gap-2 sm:px-4 sm:text-sm ${
              activeTab === 'lobby'
                ? 'bg-[#EF4444] text-white shadow'
                : 'text-slate-300 hover:text-white'
            }`}
          >
            <Users className="h-4 w-4 shrink-0" />
            <span className="truncate">Lobi</span>
            <span className="rounded-md bg-black/25 px-1.5 py-0.5 font-mono text-[11px]">
              {players.length}
            </span>
          </button>
          <button
            id="tab-questions-btn"
            type="button"
            onClick={() => setActiveTab('questions')}
            className={`inline-flex min-h-[42px] items-center justify-center gap-1.5 rounded-xl px-2.5 py-2 text-xs font-bold transition sm:gap-2 sm:px-4 sm:text-sm ${
              activeTab === 'questions'
                ? 'bg-[#F59E0B] text-slate-950 shadow'
                : 'text-slate-300 hover:text-white'
            }`}
          >
            <FileEdit className="h-4 w-4 shrink-0" />
            <span className="truncate">Özel Soru Ekle</span>
            <span className="rounded-md bg-black/20 px-1.5 py-0.5 font-mono text-[11px]">
              {questions.length}
            </span>
          </button>
        </div>

        {/* Masaüstü Hızlı Başlat Butonu */}
        <button
          id="start-quiz-btn"
          type="button"
          onClick={handleStart}
          disabled={starting || questions.length === 0}
          className="hidden items-center justify-center gap-2 rounded-2xl bg-[#22C55E] px-6 py-3 text-base font-extrabold text-slate-950 shadow-lg shadow-[#22C55E]/20 transition hover:bg-[#16A34A] active:scale-[0.98] disabled:opacity-50 sm:inline-flex"
        >
          <Play className="h-5 w-5 fill-current" />
          {starting ? 'Başlatılıyor...' : 'Yarışmayı Başlat'}
        </button>
      </div>

      {activeTab === 'questions' ? (
        <QuestionEditor
          questions={questions}
          defaultDuration={room.questionDuration || 15}
          onSaveQuestions={onSaveQuestions}
        />
      ) : (
        <div className="space-y-5 sm:space-y-6">
          {/* Oda Kodu & Tek Tıkla Davet Linki Kartı */}
          <section className="notebook-card rounded-3xl border border-[#F59E0B]/30 p-4 sm:p-7">
            <div className="grid items-center gap-5 lg:grid-cols-12 lg:gap-6">
              <div className="text-center lg:col-span-5 lg:text-left">
                <p className="text-xs font-bold uppercase tracking-widest text-[#F59E0B]">
                  6 Haneli Yarışma Oda Kodu
                </p>
                <div className="mt-2 flex items-center justify-center rounded-2xl border border-white/15 bg-[#0B0E14] px-4 py-3 sm:inline-flex sm:px-5">
                  <span
                    id="host-room-code"
                    className="font-mono text-3xl font-extrabold tracking-[0.18em] text-white sm:text-5xl sm:tracking-[0.22em]"
                  >
                    {room.roomCode}
                  </span>
                </div>
                <p className="mt-2 text-xs text-slate-400">
                  Öğrenciler bu kodu girerek veya WhatsApp davet linkine tıklayarak doğrudan katılabilir.
                </p>
              </div>

              <div className="min-w-0 space-y-3 lg:col-span-7">
                <div className="rounded-2xl border border-white/12 bg-[#0B0E14] px-3.5 py-2.5">
                  <p className="mb-1 text-[10px] font-bold uppercase tracking-wider text-slate-400">
                    Tam Davet Linki
                  </p>
                  <p className="truncate font-mono text-xs text-slate-200 sm:text-sm">
                    {inviteLink}
                  </p>
                </div>

                <div className="grid grid-cols-1 gap-2.5 sm:flex sm:flex-wrap">
                  <button
                    id="copy-invite-link-btn"
                    type="button"
                    onClick={handleCopyInviteLink}
                    className={`inline-flex min-h-[48px] flex-1 items-center justify-center gap-2 rounded-2xl px-4 py-3.5 text-sm font-extrabold transition active:scale-[0.98] ${
                      copiedLink
                        ? 'bg-[#22C55E] text-slate-950'
                        : 'bg-[#F59E0B] text-slate-950 hover:bg-[#D97706]'
                    }`}
                  >
                    {copiedLink ? (
                      <>
                        <Check className="h-4 w-4 stroke-[3]" />
                        Davet Linki Kopyalandı!
                      </>
                    ) : (
                      <>
                        <Copy className="h-4 w-4" />
                        Davet Linkini Kopyala
                      </>
                    )}
                  </button>

                  <button
                    type="button"
                    onClick={handleWhatsAppShare}
                    className="inline-flex min-h-[48px] items-center justify-center gap-2 rounded-2xl border border-[#22C55E]/40 bg-[#22C55E]/15 px-4 py-3.5 text-sm font-bold text-[#86EFAC] transition hover:bg-[#22C55E]/25 active:scale-[0.98]"
                  >
                    <Share2 className="h-4 w-4" />
                    WhatsApp’ta Paylaş
                  </button>
                </div>
              </div>
            </div>

            {/* Süre ve Havuz Özet Çubuğu */}
            <div className="mt-5 flex flex-wrap items-center justify-between gap-3 border-t border-white/10 pt-4 sm:mt-6">
              <div className="flex flex-wrap items-center gap-2">
                <span className="inline-flex items-center gap-1.5 text-xs font-semibold text-slate-400">
                  <Clock className="h-3.5 w-3.5 text-[#F59E0B]" />
                  Varsayılan Süre:
                </span>
                <div className="inline-flex gap-1 rounded-xl border border-white/10 bg-[#0B0E14] p-1">
                  {[10, 15, 20, 30].map((sec) => (
                    <button
                      key={sec}
                      type="button"
                      onClick={() => onUpdateDuration(sec)}
                      className={`min-h-[34px] rounded-lg px-2.5 py-1 font-mono text-xs font-bold transition ${
                        (room.questionDuration || 15) === sec
                          ? 'bg-[#F59E0B] text-slate-950'
                          : 'text-slate-400 hover:text-white'
                      }`}
                    >
                      {sec}sn
                    </button>
                  ))}
                </div>
              </div>

              <div className="flex items-center gap-3 text-xs font-semibold text-slate-300">
                <span className="inline-flex items-center gap-1.5 rounded-xl border border-white/10 bg-white/5 px-3 py-1.5">
                  <Sparkles className="h-3.5 w-3.5 text-[#F59E0B]" />
                  {questions.length} Soru Hazır
                </span>
              </div>
            </div>
          </section>

          {/* Yerel Test Modu Yardımcı Çubuğu (Yalnızca src/firebase.js henüz doldurulmadıysa) */}
          {!isFirebaseConfigured && (
            <div className="flex flex-col gap-3 rounded-2xl border border-[#F59E0B]/30 bg-[#F59E0B]/10 p-3.5 text-xs text-amber-100 sm:flex-row sm:items-center sm:justify-between sm:px-4 sm:py-3">
              <div className="flex items-start gap-2">
                <Info className="mt-0.5 h-4 w-4 shrink-0 text-[#F59E0B]" />
                <span>
                  <strong>Yerel Test Modu aktif:</strong> Farklı cihazlardan (telefonlardan) bağlanmak için{' '}
                  <code className="rounded bg-black/35 px-1.5 py-0.5 font-mono text-[#FDE68A]">
                    src/firebase.js
                  </code>{' '}
                  dosyasını doldurun. Hemen test etmek için yeni sekme açabilir veya test oyuncusu ekleyebilirsiniz.
                </span>
              </div>
              <div className="grid grid-cols-2 gap-2 sm:flex sm:shrink-0 sm:items-center">
                <button
                  id="add-demo-bots-btn"
                  type="button"
                  onClick={onAddDemoPlayers}
                  className="inline-flex min-h-[38px] items-center justify-center gap-1.5 rounded-xl border border-[#F59E0B]/40 bg-[#F59E0B]/20 px-3 py-1.5 text-xs font-bold text-[#FDE68A] transition hover:bg-[#F59E0B]/30"
                >
                  <Bot className="h-3.5 w-3.5 shrink-0" />
                  +3 Bot Ekle
                </button>
                <a
                  href={`${inviteLink}&asPlayer=1`}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex min-h-[38px] items-center justify-center gap-1.5 rounded-xl border border-white/15 bg-white/10 px-3 py-1.5 text-xs font-bold text-white transition hover:bg-white/20"
                >
                  <ExternalLink className="h-3.5 w-3.5 shrink-0" />
                  Yeni Sekme
                </a>
              </div>
            </div>
          )}

          {/* Canlı Katılımcı Listesi (Kick Yetkili) */}
          <section className="notebook-card rounded-3xl border border-white/12 p-4 sm:p-6">
            <div className="mb-4 flex flex-wrap items-center justify-between gap-2">
              <div className="flex items-center gap-2.5">
                <h2 className="text-base font-extrabold text-white sm:text-lg">
                  Katılan Öğrenciler
                </h2>
                <span className="inline-flex items-center gap-1.5 rounded-full border border-[#22C55E]/35 bg-[#22C55E]/15 px-3 py-0.5 font-mono text-xs font-extrabold text-[#86EFAC]">
                  <span className="h-2 w-2 animate-pulse rounded-full bg-[#22C55E]" />
                  {players.length} Kişi
                </span>
              </div>
              <span className="text-xs text-slate-400">
                Uygunsuz isimleri çıkarabilirsiniz
              </span>
            </div>

            {players.length === 0 ? (
              <div className="flex flex-col items-center justify-center rounded-2xl border border-dashed border-white/15 bg-[#0B0E14]/60 px-4 py-10 text-center sm:py-12">
                <div className="mb-3 flex h-12 w-12 items-center justify-center rounded-2xl bg-white/5 text-slate-400">
                  <Users className="h-6 w-6" />
                </div>
                <p className="text-sm font-bold text-slate-200">
                  Henüz katılımcı yok — öğrenciler bekleniyor
                </p>
                <p className="mt-1 max-w-sm text-xs text-slate-400">
                  Yukarıdaki "Davet Linkini Kopyala" butonuna tıklayıp sınıf WhatsApp grubunda paylaşın. Katılanlar burada anında belirecek.
                </p>
              </div>
            ) : (
              <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-2 md:grid-cols-3">
                {players.map((p) => (
                  <div
                    key={p.id}
                    className="animate-pop-in group flex items-center justify-between gap-2 rounded-2xl border border-white/10 bg-[#0D1016] px-3.5 py-2.5 transition hover:border-white/20"
                  >
                    <div className="flex min-w-0 items-center gap-2.5">
                      <span
                        className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl text-xs font-extrabold text-slate-950"
                        style={{ backgroundColor: p.avatarColor || '#F59E0B' }}
                      >
                        {getInitials(p.name)}
                      </span>
                      <div className="min-w-0">
                        <p className="truncate text-sm font-bold text-white">{p.name}</p>
                        <p className="text-[11px] text-[#22C55E]">Hazır</p>
                      </div>
                    </div>

                    <button
                      type="button"
                      onClick={() => onKickPlayer(p.id)}
                      title={`${p.name} adlı oyuncuyu odadan çıkar`}
                      className="inline-flex min-h-[36px] shrink-0 items-center gap-1 rounded-xl border border-[#EF4444]/30 bg-[#EF4444]/10 px-2.5 py-1.5 text-xs font-bold text-[#FCA5A5] transition hover:bg-[#EF4444] hover:text-white active:scale-95"
                    >
                      <UserX className="h-3.5 w-3.5" />
                      Çıkar
                    </button>
                  </div>
                ))}
              </div>
            )}
          </section>
        </div>
      )}

      {/* Mobil Sabit Alt "Yarışmayı Başlat" Çubuğu (Host telefondan yönetiyorsa) */}
      <div className="safe-bottom fixed inset-x-0 bottom-0 z-20 border-t border-white/12 bg-[#0B0D11]/95 px-3.5 pt-2.5 backdrop-blur-md sm:hidden">
        <button
          id="mobile-start-quiz-btn"
          type="button"
          onClick={handleStart}
          disabled={starting || questions.length === 0}
          className="flex min-h-[52px] w-full items-center justify-center gap-2 rounded-2xl bg-[#22C55E] px-5 py-3.5 text-base font-extrabold text-slate-950 shadow-lg shadow-[#22C55E]/20 transition active:scale-[0.98] disabled:opacity-50"
        >
          <Play className="h-5 w-5 fill-current" />
          {starting ? 'Başlatılıyor...' : `Yarışmayı Başlat (${players.length} Kişi)`}
        </button>
      </div>
    </main>
  );
}
