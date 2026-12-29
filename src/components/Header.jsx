import React, { useState } from 'react';
import {
  Sparkles,
  Volume2,
  VolumeX,
  LogOut,
  Copy,
  Check,
  Crown,
} from 'lucide-react';
import { isSoundMuted, setSoundMuted } from '../utils/sound';

export default function Header({
  roomCode,
  isHost,
  playerName,
  onLeaveRoom,
}) {
  const [muted, setMuted] = useState(isSoundMuted());
  const [copiedCode, setCopiedCode] = useState(false);

  const handleToggleMute = () => {
    const next = !muted;
    setMuted(next);
    setSoundMuted(next);
  };

  const handleCopyCode = async () => {
    if (!roomCode) return;
    try {
      await navigator.clipboard.writeText(roomCode);
      setCopiedCode(true);
      window.setTimeout(() => setCopiedCode(false), 1600);
    } catch {
      // clipboard fallback ignored
    }
  };

  return (
    <header className="safe-top sticky top-0 z-30 border-b border-white/10 bg-[#0B0D11]/90 backdrop-blur-md">
      <div className="mx-auto flex max-w-5xl items-center justify-between gap-2 px-3 py-2 sm:px-6 sm:py-3">
        {/* Elit Akademi • Yılbaşı Özel Rozeti (mobilde kompakt, taşmasız) */}
        <div className="flex min-w-0 shrink items-center">
          <div className="flex min-w-0 items-center gap-2 rounded-xl border border-[#F59E0B]/35 bg-[#161B24] px-2.5 py-1.5 shadow-sm sm:px-3">
            <span className="flex h-6 w-6 shrink-0 items-center justify-center rounded-lg bg-[#EF4444] text-white">
              <Sparkles className="h-3.5 w-3.5" />
            </span>
            <div className="flex min-w-0 flex-col leading-none sm:flex-row sm:items-center">
              <span className="truncate text-[11px] font-extrabold tracking-tight text-white sm:text-sm">
                Elit Akademi
              </span>
              <span className="hidden text-[#F59E0B] sm:mx-1.5 sm:inline">•</span>
              <span className="mt-0.5 truncate text-[10px] font-extrabold text-[#F59E0B] sm:mt-0 sm:text-sm">
                Yılbaşı Özel
              </span>
            </div>
          </div>
        </div>

        {/* Sağ Aksiyonlar */}
        <div className="flex shrink-0 items-center gap-1.5 sm:gap-2">
          {roomCode && (
            <button
              type="button"
              onClick={handleCopyCode}
              title="Oda kodunu kopyala"
              className="inline-flex h-8 items-center gap-1 rounded-xl border border-white/15 bg-[#161B24] px-2 font-mono text-[11px] font-extrabold text-white transition hover:border-[#F59E0B]/50 sm:h-9 sm:gap-1.5 sm:px-3 sm:text-xs"
            >
              {isHost && <Crown className="h-3 w-3 shrink-0 text-[#F59E0B] sm:h-3.5 sm:w-3.5" />}
              <span className="tracking-wider sm:tracking-widest">{roomCode}</span>
              {copiedCode ? (
                <Check className="h-3 w-3 shrink-0 text-[#22C55E] sm:h-3.5 sm:w-3.5" />
              ) : (
                <Copy className="h-3 w-3 shrink-0 text-slate-400" />
              )}
            </button>
          )}

          {roomCode && !isHost && playerName && (
            <span className="hidden max-w-[130px] truncate rounded-xl border border-white/10 bg-white/5 px-2.5 py-1.5 text-xs font-semibold text-slate-200 md:inline-block">
              {playerName}
            </span>
          )}

          <button
            id="toggle-sound-btn"
            type="button"
            onClick={handleToggleMute}
            aria-label={muted ? 'Sesi aç' : 'Sesi kapat'}
            title={muted ? 'Sesi aç' : 'Sesi kapat'}
            className="flex h-8 w-8 items-center justify-center rounded-xl border border-white/12 bg-[#161B24] text-slate-300 transition hover:border-white/25 hover:text-white active:scale-95 sm:h-9 sm:w-9"
          >
            {muted ? <VolumeX className="h-4 w-4 text-slate-500" /> : <Volume2 className="h-4 w-4 text-[#22C55E]" />}
          </button>

          {roomCode && onLeaveRoom && (
            <button
              id="leave-room-btn"
              type="button"
              onClick={onLeaveRoom}
              title="Odadan ayrıl"
              className="inline-flex h-8 items-center gap-1.5 rounded-xl border border-[#EF4444]/35 bg-[#EF4444]/10 px-2 text-xs font-bold text-[#FCA5A5] transition hover:bg-[#EF4444]/20 active:scale-95 sm:h-9 sm:px-3"
            >
              <LogOut className="h-3.5 w-3.5" />
              <span className="hidden sm:inline">Çıkış</span>
            </button>
          )}
        </div>
      </div>
    </header>
  );
}
