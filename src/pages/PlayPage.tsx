import { useEffect, useRef, useState } from 'react';
import confetti from 'canvas-confetti';
import { AnimatePresence, motion } from 'motion/react';
import { ArrowLeft } from '@phosphor-icons/react';
import { RACER_AVATARS, STADIUM_EVENTS_META } from '@shared/constants';
import type { PlayerPrivateState, RaceEvent, RoomPublicState } from '@shared/types';
import { CharacterAvatar } from '../components/CharacterAvatar';
import { SpinWheelModal } from '../components/SpinWheelModal';
import { getEventVisual, playEventSound } from '../utils/eventVisuals';
import { getSocket } from '../utils/socket';
import { sfx } from '../utils/sound';

const OPTION_STYLES = [
  {
    label: 'A',
    coin: 'bg-[#FF7A18] text-white border-[#9A3412]',
    stripe: 'bg-[#FF7A18]',
  },
  {
    label: 'B',
    coin: 'bg-[#0EA5E9] text-white border-[#0369A1]',
    stripe: 'bg-[#0EA5E9]',
  },
  {
    label: 'C',
    coin: 'bg-[#7C3AED] text-white border-[#4C1D95]',
    stripe: 'bg-[#7C3AED]',
  },
  {
    label: 'D',
    coin: 'bg-[#F59E0B] text-slate-950 border-[#B45309]',
    stripe: 'bg-[#F59E0B]',
  },
];

function formatClock(ms: number): string {
  const totalSec = Math.max(0, Math.ceil(ms / 1000));
  const min = Math.floor(totalSec / 60);
  const sec = totalSec % 60;
  return `${String(min).padStart(2, '0')}:${String(sec).padStart(2, '0')}`;
}

export function PlayPage({
  initialPin,
  onBackHome,
}: {
  initialPin: string;
  onBackHome: () => void;
}) {
  const [pin, setPin] = useState(initialPin);
  const [name, setName] = useState('');
  const [avatarId, setAvatarId] = useState(() =>
    Math.floor(Math.random() * RACER_AVATARS.length)
  );
  const [joinError, setJoinError] = useState<string | null>(null);
  const [joining, setJoining] = useState(false);

  const [room, setRoom] = useState<RoomPublicState | null>(null);
  const [me, setMe] = useState<PlayerPrivateState | null>(null);
  const [pickError, setPickError] = useState<string | null>(null);
  const [kicked, setKicked] = useState(false);
  const [liveAlert, setLiveAlert] = useState<{
    event: RaceEvent;
    mode: 'center' | 'banner';
  } | null>(null);
  const lastFeedbackId = useRef<string | null>(null);
  const lastSeenEventIdRef = useRef<string | null>(null);
  const eventSyncReadyRef = useRef(false);
  const prevFeverRef = useRef(false);
  const liveAlertTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  useEffect(() => {
    const socket = getSocket();

    const onPlayerState = (payload: { room: RoomPublicState; me: PlayerPrivateState }) => {
      setRoom(payload.room);
      setMe(payload.me);
      setPickError(null);
    };

    const onKicked = () => {
      sessionStorage.removeItem('derby_player_token');
      sessionStorage.removeItem('derby_player_pin');
      setRoom(null);
      setMe(null);
      setKicked(true);
    };

    socket.on('player:state', onPlayerState);
    socket.on('player:kicked', onKicked);

    const savedToken = sessionStorage.getItem('derby_player_token');
    const savedPin = sessionStorage.getItem('derby_player_pin');
    const savedName = sessionStorage.getItem('derby_player_name') || 'Tay đua';
    if (savedToken && savedPin && (!initialPin || initialPin === savedPin)) {
      socket.emit(
        'player:join',
        { pin: savedPin, name: savedName, avatarId: 0, token: savedToken },
        (res: { ok: boolean; room?: RoomPublicState; me?: PlayerPrivateState }) => {
          if (res.ok && res.room && res.me) {
            setPin(savedPin);
            setRoom(res.room);
            setMe(res.me);
          }
        }
      );
    }

    return () => {
      socket.off('player:state', onPlayerState);
      socket.off('player:kicked', onKicked);
    };
  }, [initialPin]);

  useEffect(() => {
    if (!me?.lastFeedback || me.lastFeedback.id === lastFeedbackId.current) return;
    lastFeedbackId.current = me.lastFeedback.id;
    if (me.lastFeedback.correct) sfx.playCorrect();
    else sfx.playWrong();
  }, [me?.lastFeedback]);

  useEffect(() => {
    const triggerAlert = (event: RaceEvent, mode: 'center' | 'banner') => {
      setLiveAlert({ event, mode });
      if (mode === 'center') {
        const visual = getEventVisual(event.kind, event.message);
        if (visual.confettiColors) {
          void confetti({
            particleCount: 55,
            spread: 75,
            origin: { y: 0.45 },
            colors: visual.confettiColors,
          });
        }
        if (typeof navigator !== 'undefined' && 'vibrate' in navigator) {
          try {
            navigator.vibrate?.([50, 35, 75]);
          } catch {
            // ignore unsupported vibration errors
          }
        }
      }
      if (liveAlertTimerRef.current) clearTimeout(liveAlertTimerRef.current);
      liveAlertTimerRef.current = setTimeout(
        () => {
          setLiveAlert(null);
        },
        mode === 'center' ? 2200 : 3000
      );
    };

    if (!room || !me) {
      eventSyncReadyRef.current = false;
      prevFeverRef.current = false;
      return;
    }

    if (room.phase !== 'RACING') {
      eventSyncReadyRef.current = true;
      lastSeenEventIdRef.current = room.recentEvents[0]?.id ?? null;
      prevFeverRef.current = false;
      setLiveAlert(null);
      return;
    }

    if (!eventSyncReadyRef.current) {
      eventSyncReadyRef.current = true;
      lastSeenEventIdRef.current = room.recentEvents[0]?.id ?? null;
      prevFeverRef.current = me.isFever;
      return;
    }

    const newest = room.recentEvents[0];
    if (newest && newest.id !== lastSeenEventIdRef.current) {
      lastSeenEventIdRef.current = newest.id;
      const isGlobalMajor =
        newest.kind === 'STADIUM_EVENT' || newest.kind === 'FINAL_MINUTE';
      const isDirectImpactOnMe =
        (newest.targetId === me.playerId && newest.kind !== 'ICE') ||
        (newest.kind === 'HAZARD' && newest.actorId === me.playerId);

      if (isGlobalMajor || isDirectImpactOnMe) {
        playEventSound(newest.kind);
        triggerAlert(newest, 'center');
      } else if (newest.spotlight) {
        playEventSound(newest.kind);
        triggerAlert(newest, 'banner');
      }
    }

    if (!prevFeverRef.current && me.isFever) {
      sfx.playMultiply();
      triggerAlert(
        {
          id: `fever-${room.serverTime}`,
          timestamp: room.serverTime,
          kind: 'FEVER',
          message: 'FEVER KÍCH HOẠT! Đúng chuỗi 5 câu — mỗi câu cộng thêm +25 điểm!',
        },
        'center'
      );
    }
    prevFeverRef.current = me.isFever;
  }, [room, me]);

  useEffect(() => {
    return () => {
      if (liveAlertTimerRef.current) clearTimeout(liveAlertTimerRef.current);
    };
  }, []);

  const handleJoin = (e: React.FormEvent) => {
    e.preventDefault();
    setJoinError(null);
    setKicked(false);
    setJoining(true);

    getSocket().emit(
      'player:join',
      { pin: pin.trim(), name: name.trim(), avatarId },
      (res: {
        ok: boolean;
        error?: string;
        token?: string;
        room?: RoomPublicState;
        me?: PlayerPrivateState;
      }) => {
        setJoining(false);
        if (!res.ok || !res.room || !res.me) {
          setJoinError(res.error || 'Không thể tham gia phòng.');
          return;
        }
        if (res.token) {
          sessionStorage.setItem('derby_player_token', res.token);
          sessionStorage.setItem('derby_player_pin', pin.trim());
          sessionStorage.setItem('derby_player_name', name.trim());
        }
        setRoom(res.room);
        setMe(res.me);
      }
    );
  };

  const handleAnswer = (optionIndex: number) => {
    if (!room || !me) return;
    getSocket().emit('player:answer', { pin: room.pin, optionIndex });
  };

  const handleSelectTarget = (targetId: string) => {
    if (!room) return;
    getSocket().emit(
      'player:pick_target',
      { pin: room.pin, targetId },
      (res: { accepted: boolean; reason?: string }) => {
        if (!res.accepted) {
          setPickError(res.reason || 'Hãy chọn đối thủ khác.');
        }
      }
    );
  };

  // JOIN SCREEN
  if (!room || !me) {
    return (
      <div className="min-h-[100dvh] flex flex-col items-center justify-center p-4">
        <motion.div
          initial={{ opacity: 0, y: 16 }}
          animate={{ opacity: 1, y: 0 }}
          className="w-full max-w-md arcade-card p-6"
        >
          <div className="flex items-center justify-between mb-4">
            <button
              type="button"
              onClick={onBackHome}
              className="inline-flex items-center gap-1.5 text-xs font-extrabold text-slate-600 hover:text-indigo-950 cursor-pointer"
            >
              <ArrowLeft weight="bold" className="w-3.5 h-3.5" />
              Trang chủ
            </button>
            <span className="px-3 py-1 rounded-full bg-amber-400 text-slate-950 text-[11px] font-extrabold">
              CHIẾC NÓN KỲ TÍCH
            </span>
          </div>

          <h1 className="font-display text-3xl font-extrabold text-indigo-950 text-center">
            VÀO PHÒNG CHƠI
          </h1>
          <p className="text-xs font-bold text-slate-500 text-center mt-1 mb-5">
            Nhập mã PIN trên màn hình chiếu &amp; chọn nhân vật
          </p>

          {kicked && (
            <div className="mb-3 px-3.5 py-2.5 rounded-xl bg-rose-50 border border-rose-300 text-rose-700 text-xs font-bold">
              Bạn đã được giáo viên mời ra khỏi phòng chờ.
            </div>
          )}

          {joinError && (
            <div className="mb-3 px-3.5 py-2.5 rounded-xl bg-rose-50 border border-rose-300 text-rose-700 text-xs font-bold">
              {joinError}
            </div>
          )}

          <form onSubmit={handleJoin} className="space-y-4">
            <div>
              <label className="block text-xs font-extrabold text-slate-700 uppercase mb-1.5">
                Mã phòng PIN (6 số)
              </label>
              <input
                type="text"
                inputMode="numeric"
                maxLength={6}
                required
                value={pin}
                onChange={(e) => setPin(e.target.value)}
                placeholder="123456"
                className="w-full px-4 py-3 rounded-2xl border-2 border-slate-300 focus:border-indigo-700 outline-none font-display text-3xl font-extrabold tracking-[0.2em] text-center tabular-nums"
              />
            </div>

            <div>
              <label className="block text-xs font-extrabold text-slate-700 uppercase mb-1.5">
                Tên của bạn
              </label>
              <input
                type="text"
                maxLength={18}
                required
                value={name}
                onChange={(e) => setName(e.target.value)}
                placeholder="Nhập họ tên hoặc biệt danh..."
                className="w-full px-4 py-3 rounded-2xl border-2 border-slate-300 focus:border-indigo-700 outline-none font-bold text-base"
              />
            </div>

            <div>
              <div className="flex items-center justify-between gap-2 mb-1.5">
                <label className="block text-xs font-extrabold text-slate-700 uppercase">
                  Nhân vật ({RACER_AVATARS.length} mẫu)
                </label>
                <div className="flex items-center gap-2">
                  <span className="text-xs font-extrabold text-indigo-700">
                    {RACER_AVATARS[avatarId]?.label}
                  </span>
                  <button
                    type="button"
                    onClick={() =>
                      setAvatarId(Math.floor(Math.random() * RACER_AVATARS.length))
                    }
                    className="px-2 py-0.5 rounded-lg bg-indigo-100 hover:bg-indigo-200 text-[11px] font-extrabold text-indigo-800 cursor-pointer transition"
                  >
                    Ngẫu nhiên
                  </button>
                </div>
              </div>
              <div className="grid grid-cols-4 gap-2 max-h-60 overflow-y-auto p-1">
                {RACER_AVATARS.map((av) => (
                  <button
                    key={av.id}
                    type="button"
                    onClick={() => setAvatarId(av.id)}
                    className={`p-1.5 rounded-2xl border-2 flex flex-col items-center gap-1 cursor-pointer transition ${
                      avatarId === av.id
                        ? 'bg-amber-300 border-indigo-950 scale-[1.03] shadow-md'
                        : 'bg-slate-50 border-slate-200 hover:bg-slate-100'
                    }`}
                  >
                    <CharacterAvatar avatarId={av.id} className="w-10 h-10" />
                    <span className="text-[10px] font-extrabold text-slate-800 truncate max-w-full">
                      {av.label}
                    </span>
                  </button>
                ))}
              </div>
            </div>

            <button
              type="submit"
              disabled={joining}
              className="toy-btn w-full py-3.5 px-5 rounded-2xl bg-emerald-500 border-2 border-emerald-800 disabled:bg-slate-400 text-white font-display text-xl font-extrabold cursor-pointer shadow-lg"
            >
              {joining ? 'ĐANG VÀO PHÒNG...' : 'THAM GIA NGAY!'}
            </button>
          </form>
        </motion.div>
      </div>
    );
  }

  // WAITING IN LOBBY
  if (room.phase === 'LOBBY') {
    return (
      <div className="min-h-[100dvh] flex flex-col items-center justify-center p-5 text-center">
        <div className="w-full max-w-md arcade-card p-6">
          <CharacterAvatar avatarId={me.avatarId} className="w-20 h-20 mx-auto mb-3" />
          <h2 className="font-display text-2xl font-extrabold text-indigo-950">{me.name}</h2>
          <p className="text-xs font-extrabold text-emerald-700 mt-1">
            Đã sẵn sàng trong phòng #{room.pin}!
          </p>

          <div className="mt-5 p-4 rounded-2xl bg-amber-50 border-2 border-amber-200 text-xs font-bold text-slate-700 space-y-2 text-left leading-relaxed">
            <div><strong>Đúng +50 điểm</strong> (60 giây cuối: <strong className="text-rose-600">+100 điểm</strong>), sai +0.</div>
            <div><strong>Đủ 3 câu đúng:</strong> Quay Chiếc Nón 8 ô (Tên lửa, Băng, Bom, Hoán đổi, x1.5, x2, Trộm 25%, Sét -20%).</div>
            <div><strong>Chuỗi 5 câu:</strong> Bật Fever +25 điểm mỗi câu đúng.</div>
            <div><strong>Gỡ Bom trong 12s:</strong> Cộng +50 điểm và trừ -50 điểm người gắn bom.</div>
          </div>

          <p className="mt-5 text-xs font-extrabold text-indigo-700">
            Nhìn lên màn hình chiếu chờ giáo viên bấm Bắt đầu nhé!
          </p>
        </div>
      </div>
    );
  }

  // COUNTDOWN
  if (room.phase === 'COUNTDOWN') {
    return (
      <div className="min-h-[100dvh] flex flex-col items-center justify-center p-6 text-center">
        <p className="font-display text-base font-extrabold uppercase tracking-widest text-amber-300 mb-2">
          CHUẨN BỊ...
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
      </div>
    );
  }

  // FINISHED
  if (room.phase === 'FINISHED') {
    return (
      <div className="min-h-[100dvh] flex flex-col items-center justify-center p-5 text-center">
        <div className="w-full max-w-md arcade-card p-7">
          <span className="inline-block px-3.5 py-1 rounded-full bg-amber-400 text-slate-950 font-display font-extrabold text-xs uppercase border border-amber-600 mb-3">
            KẾT THÚC TRẬN ĐẤU
          </span>
          <h2 className="font-display text-3xl font-extrabold text-indigo-950 tabular-nums">
            Hạng #{me.rank} / {me.totalPlayers}
          </h2>
          <div className="font-display text-5xl font-extrabold text-emerald-600 my-2 tabular-nums">
            {me.distance.toLocaleString('vi-VN')} điểm
          </div>
          <p className="text-sm font-bold text-slate-600 tabular-nums">
            {me.correctCount} câu đúng · {me.wrongCount} câu sai
          </p>
          <p className="mt-5 text-xs font-semibold text-slate-500">
            Giữ nguyên màn hình nếu giáo viên mở ván mới để tự động vào lại phòng chờ!
          </p>
        </div>
      </div>
    );
  }

  // RACING VIEW ON PHONE
  const isFrozen =
    me.activeDebuff?.type === 'ICE' && room.serverTime < me.activeDebuff.expiresAt;
  const iceSecsLeft =
    isFrozen && me.activeDebuff
      ? Math.max(0, Math.ceil((me.activeDebuff.expiresAt - room.serverTime) / 1000))
      : 0;

  const hasBomb =
    me.activeDebuff?.type === 'BOMB' && room.serverTime < me.activeDebuff.expiresAt;
  const bombSecsLeft =
    hasBomb && me.activeDebuff
      ? Math.max(0, Math.ceil((me.activeDebuff.expiresAt - room.serverTime) / 1000))
      : 0;

  const hasDoubleBuff = room.serverTime < me.doublePointsUntil;
  const doubleSecsLeft = hasDoubleBuff
    ? Math.max(0, Math.ceil((me.doublePointsUntil - room.serverTime) / 1000))
    : 0;

  const icePct =
    isFrozen && me.activeDebuff
      ? Math.max(
          0,
          Math.min(
            100,
            ((me.activeDebuff.expiresAt - room.serverTime) /
              Math.max(1, me.activeDebuff.expiresAt - me.activeDebuff.startedAt)) *
              100,
          ),
        )
      : 0;

  const bombPct =
    hasBomb && me.activeDebuff
      ? Math.max(
          0,
          Math.min(
            100,
            ((me.activeDebuff.expiresAt - room.serverTime) /
              Math.max(1, me.activeDebuff.expiresAt - me.activeDebuff.startedAt)) *
              100,
          ),
        )
      : 0;

  const currentQuestionPoints =
    (room.isFinalMinute ? 100 : 50) *
      (room.activeStadiumEvent?.type === 'DOUBLE_METERS' ? 2 : 1) *
      (hasDoubleBuff ? 2 : 1) +
    (me.isFever ? 25 : 0);

  const feverProgress = Math.min(5, me.streak);
  const matchProgressPct = Math.max(
    0,
    Math.min(100, (room.remainingMs / Math.max(1, room.durationMs)) * 100),
  );

  return (
    <div
      className={`min-h-[100dvh] flex flex-col justify-between p-3.5 pb-6 transition-colors ${
        room.isFinalMinute
          ? 'ring-4 ring-inset ring-amber-300'
          : me.isFever
          ? 'ring-4 ring-inset ring-orange-400'
          : ''
      }`}
    >
      {/* Wheel Overlay */}
      {me.pendingWheel && (
        <SpinWheelModal
          pendingWheel={me.pendingWheel}
          serverTime={room.serverTime}
          onSelectTarget={handleSelectTarget}
          pickError={pickError}
        />
      )}

      {/* Center-Stage Event Cutscene (tap anywhere to continue, auto-dismisses in 2.2s) */}
      <AnimatePresence>
        {liveAlert && liveAlert.mode === 'center' && (() => {
          const visual = getEventVisual(liveAlert.event.kind, liveAlert.event.message);
          return (
            <motion.div
              key={`center-${liveAlert.event.id}`}
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              transition={{ duration: 0.18 }}
              onClick={() => {
                if (liveAlertTimerRef.current) clearTimeout(liveAlertTimerRef.current);
                setLiveAlert(null);
              }}
              className="fixed inset-0 z-40 bg-indigo-950/75 backdrop-blur-sm flex items-center justify-center p-5 cursor-pointer"
            >
              <motion.div
                initial={{ opacity: 0 }}
                animate={{ opacity: [0, 1, 0.35, 0] }}
                transition={{ duration: 1.5, ease: 'easeOut' }}
                className={`fixed inset-0 pointer-events-none ${visual.stageGlowCls}`}
              />
              <motion.div
                initial={{ scale: 0.72, y: 18 }}
                animate={{ scale: 1, y: 0 }}
                exit={{ scale: 0.88, opacity: 0 }}
                transition={{ type: 'spring', stiffness: 400, damping: 22 }}
                className={`relative overflow-hidden max-w-sm w-full rounded-3xl border-3 border-b-[8px] px-6 pt-6 pb-7 text-center shadow-2xl ${visual.bannerCls}`}
              >
                <span
                  className={`inline-block px-4 py-1 rounded-full font-display text-xs font-extrabold tracking-wider uppercase mb-3 shadow-xs ${visual.badgeCls}`}
                >
                  {visual.tag}
                </span>
                <div className="font-display text-xl sm:text-2xl font-extrabold leading-snug mb-3">
                  {liveAlert.event.message}
                </div>
                <div className="text-[11px] font-extrabold opacity-75">
                  Chạm bất kỳ đâu để tiếp tục
                </div>
                <motion.div
                  initial={{ scaleX: 1 }}
                  animate={{ scaleX: 0 }}
                  transition={{ duration: 2.2, ease: 'linear' }}
                  className={`absolute inset-x-0 bottom-0 h-2 origin-left ${visual.barCls}`}
                />
              </motion.div>
            </motion.div>
          );
        })()}
      </AnimatePresence>

      {/* Frozen Overlay */}
      <AnimatePresence>
        {isFrozen && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-40 bg-sky-900/92 backdrop-blur-md flex flex-col items-center justify-center p-6 text-white text-center"
          >
            <div className="px-3.5 py-1 rounded-full bg-sky-400 text-slate-950 font-display text-xs font-extrabold uppercase tracking-wider mb-3">
              ĐẠN BĂNG
            </div>
            <h2 className="font-display text-4xl font-extrabold mb-1">BỊ ĐÓNG BĂNG!</h2>
            <p className="text-sm font-bold text-sky-100 mb-5">
              {me.activeDebuff?.byPlayerName} đã khóa chân bạn trong 8 giây
            </p>
            <div className="font-display text-7xl font-extrabold text-amber-300 tabular-nums mb-5">
              {iceSecsLeft}s
            </div>
            <div className="w-56 h-3 rounded-full bg-white/15 overflow-hidden border border-white/25">
              <div
                className="h-full bg-sky-300 transition-all duration-200"
                style={{ width: `${icePct}%` }}
              />
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Top HUD */}
      <div className="space-y-2.5 max-w-xl w-full mx-auto">
        <div className="relative overflow-hidden rounded-2xl bg-indigo-950/80 border-2 border-white/25 px-3.5 pt-2.5 pb-3.5 flex items-center justify-between shadow-lg">
          <div className="flex items-center gap-2.5 min-w-0">
            <CharacterAvatar avatarId={me.avatarId} className="w-11 h-11 shrink-0" />
            <div className="min-w-0">
              <div className="font-extrabold text-sm text-white truncate">{me.name}</div>
              <div className="flex items-center gap-1.5 text-xs font-extrabold tabular-nums">
                <span
                  className={`px-1.5 py-0.5 rounded-md ${
                    me.rank === 1
                      ? 'bg-amber-400 text-slate-950'
                      : me.rank <= 3
                      ? 'bg-emerald-400 text-slate-950'
                      : 'bg-white/15 text-amber-200'
                  }`}
                >
                  #{me.rank}/{me.totalPlayers}
                </span>
                <span className="text-amber-300">{me.distance.toLocaleString('vi-VN')} điểm</span>
              </div>
            </div>
          </div>

          <div
            className={`px-3.5 py-1 rounded-xl font-display text-xl font-extrabold tabular-nums border-2 ${
              room.isFinalMinute
                ? 'bg-rose-600 border-rose-300 text-white'
                : 'bg-amber-400 border-amber-700 text-slate-950'
            }`}
          >
            {formatClock(room.remainingMs)}
          </div>

          <div className="absolute inset-x-0 bottom-0 h-1.5 bg-black/30">
            <div
              className={`h-full transition-all duration-300 ${
                room.isFinalMinute ? 'bg-amber-300' : 'bg-emerald-400'
              }`}
              style={{ width: `${matchProgressPct}%` }}
            />
          </div>
        </div>

        {/* Wheel Progress + Fever Streak */}
        <div className="grid grid-cols-2 gap-2">
          <div className="bg-indigo-950/70 rounded-xl border-2 border-white/15 px-3 py-2 flex items-center gap-2.5">
            <div
              className="w-7 h-7 rounded-full border-2 border-amber-300 shrink-0 transition-transform duration-300 shadow-sm"
              style={{
                transform: `rotate(${me.wheelProgress * 45}deg)`,
                background:
                  'conic-gradient(#FF7A18 0 45deg, #0EA5E9 45deg 90deg, #10B981 90deg 135deg, #F43F5E 135deg 180deg, #22C55E 180deg 225deg, #FACC15 225deg 270deg, #3B82F6 270deg 315deg, #475569 315deg 360deg)',
              }}
              aria-hidden="true"
            />
            <div className="flex-1 min-w-0 flex flex-col gap-1">
              <div className="flex items-center justify-between text-[11px] font-extrabold">
                <span className="text-white truncate">Quay nón</span>
                <span className="text-amber-300 tabular-nums">
                  {me.wheelProgress}/{me.streakTarget}
                </span>
              </div>
              <div className="flex items-center gap-1">
                {Array.from({ length: me.streakTarget }, (_, idx) => idx + 1).map((step) => (
                  <span
                    key={step}
                    className={`flex-1 h-2 rounded-full transition-colors ${
                      me.wheelProgress >= step ? 'bg-amber-400' : 'bg-white/20'
                    }`}
                  />
                ))}
              </div>
            </div>
          </div>

          <div
            className={`rounded-xl border-2 px-3 py-2 flex flex-col justify-between gap-1.5 transition-colors ${
              me.isFever
                ? 'bg-orange-500 border-amber-200 text-white shadow'
                : 'bg-indigo-950/70 border-white/15 text-white'
            }`}
          >
            <div className="flex items-center justify-between text-[11px] font-extrabold">
              <span>{me.isFever ? 'FEVER +25/câu' : 'Mốc Fever'}</span>
              <span className="tabular-nums text-amber-200">
                {me.isFever ? `Chuỗi ${me.streak}` : `${feverProgress}/5`}
              </span>
            </div>
            <div className="flex items-center gap-1">
              {[1, 2, 3, 4, 5].map((step) => (
                <span
                  key={step}
                  className={`flex-1 h-2 rounded-full transition-colors ${
                    me.isFever
                      ? 'bg-amber-200'
                      : feverProgress >= step
                      ? 'bg-orange-400'
                      : 'bg-white/20'
                  }`}
                />
              ))}
            </div>
          </div>
        </div>

        {/* Active Buffs Strip */}
        {(hasDoubleBuff || room.isFinalMinute) && (
          <div className="flex flex-wrap items-center gap-2">
            {hasDoubleBuff && (
              <div className="px-3 py-1.5 rounded-xl bg-sky-400 text-slate-950 text-xs font-extrabold tabular-nums shadow-sm">
                Nhân đôi điểm x2 · {doubleSecsLeft}s
              </div>
            )}
            {room.isFinalMinute && (
              <div className="px-3 py-1.5 rounded-xl bg-rose-600 text-white text-xs font-extrabold shadow-sm">
                60s cuối · Đúng cơ bản +100 điểm
              </div>
            )}
          </div>
        )}

        {/* Active Stadium Event Pill */}
        <AnimatePresence>
          {room.activeStadiumEvent && (() => {
            const evt = room.activeStadiumEvent;
            const pct = Math.max(
              0,
              Math.min(
                100,
                ((evt.expiresAt - room.serverTime) / Math.max(1, evt.expiresAt - evt.startedAt)) *
                  100
              )
            );
            return (
              <motion.div
                key={evt.startedAt}
                initial={{ opacity: 0, scale: 0.94, y: -8 }}
                animate={{ opacity: 1, scale: 1, y: 0 }}
                exit={{ opacity: 0, scale: 0.94, y: -8 }}
                transition={{ type: 'spring', stiffness: 360, damping: 24 }}
                className="relative overflow-hidden rounded-xl bg-amber-400 border-2 border-indigo-950 text-slate-950 px-3.5 pt-2 pb-3 flex items-center justify-between text-xs font-extrabold shadow"
              >
                <span className="truncate">
                  {STADIUM_EVENTS_META[evt.type].badge} · {evt.description}
                </span>
                <span className="font-display font-extrabold bg-indigo-950 text-amber-300 px-2 py-0.5 rounded-lg ml-2 shrink-0 tabular-nums">
                  {Math.max(0, Math.ceil((evt.expiresAt - room.serverTime) / 1000))}s
                </span>
                <div className="absolute inset-x-0 bottom-0 h-1 bg-black/20">
                  <div
                    className="h-full bg-indigo-950 transition-all duration-250"
                    style={{ width: `${pct}%` }}
                  />
                </div>
              </motion.div>
            );
          })()}
        </AnimatePresence>

        {/* Bomb Alert Banner with Live Fuse Bar */}
        {hasBomb && (
          <div className="relative overflow-hidden bg-rose-600 text-white rounded-2xl border-2 border-white px-3.5 pt-2.5 pb-3.5 flex items-center justify-between shadow-lg animate-shake">
            <span className="text-xs font-extrabold leading-snug">
              {me.activeDebuff?.byPlayerName} gắn bom! Đúng 1 câu để gỡ (+50 điểm &amp; trừ đối thủ -50 điểm).
            </span>
            <span className="font-display text-2xl font-extrabold text-amber-300 ml-3 shrink-0 tabular-nums">
              {bombSecsLeft}s
            </span>
            <div className="absolute inset-x-0 bottom-0 h-1.5 bg-black/30">
              <div
                className="h-full bg-amber-300 transition-all duration-200"
                style={{ width: `${bombPct}%` }}
              />
            </div>
          </div>
        )}

        {/* Answer Feedback Pill + Floating Delta Pop-up */}
        <AnimatePresence mode="wait">
          {me.lastFeedback && (
            <motion.div
              key={me.lastFeedback.id}
              initial={
                me.lastFeedback.correct
                  ? { opacity: 0, y: -6, scale: 0.96 }
                  : { opacity: 0, x: -6 }
              }
              animate={{ opacity: 1, y: 0, x: 0, scale: 1 }}
              exit={{ opacity: 0 }}
              transition={{ type: 'spring', stiffness: 380, damping: 24 }}
              className={`rounded-xl px-3.5 py-2 flex items-center justify-between gap-2 text-xs font-extrabold shadow ${
                me.lastFeedback.correct
                  ? 'bg-emerald-400 text-slate-950'
                  : 'bg-rose-500 text-white'
              }`}
            >
              <span className="truncate">{me.lastFeedback.message}</span>
              {me.lastFeedback.deltaMeters !== 0 && (
                <span className="px-2 py-0.5 rounded-lg bg-black/20 font-display text-sm font-extrabold tabular-nums shrink-0">
                  {me.lastFeedback.deltaMeters > 0
                    ? `+${me.lastFeedback.deltaMeters}`
                    : me.lastFeedback.deltaMeters}{' '}
                  đ
                </span>
              )}
            </motion.div>
          )}
        </AnimatePresence>
      </div>

      {/* Game-Show Prompt Card + Stacked Tactile Answer Slats */}
      {me.currentQuestion && (
        <div className="flex-1 flex flex-col justify-center gap-3.5 mt-3 max-w-xl w-full mx-auto">
          {/* Spotlight Drama Banner placed directly in question reading zone */}
          <AnimatePresence>
            {liveAlert && liveAlert.mode === 'banner' && (() => {
              const visual = getEventVisual(liveAlert.event.kind, liveAlert.event.message);
              return (
                <motion.div
                  key={`qbanner-${liveAlert.event.id}`}
                  initial={{ opacity: 0, y: -10, scale: 0.95 }}
                  animate={{ opacity: 1, y: 0, scale: 1 }}
                  exit={{ opacity: 0, y: -6, scale: 0.96 }}
                  transition={{ type: 'spring', stiffness: 360, damping: 24 }}
                  className={`relative overflow-hidden rounded-2xl border-2 border-b-4 px-4 pt-2 pb-2.5 shadow-lg ${visual.bannerCls}`}
                >
                  <div className="flex items-center gap-2 text-xs font-extrabold leading-snug">
                    <span
                      className={`px-2 py-0.5 rounded-full font-display text-[10px] uppercase shrink-0 ${visual.badgeCls}`}
                    >
                      {visual.tag}
                    </span>
                    <span className="truncate">{liveAlert.event.message}</span>
                  </div>
                  <motion.div
                    initial={{ scaleX: 1 }}
                    animate={{ scaleX: 0 }}
                    transition={{ duration: 3, ease: 'linear' }}
                    className={`absolute inset-x-0 bottom-0 h-1 origin-left opacity-80 ${visual.barCls}`}
                  />
                </motion.div>
              );
            })()}
          </AnimatePresence>

          <motion.div
            key={me.currentQuestion.index}
            initial={{ opacity: 0, y: 8 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.2 }}
            className="arcade-card overflow-hidden"
          >
            <div className="bg-[#1E1B4B] px-5 py-3 border-b-[3px] border-amber-400 flex flex-wrap items-center justify-between gap-2">
              <div className="flex items-center gap-2">
                <span className="px-2.5 py-0.5 rounded-lg bg-amber-400 text-slate-950 font-display text-xs font-extrabold uppercase tracking-wider tabular-nums">
                  Câu #{me.currentQuestion.index}
                </span>
                <span className="text-xs font-extrabold text-sky-200 tabular-nums">
                  {me.correctCount} câu đúng
                </span>
              </div>
              <div className="flex items-center gap-1.5">
                {room.activeStadiumEvent && (
                  <span className="px-2.5 py-0.5 rounded-full bg-amber-300 text-slate-950 font-display text-[11px] font-extrabold">
                    {STADIUM_EVENTS_META[room.activeStadiumEvent.type].badge}
                  </span>
                )}
                {room.isFinalMinute && (
                  <span className="px-2.5 py-0.5 rounded-full bg-rose-500 text-white font-display text-[11px] font-extrabold">
                    60s CUỐI
                  </span>
                )}
                <span className="px-3 py-0.5 rounded-full bg-emerald-400 text-slate-950 font-display text-xs font-extrabold tabular-nums shadow-sm">
                  +{currentQuestionPoints} điểm
                </span>
              </div>
            </div>
            <div className="p-5 md:p-6">
              <p className="text-lg md:text-xl font-extrabold text-slate-950 leading-snug">
                {me.currentQuestion.prompt}
              </p>
            </div>
          </motion.div>

          <div className="grid grid-cols-1 gap-2.5">
            {me.currentQuestion.options.map((optText, idx) => {
              const style = OPTION_STYLES[idx];
              return (
                <motion.button
                  key={`${me.currentQuestion!.index}-${idx}`}
                  type="button"
                  disabled={isFrozen || Boolean(me.pendingWheel)}
                  whileTap={{ scale: 0.985 }}
                  onClick={() => handleAnswer(idx)}
                  className="group toy-btn relative overflow-hidden w-full min-h-[62px] pl-5 pr-4 py-3 rounded-2xl border-2 border-[#1E1B4B] bg-[#FFFDF8] hover:bg-amber-50 text-slate-950 text-left font-extrabold flex items-center justify-between gap-3 shadow-lg cursor-pointer disabled:opacity-50"
                >
                  <span
                    className={`absolute inset-y-0 left-0 w-2 ${style.stripe}`}
                    aria-hidden="true"
                  />
                  <div className="flex items-center gap-3.5 min-w-0">
                    <span
                      className={`w-10 h-10 rounded-full border-2 flex items-center justify-center font-display text-lg font-extrabold shrink-0 shadow-xs ${style.coin}`}
                    >
                      {style.label}
                    </span>
                    <span className="text-base md:text-[17px] leading-snug">{optText}</span>
                  </div>
                  <span className="hidden sm:inline-block px-2.5 py-1 rounded-full bg-slate-100 group-hover:bg-indigo-950 group-hover:text-amber-300 text-slate-500 text-[11px] font-extrabold tracking-wide transition-colors shrink-0">
                    CHỌN
                  </span>
                </motion.button>
              );
            })}
          </div>
        </div>
      )}
    </div>
  );
}
