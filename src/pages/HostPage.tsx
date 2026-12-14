import { useEffect, useRef, useState } from 'react';
import confetti from 'canvas-confetti';
import QRCode from 'qrcode';
import { AnimatePresence, motion } from 'motion/react';
import {
  ArrowCounterClockwise,
  ArrowLeft,
  DownloadSimple,
  Play,
  SpeakerHigh,
  SpeakerSlash,
  UploadSimple,
  X,
} from '@phosphor-icons/react';
import { STADIUM_EVENTS_META } from '@shared/constants';
import type { RaceEvent, RoomPublicState } from '@shared/types';
import { CharacterAvatar } from '../components/CharacterAvatar';
import { LiveLeaderboard } from '../components/LiveLeaderboard';
import { PodiumView } from '../components/PodiumView';
import { getEventVisual, playEventSound } from '../utils/eventVisuals';
import { getSocket } from '../utils/socket';
import { sfx } from '../utils/sound';

function formatClock(ms: number): string {
  const totalSec = Math.max(0, Math.ceil(ms / 1000));
  const min = Math.floor(totalSec / 60);
  const sec = totalSec % 60;
  return `${String(min).padStart(2, '0')}:${String(sec).padStart(2, '0')}`;
}

export function HostPage({ onBackHome }: { onBackHome: () => void }) {
  const [room, setRoom] = useState<RoomPublicState | null>(null);
  const [hostToken, setHostToken] = useState<string>('');
  const [qrDataUrl, setQrDataUrl] = useState<string>('');
  const [joinUrl, setJoinUrl] = useState<string>('');
  const [csvFeedback, setCsvFeedback] = useState<{ ok: boolean; text: string } | null>(null);
  const [muted, setMuted] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [spotlightEvent, setSpotlightEvent] = useState<RaceEvent | null>(null);
  const [customMinutes, setCustomMinutes] = useState('6');

  const lastSeenEventId = useRef<string | null>(null);
  const spotlightTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const prevPhaseRef = useRef<string | null>(null);
  const fileInputRef = useRef<HTMLInputElement | null>(null);
  const isEditingDurationRef = useRef(false);

  useEffect(() => {
    const socket = getSocket();

    const initRoom = () => {
      const savedPin = sessionStorage.getItem('derby_host_pin');
      const savedToken = sessionStorage.getItem('derby_host_token');

      if (savedPin && savedToken) {
        socket.emit(
          'host:rejoin',
          { pin: savedPin, hostToken: savedToken },
          (res: { ok: boolean; state?: RoomPublicState }) => {
            if (res.ok && res.state) {
              setHostToken(savedToken);
              setRoom(res.state);
            } else {
              createFreshRoom();
            }
          }
        );
      } else {
        createFreshRoom();
      }
    };

    const createFreshRoom = () => {
      socket.emit(
        'host:create_room',
        {},
        (res: { ok: boolean; pin: string; hostToken: string; state: RoomPublicState }) => {
          if (res.ok) {
            sessionStorage.setItem('derby_host_pin', res.pin);
            sessionStorage.setItem('derby_host_token', res.hostToken);
            setHostToken(res.hostToken);
            setRoom(res.state);
          }
        }
      );
    };

    const onRoomState = (state: RoomPublicState) => {
      setRoom(state);
    };

    socket.on('room:state', onRoomState);
    if (socket.connected) {
      initRoom();
    } else {
      socket.once('connect', initRoom);
    }

    return () => {
      socket.off('room:state', onRoomState);
      socket.off('connect', initRoom);
    };
  }, []);

  useEffect(() => {
    if (!room?.pin) return;
    let active = true;

    const buildQr = async () => {
      let hostWithPort = window.location.host;
      const isLocal =
        window.location.hostname === 'localhost' || window.location.hostname === '127.0.0.1';

      if (isLocal) {
        try {
          const res = await fetch('/api/network-info');
          const data = (await res.json()) as { lanIps?: string[] };
          if (data.lanIps && data.lanIps.length > 0) {
            const portPart = window.location.port ? `:${window.location.port}` : '';
            hostWithPort = `${data.lanIps[0]}${portPart}`;
          }
        } catch {
          // fallback to current host
        }
      }

      const url = `${window.location.protocol}//${hostWithPort}/play?pin=${room.pin}`;
      const qr = await QRCode.toDataURL(url, {
        width: 240,
        margin: 1,
        color: { dark: '#1e1b4b', light: '#ffffff' },
      });
      if (active) {
        setJoinUrl(url);
        setQrDataUrl(qr);
      }
    };

    void buildQr();
    return () => {
      active = false;
    };
  }, [room?.pin]);

  useEffect(() => {
    if (!room?.durationMs || isEditingDurationRef.current) return;
    const mins = Math.max(1, Math.round(room.durationMs / 60000));
    setCustomMinutes(String(mins));
  }, [room?.durationMs]);

  useEffect(() => {
    if (!room) return;
    if (prevPhaseRef.current === 'COUNTDOWN' && room.phase === 'RACING') {
      sfx.playStartBell();
    }
    prevPhaseRef.current = room.phase;

    const newest = room.recentEvents[0];
    if (newest && newest.id !== lastSeenEventId.current) {
      lastSeenEventId.current = newest.id;
      playEventSound(newest.kind);

      if (newest.spotlight) {
        const visual = getEventVisual(newest.kind, newest.message);
        if (visual.confettiColors) {
          void confetti({
            particleCount: 75,
            spread: 85,
            origin: { y: 0.28 },
            colors: visual.confettiColors,
          });
        }
        setSpotlightEvent(newest);
        if (spotlightTimerRef.current) clearTimeout(spotlightTimerRef.current);
        spotlightTimerRef.current = setTimeout(() => {
          setSpotlightEvent(null);
        }, 3400);
      }
    }
  }, [room]);

  useEffect(() => {
    return () => {
      if (spotlightTimerRef.current) clearTimeout(spotlightTimerRef.current);
    };
  }, []);

  const toggleMute = () => {
    sfx.muted = !muted;
    setMuted(!muted);
  };

  const handleCsvFile = async (file: File) => {
    if (!room) return;
    const text = await file.text();
    const socket = getSocket();
    socket.emit(
      'host:upload_csv',
      { pin: room.pin, hostToken, csvText: text },
      (res: { ok: boolean; count?: number; error?: string; errors?: string[] }) => {
        if (res.ok) {
          const warn = res.errors && res.errors.length > 0 ? ` (${res.errors.length} dòng bỏ qua)` : '';
          setCsvFeedback({
            ok: true,
            text: `Đã nạp ${res.count} câu hỏi từ "${file.name}"${warn}.`,
          });
        } else {
          setCsvFeedback({
            ok: false,
            text: res.error || 'Import CSV thất bại.',
          });
        }
      }
    );
  };

  const resetSampleQuestions = () => {
    if (!room) return;
    getSocket().emit(
      'host:reset_sample_questions',
      { pin: room.pin, hostToken },
      (res: { ok: boolean; count?: number }) => {
        if (res.ok) {
          setCsvFeedback({ ok: true, text: `Đã khôi phục ${res.count} câu hỏi mẫu.` });
        }
      }
    );
  };

  const setDuration = (minutes: number) => {
    if (!room) return;
    const clamped = Math.max(1, Math.min(30, Math.round(minutes)));
    setCustomMinutes(String(clamped));
    getSocket().emit('host:set_duration', {
      pin: room.pin,
      hostToken,
      durationMs: clamped * 60 * 1000,
    });
  };

  const handleCustomMinutesCommit = () => {
    const fallback = room ? Math.max(1, Math.round(room.durationMs / 60000)) : 6;
    const parsed = Number.parseInt(customMinutes, 10);
    if (Number.isNaN(parsed)) {
      setCustomMinutes(String(fallback));
      return;
    }
    setDuration(parsed);
  };

  const handleStart = () => {
    if (!room) return;
    setErrorMsg(null);
    getSocket().emit(
      'host:start_match',
      { pin: room.pin, hostToken },
      (res: { ok: boolean; error?: string }) => {
        if (!res.ok) setErrorMsg(res.error || 'Không thể bắt đầu.');
      }
    );
  };

  const handleFinishEarly = () => {
    if (!room) return;
    getSocket().emit('host:finish_match', { pin: room.pin, hostToken });
  };

  const handleResetRoom = () => {
    if (!room) return;
    lastSeenEventId.current = null;
    getSocket().emit('host:reset_room', { pin: room.pin, hostToken });
  };

  const handleKick = (playerId: string) => {
    if (!room) return;
    getSocket().emit('host:kick_player', { pin: room.pin, hostToken, playerId });
  };

  if (!room) {
    return (
      <div className="min-h-[100dvh] flex items-center justify-center p-6">
        <div className="arcade-card p-8 text-center space-y-3 max-w-sm w-full">
          <div className="w-10 h-10 rounded-full border-4 border-indigo-600 border-t-transparent animate-spin mx-auto" />
          <p className="font-display font-extrabold text-lg text-indigo-950">
            Đang mở phòng...
          </p>
        </div>
      </div>
    );
  }

  if (room.phase === 'FINISHED') {
    return <PodiumView players={room.players} onPlayAgain={handleResetRoom} />;
  }

  // LOBBY SCREEN
  if (room.phase === 'LOBBY') {
    const durationMin = Math.round(room.durationMs / 60000);
    return (
      <div className="min-h-[100dvh] p-4 md:p-8">
        <div className="max-w-7xl mx-auto space-y-6">
          {/* Header */}
          <header className="flex flex-wrap items-center justify-between gap-4">
            <div className="flex items-center gap-3">
              <button
                type="button"
                onClick={onBackHome}
                className="toy-btn inline-flex items-center gap-1.5 px-4 py-2 rounded-2xl bg-white border-2 border-indigo-950 text-xs font-extrabold text-indigo-950 cursor-pointer"
              >
                <ArrowLeft weight="bold" className="w-3.5 h-3.5" />
                Trang chủ
              </button>
              <h1 className="font-display text-2xl md:text-3xl font-extrabold text-white drop-shadow">
                Phòng Chờ Chiếc Nón Kỳ Tích
              </h1>
            </div>

            <button
              type="button"
              onClick={toggleMute}
              className="toy-btn inline-flex items-center gap-2 px-4 py-2 rounded-2xl bg-white border-2 border-indigo-950 font-extrabold text-xs text-indigo-950 cursor-pointer"
            >
              {muted ? (
                <SpeakerSlash weight="bold" className="w-4 h-4 text-slate-500" />
              ) : (
                <SpeakerHigh weight="bold" className="w-4 h-4 text-indigo-700" />
              )}
              {muted ? 'Đang tắt tiếng' : 'Âm thanh: Bật'}
            </button>
          </header>

          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
            {/* Left: Join PIN & QR Ticket */}
            <div className="lg:col-span-5 arcade-card p-6 flex flex-col items-center text-center">
              <span className="px-3.5 py-1 rounded-full bg-amber-400 text-slate-950 font-display text-xs font-extrabold border border-amber-600">
                QUÉT QR ĐỂ VÀO CHƠI
              </span>

              <div className="my-4 p-3 rounded-2xl border-2 border-slate-200 bg-white">
                {qrDataUrl ? (
                  <img src={qrDataUrl} alt="Mã QR vào phòng thi" className="w-48 h-48" />
                ) : (
                  <div className="w-48 h-48 bg-slate-100 animate-pulse rounded-xl" />
                )}
              </div>

              <div className="text-xs font-extrabold text-slate-400 uppercase tracking-widest">
                MÃ PHÒNG PIN
              </div>
              <div className="font-display text-6xl font-extrabold tracking-[0.14em] text-indigo-950 my-1 tabular-nums">
                {room.pin}
              </div>

              {joinUrl && (
                <div className="mt-1 px-3 py-1.5 rounded-xl bg-slate-100 text-[11px] font-mono text-slate-600 break-all max-w-full">
                  {joinUrl}
                </div>
              )}

              <div className="w-full mt-6 pt-5 border-t-2 border-slate-100 text-left space-y-4">
                <div>
                  <div className="flex items-center justify-between mb-2">
                    <span className="text-sm font-extrabold text-slate-900">
                      Bộ câu hỏi ({room.questionCount} câu)
                    </span>
                    <a
                      href="/api/sample-csv"
                      className="inline-flex items-center gap-1 text-xs font-extrabold text-blue-600 hover:underline"
                    >
                      <DownloadSimple weight="bold" className="w-3.5 h-3.5" />
                      Tải CSV mẫu
                    </a>
                  </div>

                  <div className="flex gap-2">
                    <input
                      ref={fileInputRef}
                      type="file"
                      accept=".csv,text/csv"
                      className="hidden"
                      onChange={(e) => {
                        const file = e.target.files?.[0];
                        if (file) void handleCsvFile(file);
                        e.target.value = '';
                      }}
                    />
                    <button
                      type="button"
                      onClick={() => fileInputRef.current?.click()}
                      className="toy-btn flex-1 inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-2xl bg-sky-500 border-2 border-sky-800 text-white text-sm font-extrabold cursor-pointer"
                    >
                      <UploadSimple weight="bold" className="w-4 h-4" />
                      Import CSV
                    </button>
                    <button
                      type="button"
                      onClick={resetSampleQuestions}
                      className="toy-btn px-3.5 py-2.5 rounded-2xl bg-slate-100 border-2 border-slate-300 text-slate-700 cursor-pointer"
                      title="Dùng bộ câu hỏi mẫu sẵn"
                    >
                      <ArrowCounterClockwise weight="bold" className="w-4 h-4" />
                    </button>
                  </div>

                  {csvFeedback && (
                    <div
                      className={`mt-2 px-3 py-2 rounded-xl text-xs font-bold ${
                        csvFeedback.ok
                          ? 'bg-emerald-50 text-emerald-800 border border-emerald-200'
                          : 'bg-rose-50 text-rose-700 border border-rose-200'
                      }`}
                    >
                      {csvFeedback.text}
                    </div>
                  )}
                </div>

                <div>
                  <div className="flex items-center justify-between mb-2">
                    <span className="text-sm font-extrabold text-slate-900">
                      Thời lượng trận đấu
                    </span>
                    <span className="px-2.5 py-0.5 rounded-full bg-indigo-100 text-indigo-900 text-xs font-extrabold tabular-nums">
                      {durationMin} phút
                    </span>
                  </div>
                  <div className="grid grid-cols-5 gap-1.5 mb-2.5">
                    {[2, 3, 5, 6, 10].map((min) => (
                      <button
                        key={min}
                        type="button"
                        onClick={() => setDuration(min)}
                        className={`py-2 rounded-xl text-xs font-extrabold border-2 cursor-pointer transition tabular-nums ${
                          durationMin === min
                            ? 'bg-indigo-950 border-indigo-950 text-amber-300'
                            : 'bg-slate-50 border-slate-200 text-slate-700 hover:bg-slate-100'
                        }`}
                      >
                        {min}p{min === 6 ? ' ★' : ''}
                      </button>
                    ))}
                  </div>
                  <form
                    onSubmit={(e) => {
                      e.preventDefault();
                      isEditingDurationRef.current = false;
                      handleCustomMinutesCommit();
                    }}
                    className="flex items-center gap-2"
                  >
                    <button
                      type="button"
                      onClick={() => setDuration(durationMin - 1)}
                      disabled={durationMin <= 1}
                      className="w-10 h-10 rounded-xl bg-slate-100 hover:bg-slate-200 disabled:opacity-40 border-2 border-slate-300 font-display text-lg font-extrabold text-slate-800 cursor-pointer disabled:cursor-not-allowed shrink-0"
                      aria-label="Giảm 1 phút"
                    >
                      −
                    </button>
                    <div className="flex-1 min-w-0 flex items-center rounded-xl border-2 border-slate-200 focus-within:border-indigo-700 bg-slate-50 px-3 h-10">
                      <input
                        type="number"
                        min={1}
                        max={30}
                        step={1}
                        value={customMinutes}
                        onFocus={() => {
                          isEditingDurationRef.current = true;
                        }}
                        onChange={(e) => {
                          const raw = e.target.value;
                          setCustomMinutes(raw);
                          const parsed = Number.parseInt(raw, 10);
                          if (!Number.isNaN(parsed) && parsed >= 1 && parsed <= 30) {
                            getSocket().emit('host:set_duration', {
                              pin: room.pin,
                              hostToken,
                              durationMs: parsed * 60 * 1000,
                            });
                          }
                        }}
                        onBlur={() => {
                          isEditingDurationRef.current = false;
                          handleCustomMinutesCommit();
                        }}
                        aria-label="Tuỳ chỉnh số phút trận đấu"
                        className="min-w-0 w-full bg-transparent text-center font-display text-base font-extrabold text-indigo-950 focus:outline-none tabular-nums"
                      />
                      <span className="text-xs font-extrabold text-slate-500 ml-1.5 shrink-0">
                        phút (1–30)
                      </span>
                    </div>
                    <button
                      type="button"
                      onClick={() => setDuration(durationMin + 1)}
                      disabled={durationMin >= 30}
                      className="w-10 h-10 rounded-xl bg-slate-100 hover:bg-slate-200 disabled:opacity-40 border-2 border-slate-300 font-display text-lg font-extrabold text-slate-800 cursor-pointer disabled:cursor-not-allowed shrink-0"
                      aria-label="Tăng 1 phút"
                    >
                      +
                    </button>
                  </form>
                </div>
              </div>
            </div>

            {/* Right: Playful Players Roster */}
            <div className="lg:col-span-7 arcade-panel p-6 flex flex-col justify-between min-h-[520px]">
              <div>
                <div className="flex flex-wrap items-center justify-between gap-3 mb-5">
                  <div>
                    <h2 className="font-display text-2xl md:text-3xl font-extrabold text-white tabular-nums">
                      Người chơi ({room.players.length}/60)
                    </h2>
                    <p className="text-xs font-bold text-sky-100">
                      Cả lớp vào đủ thì bấm Bắt đầu ngay nhé!
                    </p>
                  </div>

                  <button
                    type="button"
                    onClick={handleStart}
                    disabled={room.players.length === 0}
                    className="toy-btn inline-flex items-center gap-2 px-7 py-3.5 rounded-2xl bg-emerald-400 border-2 border-emerald-800 disabled:bg-slate-600 disabled:border-slate-700 disabled:text-slate-400 disabled:cursor-not-allowed text-slate-950 font-display text-xl font-extrabold cursor-pointer shadow-lg"
                  >
                    <Play weight="fill" className="w-5 h-5" />
                    BẮT ĐẦU!
                  </button>
                </div>

                {errorMsg && (
                  <div className="mb-4 px-4 py-2.5 rounded-xl bg-rose-500 text-white font-bold text-sm">
                    {errorMsg}
                  </div>
                )}

                {room.players.length === 0 ? (
                  <div className="h-80 rounded-2xl border-2 border-dashed border-white/25 bg-white/5 flex flex-col items-center justify-center text-center p-6">
                    <div className="font-display text-4xl font-extrabold text-amber-300 mb-2 tabular-nums">
                      PIN: {room.pin}
                    </div>
                    <p className="font-bold text-base text-white">
                      Đang chờ học sinh quét QR hoặc nhập mã PIN để vào phòng...
                    </p>
                  </div>
                ) : (
                  <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 gap-2.5 max-h-[420px] overflow-y-auto pr-1">
                    {room.players.map((p) => (
                      <motion.div
                        key={p.id}
                        initial={{ opacity: 0, scale: 0.85 }}
                        animate={{ opacity: 1, scale: 1 }}
                        transition={{ type: 'spring', stiffness: 360, damping: 22 }}
                        className="group relative flex items-center gap-2.5 px-3 py-2.5 rounded-2xl bg-white text-slate-950 border-2 border-indigo-950 border-b-4 shadow-md"
                      >
                        <CharacterAvatar avatarId={p.avatarId} className="w-8 h-8 rounded-xl" />
                        <span className="font-extrabold text-sm truncate">
                          {p.name}
                        </span>
                        <button
                          type="button"
                          onClick={() => handleKick(p.id)}
                          className="opacity-0 group-hover:opacity-100 ml-auto text-slate-400 hover:text-rose-600 cursor-pointer transition"
                          title="Mời ra khỏi phòng"
                        >
                          <X weight="bold" className="w-3.5 h-3.5" />
                        </button>
                      </motion.div>
                    ))}
                  </div>
                )}
              </div>
            </div>
          </div>
        </div>
      </div>
    );
  }

  // RACING & COUNTDOWN SCREEN
  const top1 = room.players[0];

  return (
    <div className="min-h-[100dvh] p-3 md:p-5 flex flex-col gap-3.5 relative">
      {/* Countdown Overlay */}
      <AnimatePresence>
        {room.phase === 'COUNTDOWN' && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-50 bg-indigo-950/90 backdrop-blur-md flex flex-col items-center justify-center text-white"
          >
            <p className="font-display text-lg font-extrabold uppercase tracking-widest text-amber-300 mb-3">
              SẴN SÀNG CHƯA?!
            </p>
            <motion.div
              key={room.countdownSeconds}
              initial={{ scale: 0.6, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              transition={{ type: 'spring', stiffness: 360, damping: 18 }}
              className="font-display text-9xl font-extrabold text-amber-300 tabular-nums drop-shadow-[0_6px_0_#1e1b4b]"
            >
              {room.countdownSeconds}
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Top Game-Show HUD */}
      <header
        className={`relative overflow-hidden rounded-2xl border-2 px-4 pt-2.5 pb-3.5 flex flex-wrap items-center justify-between gap-3 transition-colors ${
          room.isFinalMinute
            ? 'bg-rose-600 border-rose-900 text-white shadow-lg'
            : 'bg-indigo-950/80 border-white/25 text-white shadow-lg'
        }`}
      >
        <div className="flex items-center gap-3">
          <div className="px-4 py-1 rounded-xl bg-amber-400 text-slate-950 border-2 border-amber-700 font-display text-2xl md:text-3xl font-extrabold tabular-nums shadow-sm">
            {formatClock(room.remainingMs)}
          </div>

          {room.isFinalMinute ? (
            <div className="px-3.5 py-1.5 rounded-full bg-white text-rose-600 font-display font-extrabold text-sm md:text-base shadow-sm">
              60 GIÂY CUỐI · +100 ĐIỂM / CÂU!
            </div>
          ) : (
            <div className="hidden sm:flex items-center gap-2 text-xs font-extrabold">
              <span className="px-3 py-1.5 rounded-full bg-emerald-400 text-slate-950">
                Đúng +50 điểm
              </span>
              <span className="px-3 py-1.5 rounded-full bg-white/15 text-amber-200">
                {room.streakTarget} câu = Quay nón 8 ô
              </span>
            </div>
          )}
        </div>

        <div className="flex items-center gap-2.5">
          {top1 && (
            <div className="hidden md:flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-amber-400 text-slate-950 font-extrabold text-xs shadow-sm">
              <span>Top 1: {top1.name}</span>
              <span className="font-display font-extrabold tabular-nums">
                {top1.distance.toLocaleString('vi-VN')} đ
              </span>
            </div>
          )}

          <span className="px-3 py-1.5 rounded-full bg-white/15 font-mono text-xs font-extrabold tabular-nums">
            PIN {room.pin}
          </span>

          <button
            type="button"
            onClick={toggleMute}
            className="p-2 rounded-full bg-white/15 hover:bg-white/25 cursor-pointer transition"
            title="Bật/Tắt âm thanh"
          >
            {muted ? (
              <SpeakerSlash weight="bold" className="w-4 h-4" />
            ) : (
              <SpeakerHigh weight="bold" className="w-4 h-4 text-amber-300" />
            )}
          </button>

          <button
            type="button"
            onClick={handleFinishEarly}
            className="toy-btn px-4 py-1.5 rounded-xl bg-white border border-slate-400 text-slate-950 text-xs font-extrabold cursor-pointer"
          >
            Kết thúc
          </button>
        </div>

        {/* Match Progress Bar */}
        <div className="absolute inset-x-0 bottom-0 h-1.5 bg-black/30">
          <div
            className={`h-full transition-all duration-300 ${
              room.isFinalMinute ? 'bg-amber-300' : 'bg-emerald-400'
            }`}
            style={{
              width: `${Math.max(
                0,
                Math.min(100, (room.remainingMs / Math.max(1, room.durationMs)) * 100),
              )}%`,
            }}
          />
        </div>
      </header>

      {/* Spotlight Stage Flash + Broadcast Event Banner */}
      <AnimatePresence>
        {spotlightEvent && (() => {
          const visual = getEventVisual(spotlightEvent.kind, spotlightEvent.message);
          return (
            <>
              <motion.div
                key={`glow-${spotlightEvent.id}`}
                initial={{ opacity: 0 }}
                animate={{ opacity: [0, 1, 0.55, 0] }}
                exit={{ opacity: 0 }}
                transition={{ duration: 1.6, ease: 'easeOut' }}
                className={`fixed inset-0 z-30 pointer-events-none ${visual.stageGlowCls}`}
              />
              <motion.div
                key={`banner-${spotlightEvent.id}`}
                initial={{ opacity: 0, y: -36, scale: 0.82 }}
                animate={{ opacity: 1, y: 0, scale: 1 }}
                exit={{ opacity: 0, y: -24, scale: 0.9 }}
                transition={{ type: 'spring', stiffness: 380, damping: 22 }}
                className="fixed top-20 left-1/2 -translate-x-1/2 z-40 max-w-2xl w-[92%] pointer-events-none"
              >
                <div
                  className={`relative overflow-hidden rounded-3xl border-3 border-b-[8px] px-6 pt-4 pb-5 shadow-2xl text-center ${visual.bannerCls}`}
                >
                  <div className="mb-1.5">
                    <span
                      className={`inline-block px-3.5 py-0.5 rounded-full font-display text-xs font-extrabold tracking-wider uppercase shadow-xs ${visual.badgeCls}`}
                    >
                      {visual.tag}
                    </span>
                  </div>
                  <div className="font-display text-xl md:text-2xl font-extrabold leading-snug">
                    {spotlightEvent.message}
                  </div>
                  <motion.div
                    initial={{ scaleX: 1 }}
                    animate={{ scaleX: 0 }}
                    transition={{ duration: 3.4, ease: 'linear' }}
                    className={`absolute inset-x-0 bottom-0 h-1.5 origin-left opacity-80 ${visual.barCls}`}
                  />
                </div>
              </motion.div>
            </>
          );
        })()}
      </AnimatePresence>

      {/* Active Stadium Event Strip */}
      <AnimatePresence>
        {room.activeStadiumEvent && (() => {
          const evt = room.activeStadiumEvent;
          const pct = Math.max(
            0,
            Math.min(
              100,
              ((evt.expiresAt - room.serverTime) / Math.max(1, evt.expiresAt - evt.startedAt)) * 100
            )
          );
          return (
            <motion.div
              key={evt.startedAt}
              initial={{ opacity: 0, y: -12, scale: 0.97 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              exit={{ opacity: 0, y: -12, scale: 0.97 }}
              transition={{ type: 'spring', stiffness: 360, damping: 24 }}
              className="relative overflow-hidden rounded-2xl border-2 border-indigo-950 bg-gradient-to-r from-amber-400 via-yellow-300 to-amber-400 text-slate-950 px-4 pt-2.5 pb-3.5 flex flex-wrap items-center justify-between gap-2 shadow-lg"
            >
              <div className="flex items-center gap-2.5">
                <span className="px-2.5 py-1 rounded-full bg-indigo-950 text-amber-300 font-extrabold text-[11px] uppercase animate-pulse">
                  {STADIUM_EVENTS_META[evt.type].badge}
                </span>
                <span className="font-display font-extrabold text-base md:text-lg">
                  {evt.title}
                </span>
                <span className="text-xs md:text-sm font-bold text-slate-800">
                  {evt.description}
                </span>
              </div>
              <span className="font-display font-extrabold text-lg bg-indigo-950 text-white px-3 py-0.5 rounded-full tabular-nums">
                {Math.max(0, Math.ceil((evt.expiresAt - room.serverTime) / 1000))}s
              </span>
              <div className="absolute inset-x-0 bottom-0 h-1.5 bg-black/20">
                <div
                  className="h-full bg-indigo-950 transition-all duration-250"
                  style={{ width: `${pct}%` }}
                />
              </div>
            </motion.div>
          );
        })()}
      </AnimatePresence>

      {/* Main Split: Live Top Leaderboard + Live Feed */}
      <div className="flex-1 grid grid-cols-1 xl:grid-cols-12 gap-4 min-h-0">
        <div className="xl:col-span-9 flex flex-col min-h-[460px]">
          <LiveLeaderboard
            players={room.players}
            targetDistance={room.targetDistance}
            streakTarget={room.streakTarget}
            isFinalMinute={room.isFinalMinute}
            serverTime={room.serverTime}
          />
        </div>

        <aside className="xl:col-span-3 arcade-panel p-4 md:p-5 flex flex-col min-h-[320px]">
          <div className="flex items-center justify-between gap-2 mb-3">
            <h3 className="font-display text-base font-extrabold text-amber-300 uppercase tracking-wider">
              Diễn biến trực tiếp
            </h3>
            {room.recentEvents.length > 0 && (
              <span className="px-2 py-0.5 rounded-full bg-white/15 text-[10px] font-extrabold text-sky-100 tabular-nums">
                {room.recentEvents.length} tin
              </span>
            )}
          </div>
          <div className="space-y-2 overflow-y-auto flex-1 text-xs pr-1">
            {room.recentEvents.length === 0 ? (
              <div className="text-sky-100/70 py-6 text-center font-semibold">
                Trả lời đúng 3 câu liên tiếp để mở Chiếc Nón 8 ô!
              </div>
            ) : (
              room.recentEvents.map((evt) => {
                const visual = getEventVisual(evt.kind, evt.message);

                return (
                  <motion.div
                    key={evt.id}
                    initial={{ opacity: 0, x: 12 }}
                    animate={{ opacity: 1, x: 0 }}
                    transition={{ duration: 0.2 }}
                    className={`px-3 py-2.5 rounded-xl font-bold leading-snug border-l-4 shadow-sm ${visual.tickerCls}`}
                  >
                    <span className="inline-block mr-1.5 px-1.5 py-0.5 rounded bg-black/20 text-[10px] font-display font-extrabold tracking-wider uppercase align-middle">
                      {visual.tag}
                    </span>
                    <span className="align-middle">{evt.message}</span>
                  </motion.div>
                );
              })
            )}
          </div>
        </aside>
      </div>
    </div>
  );
}
