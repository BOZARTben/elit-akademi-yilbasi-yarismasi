import React, { useCallback, useEffect, useMemo } from 'react';
import confetti from 'canvas-confetti';
import {
  Crown,
  Trophy,
  RotateCcw,
  PartyPopper,
  Home,
  CheckCircle2,
  Sparkles,
} from 'lucide-react';
import { getInitials } from '../utils/identity';
import { playPodiumFanfare } from '../utils/sound';

// Kesinlikle mor ton içermez — Yılbaşı kırmızısı, zümrüt yeşili, altın, beyaz, buz mavisi
const NEW_YEAR_CONFETTI_COLORS = ['#EF4444', '#22C55E', '#F59E0B', '#FFFFFF', '#38BDF8'];

export default function FinishedView({
  room,
  isHost,
  playerId,
  onResetToLobby,
  onLeaveRoom,
}) {
  const sortedPlayers = useMemo(() => {
    return Object.values(room.players || {}).sort((a, b) => {
      if ((b.score || 0) !== (a.score || 0)) {
        return (b.score || 0) - (a.score || 0);
      }
      return (b.correctCount || 0) - (a.correctCount || 0);
    });
  }, [room.players]);

  const totalQuestions = (room.questions || []).length;
  const first = sortedPlayers[0] || null;
  const second = sortedPlayers[1] || null;
  const third = sortedPlayers[2] || null;
  const myRankIdx = sortedPlayers.findIndex((p) => p.id === playerId);
  const myPlayer = myRankIdx >= 0 ? sortedPlayers[myRankIdx] : null;

  const fireNewYearConfetti = useCallback(() => {
    const burst = (originX, angle) => {
      confetti({
        particleCount: 55,
        angle,
        spread: 62,
        origin: { x: originX, y: 0.65 },
        colors: NEW_YEAR_CONFETTI_COLORS,
        ticks: 220,
      });
    };
    burst(0.15, 60);
    burst(0.85, 120);
    window.setTimeout(() => {
      confetti({
        particleCount: 80,
        spread: 95,
        origin: { x: 0.5, y: 0.45 },
        colors: NEW_YEAR_CONFETTI_COLORS,
        ticks: 240,
      });
    }, 320);
  }, []);

  useEffect(() => {
    playPodiumFanfare();
    fireNewYearConfetti();
    const t = window.setTimeout(fireNewYearConfetti, 1250);
    return () => window.clearTimeout(t);
  }, [fireNewYearConfetti]);

  return (
    <main className="safe-bottom relative z-10 mx-auto max-w-5xl px-3.5 py-5 sm:px-6 sm:py-10">
      {/* Final Başlık */}
      <section className="mb-6 text-center sm:mb-8">
        <div className="mb-3 inline-flex items-center gap-1.5 rounded-full border border-[#F59E0B]/40 bg-[#F59E0B]/15 px-3.5 py-1.5 text-[11px] font-extrabold uppercase tracking-wider text-[#FDE68A] sm:gap-2 sm:px-4 sm:text-xs">
          <Sparkles className="h-3.5 w-3.5 shrink-0 text-[#F59E0B] sm:h-4 sm:w-4" />
          Yarışma Tamamlandı • Mutlu Yıllar Elit Akademi!
        </div>
        <h1 className="text-2xl font-extrabold tracking-tight text-white sm:text-5xl">
          Yılbaşı Şampiyonlar Podyumu
        </h1>
      </section>

      {/* 1., 2. ve 3. PODYUM */}
      {sortedPlayers.length > 0 ? (
        <section className="notebook-card mb-6 rounded-3xl border border-[#F59E0B]/30 px-2.5 pt-6 pb-5 sm:mb-8 sm:px-8 sm:pt-10 sm:pb-6">
          <div className="mx-auto grid max-w-3xl grid-cols-3 items-end gap-2 sm:gap-5">
            {/* 2. SIRA (Sol) */}
            <div className="flex min-w-0 flex-col items-center">
              {second ? (
                <>
                  <div
                    className="mb-2 flex h-11 w-11 items-center justify-center rounded-2xl border-2 border-slate-200 text-xs font-extrabold text-slate-950 shadow-lg sm:h-16 sm:w-16 sm:text-lg"
                    style={{ backgroundColor: second.avatarColor || '#0EA5E9' }}
                  >
                    {getInitials(second.name)}
                  </div>
                  <p className="w-full truncate text-center text-xs font-extrabold text-white sm:text-base">
                    {second.name}
                  </p>
                  <p className="mb-2.5 font-mono text-[11px] font-bold text-slate-300 sm:mb-3 sm:text-sm">
                    {(second.score || 0).toLocaleString('tr-TR')} pt
                  </p>
                  <div className="animate-podium-rise flex h-24 w-full flex-col items-center justify-between rounded-t-2xl border border-slate-300/30 bg-gradient-to-b from-slate-200/25 to-slate-400/10 p-2 sm:h-36 sm:p-3">
                    <span className="font-mono text-xl font-extrabold text-slate-200 sm:text-3xl">
                      2
                    </span>
                    <span className="text-[10px] font-semibold text-slate-300 sm:text-[11px]">
                      {second.correctCount || 0} doğru
                    </span>
                  </div>
                </>
              ) : (
                <div className="h-24 w-full rounded-t-2xl border border-dashed border-white/10 bg-white/[0.02]" />
              )}
            </div>

            {/* 1. SIRA (Orta - En Yüksek) */}
            <div className="flex min-w-0 flex-col items-center">
              {first && (
                <>
                  <Crown className="mb-1 h-7 w-7 text-[#F59E0B] drop-shadow sm:mb-1.5 sm:h-10 sm:w-10" />
                  <div
                    className="mb-2 flex h-14 w-14 items-center justify-center rounded-2xl border-2 border-[#F59E0B] text-base font-extrabold text-slate-950 shadow-xl shadow-[#F59E0B]/25 sm:h-20 sm:w-20 sm:text-2xl"
                    style={{ backgroundColor: first.avatarColor || '#F59E0B' }}
                  >
                    {getInitials(first.name)}
                  </div>
                  <p className="w-full truncate text-center text-xs font-extrabold text-white sm:text-xl">
                    {first.name}
                  </p>
                  <p className="mb-2.5 font-mono text-xs font-extrabold text-[#F59E0B] sm:mb-3 sm:text-base">
                    {(first.score || 0).toLocaleString('tr-TR')} pt
                  </p>
                  <div className="animate-podium-rise flex h-32 w-full flex-col items-center justify-between rounded-t-2xl border border-[#F59E0B]/50 bg-gradient-to-b from-[#F59E0B]/35 to-[#F59E0B]/10 p-2 sm:h-48 sm:p-3">
                    <span className="inline-flex items-center gap-1 font-mono text-2xl font-extrabold text-[#FDE68A] sm:text-4xl">
                      1
                    </span>
                    <span className="rounded-full bg-[#F59E0B]/20 px-2 py-0.5 text-[10px] font-bold text-[#FDE68A] sm:px-2.5 sm:text-[11px]">
                      {first.correctCount || 0} doğru
                    </span>
                  </div>
                </>
              )}
            </div>

            {/* 3. SIRA (Sağ) */}
            <div className="flex min-w-0 flex-col items-center">
              {third ? (
                <>
                  <div
                    className="mb-2 flex h-11 w-11 items-center justify-center rounded-2xl border-2 border-[#EF4444]/70 text-xs font-extrabold text-slate-950 shadow-lg sm:h-16 sm:w-16 sm:text-lg"
                    style={{ backgroundColor: third.avatarColor || '#22C55E' }}
                  >
                    {getInitials(third.name)}
                  </div>
                  <p className="w-full truncate text-center text-xs font-extrabold text-white sm:text-base">
                    {third.name}
                  </p>
                  <p className="mb-2.5 font-mono text-[11px] font-bold text-slate-300 sm:mb-3 sm:text-sm">
                    {(third.score || 0).toLocaleString('tr-TR')} pt
                  </p>
                  <div className="animate-podium-rise flex h-20 w-full flex-col items-center justify-between rounded-t-2xl border border-[#EF4444]/35 bg-gradient-to-b from-[#EF4444]/25 to-[#EF4444]/10 p-2 sm:h-28 sm:p-3">
                    <span className="font-mono text-xl font-extrabold text-[#FCA5A5] sm:text-3xl">
                      3
                    </span>
                    <span className="text-[10px] font-semibold text-slate-300 sm:text-[11px]">
                      {third.correctCount || 0} doğru
                    </span>
                  </div>
                </>
              ) : (
                <div className="h-20 w-full rounded-t-2xl border border-dashed border-white/10 bg-white/[0.02]" />
              )}
            </div>
          </div>

          {/* Aksiyon Butonları */}
          <div className="mt-6 flex flex-col gap-2.5 border-t border-white/10 pt-5 sm:mt-7 sm:flex-row sm:flex-wrap sm:items-center sm:justify-center sm:gap-3">
            <button
              id="replay-confetti-btn"
              type="button"
              onClick={fireNewYearConfetti}
              className="inline-flex min-h-[48px] w-full items-center justify-center gap-2 rounded-2xl border border-[#F59E0B]/40 bg-[#F59E0B]/15 px-4 py-3 text-sm font-bold text-[#FDE68A] transition hover:bg-[#F59E0B]/25 active:scale-[0.98] sm:w-auto"
            >
              <PartyPopper className="h-4 w-4" />
              Konfeti Patlat!
            </button>

            {isHost && (
              <button
                id="play-again-lobby-btn"
                type="button"
                onClick={onResetToLobby}
                className="inline-flex min-h-[48px] w-full items-center justify-center gap-2 rounded-2xl bg-[#22C55E] px-5 py-3 text-sm font-extrabold text-slate-950 shadow-lg shadow-[#22C55E]/20 transition hover:bg-[#16A34A] active:scale-[0.98] sm:w-auto"
              >
                <RotateCcw className="h-4 w-4" />
                Lobiye Dön (Tekrar Oyna)
              </button>
            )}

            <button
              id="finished-home-btn"
              type="button"
              onClick={onLeaveRoom}
              className="inline-flex min-h-[48px] w-full items-center justify-center gap-2 rounded-2xl border border-white/15 bg-white/5 px-4 py-3 text-sm font-bold text-slate-200 transition hover:bg-white/10 active:scale-[0.98] sm:w-auto"
            >
              <Home className="h-4 w-4" />
              Ana Sayfaya Dön
            </button>
          </div>
        </section>
      ) : (
        <div className="notebook-card mb-8 rounded-3xl border border-white/12 p-8 text-center">
          <Trophy className="mx-auto mb-3 h-10 w-10 text-[#F59E0B]" />
          <p className="text-base font-bold text-white">Yarışma tamamlandı.</p>
          <p className="mt-1 text-sm text-slate-400">Bu oturumda kayıtlı katılımcı bulunmuyordu.</p>
          <div className="mt-5 flex justify-center gap-3">
            {isHost && (
              <button
                type="button"
                onClick={onResetToLobby}
                className="inline-flex items-center gap-2 rounded-2xl bg-[#22C55E] px-5 py-3 text-sm font-extrabold text-slate-950"
              >
                <RotateCcw className="h-4 w-4" />
                Lobiye Dön
              </button>
            )}
            <button
              type="button"
              onClick={onLeaveRoom}
              className="inline-flex items-center gap-2 rounded-2xl border border-white/15 bg-white/5 px-4 py-3 text-sm font-bold text-white"
            >
              <Home className="h-4 w-4" />
              Ana Sayfa
            </button>
          </div>
        </div>
      )}

      {/* Öğrenci Kişisel Final Özeti */}
      {!isHost && myPlayer && (
        <div className="mb-6 flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-[#22C55E]/40 bg-[#22C55E]/14 px-5 py-4">
          <div>
            <p className="text-xs font-bold uppercase tracking-wider text-[#86EFAC]">
              Final Sonucun
            </p>
            <p className="text-lg font-extrabold text-white">
              Tebrikler {myPlayer.name}! #{myRankIdx + 1}. sırada tamamladın
            </p>
          </div>
          <div className="text-right">
            <p className="font-mono text-2xl font-extrabold text-white">
              {(myPlayer.score || 0).toLocaleString('tr-TR')} pt
            </p>
            <p className="text-xs font-semibold text-[#86EFAC]">
              {myPlayer.correctCount || 0} / {totalQuestions} doğru
            </p>
          </div>
        </div>
      )}

      {/* Tüm Sıralama Tablosu */}
      {sortedPlayers.length > 0 && (
        <section className="notebook-card rounded-3xl border border-white/14 p-5 sm:p-6">
          <div className="mb-4 flex items-center justify-between">
            <h2 className="flex items-center gap-2 text-lg font-extrabold text-white">
              <Trophy className="h-5 w-5 text-[#F59E0B]" />
              Tüm Sıralama ({sortedPlayers.length} Katılımcı)
            </h2>
          </div>

          <div className="space-y-2">
            {sortedPlayers.map((p, idx) => {
              const rank = idx + 1;
              const isMe = p.id === playerId;
              return (
                <div
                  key={p.id}
                  className={`flex items-center justify-between gap-3 rounded-2xl border px-3.5 py-3 ${
                    isMe
                      ? 'border-[#22C55E]/50 bg-[#22C55E]/12'
                      : 'border-white/10 bg-[#0D1016]'
                  }`}
                >
                  <div className="flex min-w-0 items-center gap-3">
                    <span
                      className={`flex h-8 w-8 shrink-0 items-center justify-center rounded-xl font-mono text-xs font-extrabold ${
                        rank === 1
                          ? 'bg-[#F59E0B] text-slate-950'
                          : rank === 2
                          ? 'bg-slate-200 text-slate-950'
                          : rank === 3
                          ? 'bg-[#EF4444] text-white'
                          : 'bg-white/10 text-slate-300'
                      }`}
                    >
                      #{rank}
                    </span>
                    <span
                      className="flex h-8 w-8 shrink-0 items-center justify-center rounded-xl text-xs font-extrabold text-slate-950"
                      style={{ backgroundColor: p.avatarColor || '#F59E0B' }}
                    >
                      {getInitials(p.name)}
                    </span>
                    <div className="min-w-0">
                      <p className="truncate text-sm font-bold text-white">
                        {p.name}
                        {isMe && (
                          <span className="ml-2 rounded bg-[#22C55E] px-1.5 py-0.5 text-[10px] font-extrabold text-slate-950">
                            Sen
                          </span>
                        )}
                      </p>
                      <p className="inline-flex items-center gap-1 text-xs text-slate-400">
                        <CheckCircle2 className="h-3 w-3 text-[#22C55E]" />
                        {p.correctCount || 0} doğru
                      </p>
                    </div>
                  </div>

                  <p className="shrink-0 font-mono text-base font-extrabold text-white">
                    {(p.score || 0).toLocaleString('tr-TR')} pt
                  </p>
                </div>
              );
            })}
          </div>
        </section>
      )}
    </main>
  );
}
