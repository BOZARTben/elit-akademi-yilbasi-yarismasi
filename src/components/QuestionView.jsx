import React, { useEffect, useMemo, useRef, useState } from 'react';
import {
  Clock,
  CheckCircle2,
  XCircle,
  Lock,
  Users,
  BarChart3,
  ArrowRight,
  Flag,
  Sparkles,
  Flame,
  Eye,
  Lightbulb,
} from 'lucide-react';
import { OPTION_THEMES, getCategoryStyle } from '../data/defaultQuestions';
import { getSyncedNow, scheduleDemoBotAnswers } from '../services/roomService';
import {
  playClickSound,
  playCorrectSound,
  playRevealSound,
  playTickSound,
  playWrongSound,
} from '../utils/sound';

export default function QuestionView({
  room,
  isHost,
  playerId,
  onSubmitAnswer,
  onRevealQuestion,
  onShowLeaderboard,
  onNextQuestion,
  onFinishGame,
}) {
  const qIndex = room.currentQuestionIndex || 0;
  const questions = room.questions || [];
  const question = questions[qIndex];
  const isLastQuestion = qIndex >= questions.length - 1;
  const durationSec = Number(
    room.activeQuestionDuration || question?.duration || room.questionDuration || 15
  );
  const totalMs = durationSec * 1000;
  const revealed = Boolean(room.questionReveal);

  const [remainingMs, setRemainingMs] = useState(totalMs);
  const [localSelected, setLocalSelected] = useState(null);
  const [submitting, setSubmitting] = useState(false);

  const autoRevealTriggeredRef = useRef(-1);
  const lastTickSecRef = useRef(-1);
  const prevRevealedRef = useRef(revealed);

  const playersList = useMemo(() => Object.values(room.players || {}), [room.players]);
  const currentAnswersMap = useMemo(
    () => (room.answers && room.answers[qIndex]) || {},
    [room.answers, qIndex]
  );

  // Sadece aktif (odadaki) oyuncuların cevaplarını say
  const activePlayerIds = useMemo(() => new Set(playersList.map((p) => p.id)), [playersList]);
  const activeAnswers = useMemo(
    () =>
      Object.entries(currentAnswersMap)
        .filter(([pid]) => activePlayerIds.has(pid))
        .map(([, ans]) => ans),
    [currentAnswersMap, activePlayerIds]
  );

  const answeredCount = activeAnswers.length;
  const totalPlayers = playersList.length;
  const myServerAnswer = currentAnswersMap[playerId] || null;
  const myChoice = myServerAnswer ? myServerAnswer.optionIndex : localSelected;
  const hasLockedAnswer = myChoice !== null && myChoice !== undefined;

  // Yeni soruya geçildiğinde yerel seçimleri sıfırla
  useEffect(() => {
    setLocalSelected(null);
    setSubmitting(false);
    lastTickSecRef.current = -1;
    autoRevealTriggeredRef.current = -1;
    prevRevealedRef.current = Boolean(room.questionReveal);
  }, [qIndex, room.questionStartedAt]);

  // Yerel Test Modunda (bot varsa) otomatik bot cevaplarını planla
  useEffect(() => {
    if (!isHost || revealed) return undefined;
    return scheduleDemoBotAnswers(room.roomCode, qIndex, room);
  }, [isHost, revealed, room.roomCode, qIndex, room.questionStartedAt]);

  // Geri sayım zamanlayıcısı (senkronize sunucu zamanına göre)
  useEffect(() => {
    if (revealed) {
      setRemainingMs(0);
      return undefined;
    }

    const updateTimer = () => {
      const startedAt = Number(room.questionStartedAt || getSyncedNow());
      const elapsed = Math.max(0, getSyncedNow() - startedAt);
      const nextRem = Math.max(0, totalMs - elapsed);
      setRemainingMs(nextRem);

      const secLeft = Math.ceil(nextRem / 1000);
      if (secLeft > 0 && secLeft <= 3 && secLeft !== lastTickSecRef.current) {
        lastTickSecRef.current = secLeft;
        playTickSound(secLeft === 1);
      }

      // Süre sıfırlandığında kurucu otomatik cevap açıklama ekranına geçirir
      if (nextRem <= 0 && isHost && autoRevealTriggeredRef.current !== qIndex) {
        autoRevealTriggeredRef.current = qIndex;
        onRevealQuestion();
      }
    };

    updateTimer();
    const intervalId = window.setInterval(updateTimer, 80);
    return () => window.clearInterval(intervalId);
  }, [revealed, room.questionStartedAt, totalMs, isHost, qIndex, onRevealQuestion]);

  // Tüm oyuncular cevapladığında otomatik olarak cevap açıklama ekranına geç
  useEffect(() => {
    if (!isHost || revealed) return undefined;
    if (totalPlayers > 0 && answeredCount >= totalPlayers && autoRevealTriggeredRef.current !== qIndex) {
      autoRevealTriggeredRef.current = qIndex;
      const timeoutId = window.setTimeout(() => {
        onRevealQuestion();
      }, 360);
      return () => window.clearTimeout(timeoutId);
    }
    return undefined;
  }, [isHost, revealed, totalPlayers, answeredCount, qIndex, onRevealQuestion]);

  // Cevap açıldığında ses geri bildirimi
  useEffect(() => {
    if (revealed && !prevRevealedRef.current) {
      if (isHost) {
        playRevealSound();
      } else if (myServerAnswer?.isCorrect) {
        playCorrectSound();
      } else {
        playWrongSound();
      }
    }
    prevRevealedRef.current = revealed;
  }, [revealed, isHost, myServerAnswer]);

  // Şık dağılım istatistikleri
  const optionStats = useMemo(() => {
    const counts = [0, 0, 0, 0];
    activeAnswers.forEach((ans) => {
      const idx = Number(ans.optionIndex);
      if (idx >= 0 && idx < 4) counts[idx] += 1;
    });
    const total = activeAnswers.length;
    return counts.map((count) => ({
      count,
      percent: total > 0 ? Math.round((count / total) * 100) : 0,
    }));
  }, [activeAnswers]);

  // Oyuncunun anlık sıralaması
  const myRank = useMemo(() => {
    if (isHost) return null;
    const sorted = [...playersList].sort((a, b) => (b.score || 0) - (a.score || 0));
    const idx = sorted.findIndex((p) => p.id === playerId);
    return idx >= 0 ? idx + 1 : null;
  }, [playersList, playerId, isHost]);

  const myPlayer = room.players?.[playerId];

  if (!question) {
    return (
      <main className="relative z-10 mx-auto max-w-3xl px-4 py-12 text-center">
        <p className="text-slate-300">Soru yükleniyor...</p>
      </main>
    );
  }

  const secondsLeft = Math.ceil(remainingMs / 1000);
  const progressPct = revealed ? 0 : Math.max(0, Math.min(100, (remainingMs / totalMs) * 100));
  const timerColor =
    secondsLeft <= 4
      ? 'text-[#EF4444]'
      : secondsLeft <= 8
      ? 'text-[#F59E0B]'
      : 'text-[#22C55E]';
  const barColor =
    secondsLeft <= 4
      ? 'bg-[#EF4444]'
      : secondsLeft <= 8
      ? 'bg-[#F59E0B]'
      : 'bg-[#22C55E]';

  const handleSelectOption = async (optionIdx) => {
    if (isHost || revealed || hasLockedAnswer || submitting || remainingMs <= 0) return;
    setLocalSelected(optionIdx);
    setSubmitting(true);
    playClickSound();
    try {
      await onSubmitAnswer(qIndex, optionIdx);
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <main
      className={`relative z-10 mx-auto max-w-5xl px-3 pt-3 sm:px-6 sm:py-7 ${
        isHost ? 'pb-36 sm:pb-8' : 'safe-bottom pb-8'
      }`}
    >
      {/* Üst Bilgi Şeridi: Soru Numarası, Kategori, Geri Sayım ve Cevaplayan Sayısı */}
      <div className="mb-3 flex flex-wrap items-center justify-between gap-2 sm:mb-4">
        <div className="flex flex-wrap items-center gap-1.5 sm:gap-2">
          <span className="rounded-xl border border-white/15 bg-[#141822] px-2.5 py-1.5 font-mono text-xs font-extrabold text-white sm:px-3 sm:text-sm">
            Soru {qIndex + 1} / {questions.length}
          </span>
          <span
            className={`max-w-[175px] truncate rounded-xl border px-2.5 py-1.5 text-xs font-bold sm:max-w-none sm:px-3 ${getCategoryStyle(
              question.category
            )}`}
          >
            {question.category}
          </span>
        </div>

        <div className="flex items-center gap-2">
          {/* Canlı Cevaplama Sayacı */}
          <div className="inline-flex items-center gap-1.5 rounded-xl border border-white/12 bg-[#141822] px-2.5 py-1.5 text-xs font-bold text-slate-200 sm:px-3">
            <Users className="h-3.5 w-3.5 text-[#F59E0B]" />
            <span className="font-mono">
              {answeredCount}/{totalPlayers}
            </span>
            <span className="hidden text-slate-400 sm:inline">Cevapladı</span>
          </div>

          {/* Geri Sayım Sayacı */}
          <div
            className={`inline-flex min-w-[66px] items-center justify-center gap-1 rounded-xl border bg-[#141822] px-2.5 py-1.5 font-mono text-base font-extrabold sm:min-w-[74px] sm:gap-1.5 sm:px-3 sm:text-lg ${
              revealed
                ? 'border-white/15 text-slate-400'
                : secondsLeft <= 4
                ? 'animate-pulse border-[#EF4444]/60 text-[#EF4444]'
                : 'border-white/15 ' + timerColor
            }`}
          >
            <Clock className="h-4 w-4 shrink-0" />
            <span>{revealed ? '0' : secondsLeft}s</span>
          </div>
        </div>
      </div>

      {/* Akıcı Zaman Çubuğu */}
      <div className="mb-4 h-2.5 w-full overflow-hidden rounded-full bg-white/10 sm:mb-5">
        <div
          className={`h-full rounded-full transition-[width] duration-100 ease-linear ${barColor}`}
          style={{ width: `${progressPct}%` }}
        />
      </div>

      {/* Soru Kartı */}
      <section className="notebook-card mb-4 rounded-3xl border border-white/14 px-4 py-5 sm:mb-5 sm:p-8">
        <h1 className="text-center text-lg font-extrabold leading-snug tracking-tight text-white sm:text-3xl sm:leading-tight">
          {question.text}
        </h1>
      </section>

      {/* OYUNCU GERİ BİLDİRİM BANNERI (Kilitli Bekleme veya Doğru/Yanlış Sonucu) */}
      {!isHost && !revealed && hasLockedAnswer && (
        <div className="animate-pop-in mb-4 flex items-center justify-center gap-2 rounded-2xl border border-[#F59E0B]/40 bg-[#F59E0B]/12 px-3.5 py-3 text-center text-xs font-bold text-[#FDE68A] sm:mb-5 sm:text-sm">
          <Lock className="h-4 w-4 shrink-0 text-[#F59E0B]" />
          <span>
            {OPTION_THEMES[myChoice]?.letter} şıkkı kilitlendi! Süre bitiminde sonuç açıklanacak...
          </span>
        </div>
      )}

      {!isHost && !revealed && !hasLockedAnswer && remainingMs <= 0 && (
        <div className="animate-pop-in mb-4 flex items-center justify-center gap-2 rounded-2xl border border-[#EF4444]/40 bg-[#EF4444]/12 px-4 py-3 text-sm font-bold text-[#FCA5A5] sm:mb-5">
          <Clock className="h-4 w-4" />
          Süre doldu! Sonuçlar hesaplanıyor...
        </div>
      )}

      {!isHost && revealed && (
        <div
          className={`animate-pop-in mb-4 rounded-3xl border p-4 sm:mb-5 sm:p-5 ${
            myServerAnswer?.isCorrect
              ? 'border-[#22C55E]/50 bg-[#22C55E]/15'
              : 'border-[#EF4444]/50 bg-[#EF4444]/15'
          }`}
        >
          <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
            <div className="flex items-center gap-3">
              {myServerAnswer?.isCorrect ? (
                <CheckCircle2 className="h-8 w-8 shrink-0 text-[#22C55E] sm:h-9 sm:w-9" />
              ) : (
                <XCircle className="h-8 w-8 shrink-0 text-[#EF4444] sm:h-9 sm:w-9" />
              )}
              <div className="min-w-0">
                <p className="text-base font-extrabold text-white sm:text-xl">
                  {myServerAnswer?.isCorrect
                    ? `Harika! +${myServerAnswer.pointsEarned} Puan`
                    : myServerAnswer
                    ? 'Yanlış Cevap!'
                    : 'Süre Doldu! Cevap Verilmedi'}
                </p>
                {myServerAnswer?.isCorrect ? (
                  <p className="text-xs font-semibold text-[#86EFAC]">
                    500 taban + {myServerAnswer.speedBonus} hız bonusu
                    {myPlayer?.streak >= 2 ? ` • ${myPlayer.streak}x Seri!` : ''}
                  </p>
                ) : (
                  <p className="text-xs font-semibold text-[#FCA5A5]">
                    Doğru cevap: {OPTION_THEMES[question.correctIndex]?.letter} —{' '}
                    {question.options[question.correctIndex]}
                  </p>
                )}
              </div>
            </div>

            <div className="flex items-center justify-between gap-2 sm:justify-end">
              {myPlayer?.streak >= 2 && (
                <span className="inline-flex items-center gap-1 rounded-xl border border-[#F59E0B]/40 bg-[#F59E0B]/20 px-2.5 py-1.5 font-mono text-xs font-extrabold text-[#FDE68A]">
                  <Flame className="h-3.5 w-3.5 text-[#F59E0B]" />
                  {myPlayer.streak}x
                </span>
              )}
              <div className="rounded-xl border border-white/15 bg-black/30 px-3 py-1.5 text-right">
                <p className="text-[10px] font-bold uppercase text-slate-400">
                  Toplam {myRank ? `• #${myRank}` : ''}
                </p>
                <p className="font-mono text-sm font-extrabold text-white">
                  {(myPlayer?.score || 0).toLocaleString('tr-TR')} pt
                </p>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* A, B, C, D ŞIKLARI (Dokunmatik Mobil Öncelikli Büyük Butonlar) */}
      <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-2 sm:gap-4">
        {question.options.map((optText, idx) => {
          const theme = OPTION_THEMES[idx];
          const isCorrect = Number(question.correctIndex) === idx;
          const isMyPick = myChoice === idx;
          const stat = optionStats[idx];

          let cardClass =
            'border-white/14 bg-[#141822]/95 hover:border-white/30 active:scale-[0.975]';

          if (!revealed) {
            if (isMyPick) {
              cardClass =
                'border-[#F59E0B] bg-[#F59E0B]/15 ring-2 ring-[#F59E0B]/40 scale-[1.01]';
            } else if (hasLockedAnswer && !isHost) {
              cardClass = 'border-white/8 bg-[#10131B]/65 opacity-55';
            }
          } else {
            if (isCorrect) {
              cardClass =
                'border-[#22C55E] bg-[#22C55E]/18 ring-2 ring-[#22C55E]/40';
            } else if (isMyPick && !isCorrect) {
              cardClass = 'border-[#EF4444] bg-[#EF4444]/16 opacity-90';
            } else {
              cardClass = 'border-white/8 bg-[#10131B]/60 opacity-50';
            }
          }

          const clickable = !isHost && !revealed && !hasLockedAnswer && remainingMs > 0;

          return (
            <button
              key={theme.letter}
              id={`option-btn-${theme.letter}`}
              type="button"
              disabled={!clickable}
              onClick={() => handleSelectOption(idx)}
              className={`relative overflow-hidden rounded-2xl border px-3.5 py-3.5 text-left transition-all duration-150 sm:p-5 ${cardClass} ${
                clickable ? 'cursor-pointer' : 'cursor-default'
              }`}
            >
              {/* Cevap Açılınca Şık Yüzde Arka Plan Barı */}
              {revealed && (
                <div
                  className={`pointer-events-none absolute inset-y-0 left-0 transition-all duration-500 ${
                    isCorrect ? 'bg-[#22C55E]/18' : 'bg-white/[0.05]'
                  }`}
                  style={{ width: `${stat.percent}%` }}
                />
              )}

              <div className="relative z-10 flex min-h-[54px] items-center justify-between gap-3">
                <div className="flex min-w-0 items-center gap-3 sm:gap-3.5">
                  <span
                    className={`flex h-11 w-11 shrink-0 items-center justify-center rounded-xl font-mono text-lg font-extrabold shadow-sm ${
                      revealed && isCorrect
                        ? 'bg-[#22C55E] text-slate-950'
                        : `${theme.bgClass} text-slate-950`
                    }`}
                  >
                    {theme.letter}
                  </span>
                  <span className="text-[15px] font-bold leading-snug text-white sm:text-lg">
                    {optText}
                  </span>
                </div>

                {/* Sağ İkonlar: Kilit, Doğru/Yanlış veya Yüzde */}
                <div className="flex shrink-0 items-center gap-1.5 sm:gap-2">
                  {!revealed && isMyPick && (
                    <span className="inline-flex items-center gap-1 rounded-lg bg-[#F59E0B] px-2 py-1 text-[11px] font-extrabold text-slate-950">
                      <Lock className="h-3 w-3" />
                      Seçildi
                    </span>
                  )}

                  {revealed && (
                    <div className="flex items-center gap-1.5 sm:gap-2">
                      <div className="text-right">
                        <p className="font-mono text-sm font-extrabold text-white">
                          %{stat.percent}
                        </p>
                        <p className="text-[10px] font-semibold text-slate-400">
                          {stat.count} kişi
                        </p>
                      </div>
                      {isCorrect && (
                        <CheckCircle2 className="h-5 w-5 text-[#22C55E] sm:h-6 sm:w-6" />
                      )}
                      {!isCorrect && isMyPick && (
                        <XCircle className="h-5 w-5 text-[#EF4444] sm:h-6 sm:w-6" />
                      )}
                    </div>
                  )}
                </div>
              </div>
            </button>
          );
        })}
      </div>

      {/* Cevap Açıklaması Kutusu (Reveal Edildiğinde) */}
      {revealed && question.explanation && (
        <div className="animate-pop-in mt-4 flex items-start gap-3 rounded-2xl border border-[#F59E0B]/30 bg-[#141822]/95 p-4 sm:mt-5">
          <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-[#F59E0B]/15 text-[#F59E0B]">
            <Lightbulb className="h-5 w-5" />
          </div>
          <div className="min-w-0">
            <p className="text-xs font-extrabold uppercase tracking-wider text-[#F59E0B]">
              Cevap Açıklaması
            </p>
            <p className="mt-0.5 text-sm leading-relaxed text-slate-200">
              {question.explanation}
            </p>
          </div>
        </div>
      )}

      {/* ODA KURUCUSU (HOST) AKIŞ KONTROL ÇUBUĞU (Mobilde sabit alt çubuk, masaüstünde kart) */}
      {isHost && (
        <section className="safe-bottom fixed inset-x-0 bottom-0 z-20 border-t border-white/14 bg-[#0B0D11]/95 px-3.5 pt-3 backdrop-blur-md sm:static sm:mt-6 sm:rounded-3xl sm:border sm:bg-[#12161E]/90 sm:p-5">
          <div className="mx-auto flex max-w-5xl flex-col gap-2.5 sm:flex-row sm:flex-wrap sm:items-center sm:justify-between sm:gap-3">
            <div className="hidden items-center gap-2 text-xs font-bold text-slate-300 sm:flex">
              <Sparkles className="h-4 w-4 text-[#F59E0B]" />
              <span>
                {revealed
                  ? 'Cevap açıklandı — sonraki adımı seçin:'
                  : 'Oyun akışı kontrolü sizde:'}
              </span>
            </div>

            <div className="grid grid-cols-2 gap-2 sm:flex sm:flex-wrap sm:items-center sm:gap-2.5">
              {!revealed ? (
                <button
                  id="host-reveal-now-btn"
                  type="button"
                  onClick={onRevealQuestion}
                  className="inline-flex min-h-[46px] items-center justify-center gap-1.5 rounded-xl bg-[#F59E0B] px-3 py-2.5 text-xs font-extrabold text-slate-950 transition hover:bg-[#D97706] active:scale-[0.98] sm:gap-2 sm:px-4 sm:text-sm"
                >
                  <Eye className="h-4 w-4 shrink-0" />
                  <span className="truncate">Cevabı Aç</span>
                </button>
              ) : (
                <>
                  <button
                    id="show-leaderboard-btn"
                    type="button"
                    onClick={onShowLeaderboard}
                    className="inline-flex min-h-[46px] items-center justify-center gap-1.5 rounded-xl bg-[#F59E0B] px-3 py-2.5 text-xs font-extrabold text-slate-950 shadow-lg shadow-[#F59E0B]/15 transition hover:bg-[#D97706] active:scale-[0.98] sm:gap-2 sm:px-4 sm:py-3 sm:text-sm"
                  >
                    <BarChart3 className="h-4 w-4 shrink-0" />
                    <span className="truncate">Ara Sıralama</span>
                  </button>

                  {!isLastQuestion ? (
                    <button
                      id="next-question-btn"
                      type="button"
                      onClick={onNextQuestion}
                      className="inline-flex min-h-[46px] items-center justify-center gap-1.5 rounded-xl bg-[#22C55E] px-3 py-2.5 text-xs font-extrabold text-slate-950 shadow-lg shadow-[#22C55E]/15 transition hover:bg-[#16A34A] active:scale-[0.98] sm:gap-2 sm:px-5 sm:py-3 sm:text-sm"
                    >
                      <span className="truncate">Sonraki Soru</span>
                      <ArrowRight className="h-4 w-4 shrink-0" />
                    </button>
                  ) : (
                    <button
                      id="finish-podium-btn"
                      type="button"
                      onClick={onFinishGame}
                      className="inline-flex min-h-[46px] items-center justify-center gap-1.5 rounded-xl bg-[#22C55E] px-3 py-2.5 text-xs font-extrabold text-slate-950 shadow-lg shadow-[#22C55E]/15 transition hover:bg-[#16A34A] active:scale-[0.98] sm:gap-2 sm:px-5 sm:py-3 sm:text-sm"
                    >
                      <span className="truncate">Podyumu Aç</span>
                      <ArrowRight className="h-4 w-4 shrink-0" />
                    </button>
                  )}
                </>
              )}

              <button
                id="host-finish-quiz-btn"
                type="button"
                onClick={onFinishGame}
                className={`inline-flex min-h-[44px] items-center justify-center gap-1.5 rounded-xl border border-[#EF4444]/40 bg-[#EF4444]/12 px-3 py-2 text-xs font-bold text-[#FCA5A5] transition hover:bg-[#EF4444] hover:text-white active:scale-[0.98] sm:py-3 sm:text-sm ${
                  revealed ? 'col-span-2 sm:col-span-1' : ''
                }`}
              >
                <Flag className="h-4 w-4 shrink-0" />
                Yarışmayı Bitir
              </button>
            </div>
          </div>
        </section>
      )}
    </main>
  );
}
