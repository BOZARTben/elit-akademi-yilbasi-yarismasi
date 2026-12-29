import React, { useMemo, useState } from 'react';
import {
  Trophy,
  CheckCircle2,
  ArrowRight,
  Flag,
  Flame,
  BarChart3,
  Crown,
} from 'lucide-react';
import { OPTION_THEMES } from '../data/defaultQuestions';
import { getInitials } from '../utils/identity';

export default function LeaderboardView({
  room,
  isHost,
  playerId,
  onNextQuestion,
  onFinishGame,
}) {
  const [limit, setLimit] = useState(5); // İlk 5 / İlk 10 seçimi
  const qIndex = room.currentQuestionIndex || 0;
  const questions = room.questions || [];
  const question = questions[qIndex];
  const isLastQuestion = qIndex >= questions.length - 1;

  const sortedPlayers = useMemo(() => {
    return Object.values(room.players || {}).sort((a, b) => {
      if ((b.score || 0) !== (a.score || 0)) {
        return (b.score || 0) - (a.score || 0);
      }
      return (b.correctCount || 0) - (a.correctCount || 0);
    });
  }, [room.players]);

  const activeIds = useMemo(() => new Set(sortedPlayers.map((p) => p.id)), [sortedPlayers]);

  const optionStats = useMemo(() => {
    const map = (room.answers && room.answers[qIndex]) || {};
    const validAnswers = Object.entries(map)
      .filter(([pid]) => activeIds.has(pid))
      .map(([, ans]) => ans);

    const counts = [0, 0, 0, 0];
    validAnswers.forEach((a) => {
      const idx = Number(a.optionIndex);
      if (idx >= 0 && idx < 4) counts[idx] += 1;
    });
    const total = validAnswers.length;
    return counts.map((count) => ({
      count,
      percent: total > 0 ? Math.round((count / total) * 100) : 0,
    }));
  }, [room.answers, qIndex, activeIds]);

  const myIndex = sortedPlayers.findIndex((p) => p.id === playerId);
  const myPlayer = myIndex >= 0 ? sortedPlayers[myIndex] : null;
  const visiblePlayers = sortedPlayers.slice(0, limit);

  return (
    <main
      className={`relative z-10 mx-auto max-w-5xl px-3.5 pt-4 sm:px-6 sm:py-8 ${
        isHost ? 'pb-28 sm:pb-8' : 'safe-bottom pb-8'
      }`}
    >
      {/* Üst Başlık ve Masaüstü Host Kontrol Butonları */}
      <div className="mb-4 flex flex-wrap items-center justify-between gap-3 sm:mb-5">
        <div>
          <p className="font-mono text-xs font-bold uppercase tracking-widest text-[#F59E0B]">
            Soru {qIndex + 1} / {questions.length} Tamamlandı
          </p>
          <h1 className="text-xl font-extrabold tracking-tight text-white sm:text-3xl">
            Ara Sıralama & Cevap Özeti
          </h1>
        </div>

        {isHost && (
          <div className="hidden flex-wrap items-center gap-2.5 sm:flex">
            {!isLastQuestion ? (
              <button
                id="leaderboard-next-question-btn"
                type="button"
                onClick={onNextQuestion}
                className="inline-flex items-center gap-2 rounded-2xl bg-[#22C55E] px-5 py-3 text-sm font-extrabold text-slate-950 shadow-lg shadow-[#22C55E]/20 transition hover:bg-[#16A34A] active:scale-[0.98]"
              >
                Sonraki Soruya Geç
                <ArrowRight className="h-4 w-4" />
              </button>
            ) : (
              <button
                id="leaderboard-finish-btn"
                type="button"
                onClick={onFinishGame}
                className="inline-flex items-center gap-2 rounded-2xl bg-[#F59E0B] px-5 py-3 text-sm font-extrabold text-slate-950 shadow-lg shadow-[#F59E0B]/20 transition hover:bg-[#D97706] active:scale-[0.98]"
              >
                <Trophy className="h-4 w-4" />
                Final Podyumunu Göster
              </button>
            )}

            <button
              id="leaderboard-end-btn"
              type="button"
              onClick={onFinishGame}
              className="inline-flex items-center gap-1.5 rounded-2xl border border-[#EF4444]/40 bg-[#EF4444]/12 px-4 py-3 text-sm font-bold text-[#FCA5A5] transition hover:bg-[#EF4444] hover:text-white active:scale-[0.98]"
            >
              <Flag className="h-4 w-4" />
              Yarışmayı Bitir
            </button>
          </div>
        )}
      </div>

      {/* Doğru Şık Vurgusu ve Şık Yüzde Dağılımı */}
      {question && (
        <section className="notebook-card mb-5 rounded-3xl border border-white/12 p-4 sm:mb-6 sm:p-6">
          <div className="mb-3 flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between">
            <div className="flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-slate-400">
              <BarChart3 className="h-4 w-4 shrink-0 text-[#22C55E]" />
              Şık İşaretleme Dağılımı
            </div>
            <span className="inline-flex items-start gap-1.5 rounded-2xl border border-[#22C55E]/40 bg-[#22C55E]/15 px-3 py-1.5 text-xs font-extrabold leading-snug text-[#86EFAC]">
              <CheckCircle2 className="mt-0.5 h-3.5 w-3.5 shrink-0" />
              <span>
                Doğru Şık: {OPTION_THEMES[question.correctIndex]?.letter} —{' '}
                {question.options[question.correctIndex]}
              </span>
            </span>
          </div>

          <p className="mb-4 text-sm font-bold text-slate-200 sm:text-base">{question.text}</p>

          <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
            {OPTION_THEMES.map((theme, idx) => {
              const isCorrect = Number(question.correctIndex) === idx;
              const stat = optionStats[idx];
              return (
                <div
                  key={theme.letter}
                  className={`rounded-2xl border p-3 ${
                    isCorrect
                      ? 'border-[#22C55E] bg-[#22C55E]/14'
                      : 'border-white/10 bg-[#0D1016]'
                  }`}
                >
                  <div className="mb-2 flex items-center justify-between">
                    <span
                      className={`inline-flex h-7 w-7 items-center justify-center rounded-lg font-mono text-xs font-extrabold text-slate-950 ${
                        isCorrect ? 'bg-[#22C55E]' : theme.bgClass
                      }`}
                    >
                      {theme.letter}
                    </span>
                    <span className="font-mono text-sm font-extrabold text-white">
                      %{stat.percent}
                    </span>
                  </div>
                  <div className="h-2 w-full overflow-hidden rounded-full bg-white/10">
                    <div
                      className={`h-full rounded-full transition-all duration-500 ${
                        isCorrect ? 'bg-[#22C55E]' : theme.barClass
                      }`}
                      style={{ width: `${stat.percent}%` }}
                    />
                  </div>
                  <p className="mt-1.5 truncate text-[11px] font-medium text-slate-400">
                    {question.options[idx]} ({stat.count})
                  </p>
                </div>
              );
            })}
          </div>
        </section>
      )}

      {/* Öğrenci Kendi Sıralama Özeti */}
      {!isHost && myPlayer && (
        <div className="mb-5 flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-[#F59E0B]/40 bg-[#F59E0B]/12 px-4 py-3.5">
          <div className="flex items-center gap-3">
            <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-[#F59E0B] font-mono text-base font-extrabold text-slate-950">
              #{myIndex + 1}
            </span>
            <div>
              <p className="text-sm font-extrabold text-white">Senin Güncel Sıran</p>
              <p className="text-xs text-[#FDE68A]">
                {myPlayer.name} • {myPlayer.correctCount || 0} doğru cevap
              </p>
            </div>
          </div>
          <div className="text-right">
            <p className="font-mono text-lg font-extrabold text-white">
              {(myPlayer.score || 0).toLocaleString('tr-TR')} pt
            </p>
            {myPlayer.lastQuestionIndex === qIndex && myPlayer.lastDelta > 0 && (
              <p className="font-mono text-xs font-bold text-[#22C55E]">
                +{myPlayer.lastDelta} bu sorudan
              </p>
            )}
          </div>
        </div>
      )}

      {/* Canlı Puan Tablosu (İlk 5 / İlk 10 Seçenekli) */}
      <section className="notebook-card rounded-3xl border border-white/14 p-4 sm:p-6">
        <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-2.5">
            <Trophy className="h-5 w-5 text-[#F59E0B]" />
            <h2 className="text-lg font-extrabold text-white">
              Canlı Puan Tablosu
            </h2>
          </div>

          <div className="inline-flex rounded-xl border border-white/12 bg-[#0D1016] p-1">
            {[5, 10].map((val) => (
              <button
                key={val}
                type="button"
                onClick={() => setLimit(val)}
                className={`rounded-lg px-3 py-1 text-xs font-bold transition ${
                  limit === val
                    ? 'bg-[#F59E0B] text-slate-950'
                    : 'text-slate-400 hover:text-white'
                }`}
              >
                İlk {val}
              </button>
            ))}
            {sortedPlayers.length > 10 && (
              <button
                type="button"
                onClick={() => setLimit(sortedPlayers.length)}
                className={`rounded-lg px-3 py-1 text-xs font-bold transition ${
                  limit > 10
                    ? 'bg-[#F59E0B] text-slate-950'
                    : 'text-slate-400 hover:text-white'
                }`}
              >
                Tümü ({sortedPlayers.length})
              </button>
            )}
          </div>
        </div>

        {visiblePlayers.length === 0 ? (
          <p className="py-8 text-center text-sm text-slate-400">
            Henüz puan kazanan katılımcı yok.
          </p>
        ) : (
          <div className="space-y-2.5">
            {visiblePlayers.map((p, idx) => {
              const rank = idx + 1;
              const isMe = p.id === playerId;
              const rankStyle =
                rank === 1
                  ? 'bg-[#F59E0B] text-slate-950'
                  : rank === 2
                  ? 'bg-slate-200 text-slate-950'
                  : rank === 3
                  ? 'bg-amber-700 text-white'
                  : 'bg-white/10 text-slate-300';

              return (
                <div
                  key={p.id}
                  className={`animate-pop-in flex items-center justify-between gap-3 rounded-2xl border px-3.5 py-3 transition ${
                    isMe
                      ? 'border-[#22C55E]/50 bg-[#22C55E]/12'
                      : rank === 1
                      ? 'border-[#F59E0B]/40 bg-[#F59E0B]/10'
                      : 'border-white/10 bg-[#0D1016]'
                  }`}
                >
                  <div className="flex min-w-0 items-center gap-3">
                    <span
                      className={`flex h-9 w-9 shrink-0 items-center justify-center rounded-xl font-mono text-sm font-extrabold ${rankStyle}`}
                    >
                      {rank === 1 ? <Crown className="h-4 w-4" /> : rank}
                    </span>

                    <span
                      className="hidden h-9 w-9 shrink-0 items-center justify-center rounded-xl text-xs font-extrabold text-slate-950 sm:flex"
                      style={{ backgroundColor: p.avatarColor || '#F59E0B' }}
                    >
                      {getInitials(p.name)}
                    </span>

                    <div className="min-w-0">
                      <div className="flex items-center gap-2">
                        <p className="truncate text-sm font-extrabold text-white sm:text-base">
                          {p.name}
                        </p>
                        {isMe && (
                          <span className="rounded bg-[#22C55E] px-1.5 py-0.5 text-[10px] font-extrabold text-slate-950">
                            Sen
                          </span>
                        )}
                        {p.streak >= 2 && (
                          <span className="inline-flex items-center gap-0.5 rounded-md bg-[#EF4444]/20 px-1.5 py-0.5 font-mono text-[10px] font-bold text-[#FCA5A5]">
                            <Flame className="h-3 w-3 text-[#EF4444]" />
                            {p.streak}x
                          </span>
                        )}
                      </div>
                      <p className="text-xs text-slate-400">
                        {p.correctCount || 0} doğru cevap
                      </p>
                    </div>
                  </div>

                  <div className="shrink-0 text-right">
                    <p className="font-mono text-base font-extrabold text-white sm:text-lg">
                      {(p.score || 0).toLocaleString('tr-TR')}
                    </p>
                    {p.lastQuestionIndex === qIndex && p.lastDelta > 0 && (
                      <p className="font-mono text-xs font-bold text-[#22C55E]">
                        +{p.lastDelta}
                      </p>
                    )}
                  </div>
                </div>
              );
            })}
          </div>
        )}

        {!isHost && (
          <p className="mt-5 text-center text-xs font-medium text-slate-400">
            Oda kurucusu sonraki soruyu açtığında ekran otomatik güncellenecek...
          </p>
        )}
      </section>

      {/* Mobil Sabit Alt Host Kontrol Çubuğu */}
      {isHost && (
        <div className="safe-bottom fixed inset-x-0 bottom-0 z-20 border-t border-white/14 bg-[#0B0D11]/95 px-3.5 pt-2.5 backdrop-blur-md sm:hidden">
          <div className="grid grid-cols-2 gap-2">
            {!isLastQuestion ? (
              <button
                id="mobile-leaderboard-next-btn"
                type="button"
                onClick={onNextQuestion}
                className="inline-flex min-h-[48px] items-center justify-center gap-1.5 rounded-2xl bg-[#22C55E] px-3 py-3 text-xs font-extrabold text-slate-950 shadow-lg shadow-[#22C55E]/20 transition active:scale-[0.98]"
              >
                <span className="truncate">Sonraki Soru</span>
                <ArrowRight className="h-4 w-4 shrink-0" />
              </button>
            ) : (
              <button
                id="mobile-leaderboard-finish-btn"
                type="button"
                onClick={onFinishGame}
                className="inline-flex min-h-[48px] items-center justify-center gap-1.5 rounded-2xl bg-[#F59E0B] px-3 py-3 text-xs font-extrabold text-slate-950 shadow-lg shadow-[#F59E0B]/20 transition active:scale-[0.98]"
              >
                <Trophy className="h-4 w-4 shrink-0" />
                <span className="truncate">Final Podyumu</span>
              </button>
            )}

            <button
              id="mobile-leaderboard-end-btn"
              type="button"
              onClick={onFinishGame}
              className="inline-flex min-h-[48px] items-center justify-center gap-1.5 rounded-2xl border border-[#EF4444]/40 bg-[#EF4444]/12 px-3 py-3 text-xs font-bold text-[#FCA5A5] transition active:scale-[0.98]"
            >
              <Flag className="h-4 w-4 shrink-0" />
              Yarışmayı Bitir
            </button>
          </div>
        </div>
      )}
    </main>
  );
}
