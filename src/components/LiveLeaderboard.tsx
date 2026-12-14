import { motion } from 'motion/react';
import { CharacterAvatar } from './CharacterAvatar';
import type { PublicPlayerView } from '@shared/types';

interface LiveLeaderboardProps {
  players: PublicPlayerView[];
  targetDistance: number;
  streakTarget: number;
  isFinalMinute: boolean;
  serverTime: number;
}

const SPRING_LAYOUT = {
  type: 'spring' as const,
  stiffness: 350,
  damping: 30,
};

function StatusTag({
  player,
  serverTime,
}: {
  player: PublicPlayerView;
  serverTime: number;
}) {
  if (player.activeDebuff?.type === 'ICE') {
    const secs = Math.max(0, Math.ceil((player.activeDebuff.expiresAt - serverTime) / 1000));
    return (
      <span className="px-2.5 py-0.5 rounded-full text-[11px] font-extrabold bg-sky-500 text-white tabular-nums shadow-xs">
        Băng · {secs}s
      </span>
    );
  }
  if (player.activeDebuff?.type === 'BOMB') {
    const secs = Math.max(0, Math.ceil((player.activeDebuff.expiresAt - serverTime) / 1000));
    return (
      <span className="px-2.5 py-0.5 rounded-full text-[11px] font-extrabold bg-rose-600 text-white tabular-nums animate-pulse shadow-xs">
        Bom · {secs}s
      </span>
    );
  }
  if (player.isSpinning) {
    return (
      <span className="px-2.5 py-0.5 rounded-full text-[11px] font-extrabold bg-amber-400 text-slate-950">
        Đang quay!
      </span>
    );
  }
  if (serverTime < player.doublePointsUntil) {
    const secs = Math.max(0, Math.ceil((player.doublePointsUntil - serverTime) / 1000));
    return (
      <span className="px-2.5 py-0.5 rounded-full text-[11px] font-extrabold bg-blue-600 text-white tabular-nums">
        x2 · {secs}s
      </span>
    );
  }
  if (player.isFever) {
    return (
      <span className="px-2.5 py-0.5 rounded-full text-[11px] font-extrabold bg-gradient-to-r from-orange-500 to-rose-600 text-white">
        FEVER +25
      </span>
    );
  }
  return null;
}

function RankDelta({ delta }: { delta: number }) {
  if (delta > 0) {
    return (
      <span className="px-1.5 py-0.5 rounded-md bg-emerald-500 text-white text-[10px] font-extrabold tabular-nums">
        ▲{delta}
      </span>
    );
  }
  if (delta < 0) {
    return (
      <span className="px-1.5 py-0.5 rounded-md bg-rose-500 text-white text-[10px] font-extrabold tabular-nums">
        ▼{Math.abs(delta)}
      </span>
    );
  }
  return null;
}

function CrownSvg({ color }: { color: string }) {
  return (
    <svg viewBox="0 0 24 18" className="w-6 h-4 drop-shadow-xs">
      <path
        d="M2 15 L4 4 L9 9 L12 2 L15 9 L20 4 L22 15 Z"
        fill={color}
        stroke="#1E1B4B"
        strokeWidth="1.8"
        strokeLinejoin="round"
      />
    </svg>
  );
}

function getRowSurface(player: PublicPlayerView): string {
  if (player.activeDebuff?.type === 'BOMB') {
    return 'border-rose-500 bg-rose-50 animate-shake';
  }
  if (player.activeDebuff?.type === 'ICE') {
    return 'border-sky-400 bg-sky-50';
  }
  if (player.isFever) {
    return 'border-orange-400 bg-orange-50 ring-2 ring-orange-300/60';
  }
  return 'border-slate-200 bg-slate-50/90';
}

export function LiveLeaderboard({
  players,
  targetDistance: _targetDistance,
  streakTarget,
  isFinalMinute,
  serverTime,
}: LiveLeaderboardProps) {
  const maxScore = Math.max(
    500,
    players.reduce((m, p) => Math.max(m, p.distance), 0)
  );

  const feverCount = players.filter((p) => p.isFever).length;
  const top3 = players.slice(0, 3);
  const rest = players.slice(3);

  const podiumSlots = [
    {
      player: top3[1],
      place: 2,
      label: 'HẠNG 2',
      crown: '#CBD5E1',
      pillarHeight: 'h-[72px]',
      pillarCls:
        'bg-gradient-to-b from-slate-100 via-slate-200 to-slate-300 border-2 border-slate-500 border-b-[6px] text-slate-950',
      badgeCls: 'bg-slate-700 text-white',
    },
    {
      player: top3[0],
      place: 1,
      label: 'VÔ ĐỊCH',
      crown: '#FACC15',
      pillarHeight: 'h-[104px]',
      pillarCls:
        'bg-gradient-to-b from-amber-200 via-amber-300 to-amber-400 border-2 border-amber-700 border-b-[7px] text-indigo-950 shadow-xl',
      badgeCls: 'bg-indigo-950 text-amber-300',
    },
    {
      player: top3[2],
      place: 3,
      label: 'HẠNG 3',
      crown: '#FB923C',
      pillarHeight: 'h-[54px]',
      pillarCls:
        'bg-gradient-to-b from-orange-100 via-orange-200 to-orange-300 border-2 border-orange-500 border-b-[6px] text-slate-950',
      badgeCls: 'bg-orange-600 text-white',
    },
  ];

  return (
    <div
      className={`arcade-card flex-1 p-5 md:p-6 flex flex-col gap-5 min-h-0 transition-all ${
        isFinalMinute ? 'ring-4 ring-amber-300 border-rose-600' : ''
      }`}
    >
      {/* Header */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h2 className="font-display text-2xl md:text-3xl font-extrabold text-indigo-950 tracking-tight">
            BẢNG VÀNG TRỰC TIẾP
          </h2>
          <p className="text-xs font-bold text-slate-500 tabular-nums">
            {players.length} người chơi · Đúng +50 điểm (60s cuối +100) · Chuỗi 5 câu bật Fever (+25)
          </p>
        </div>

        <div className="flex items-center gap-2">
          {feverCount > 0 && (
            <span className="px-3 py-1 rounded-full bg-orange-500 text-white text-xs font-extrabold tabular-nums">
              {feverCount} đang FEVER
            </span>
          )}
        </div>
      </div>

      {/* Top 3 Live Stepped Podium (2 - 1 - 3) */}
      <div className="rounded-3xl bg-gradient-to-b from-indigo-50/90 to-slate-100/80 border-2 border-indigo-100 px-3 pt-5 pb-3 md:px-6 md:pt-6">
        <div className="grid grid-cols-3 gap-2.5 md:gap-5 items-end">
          {podiumSlots.map(
            ({ player, place, label, crown, pillarHeight, pillarCls, badgeCls }) =>
              player ? (
                <motion.div
                  key={player.id}
                  layout
                  transition={SPRING_LAYOUT}
                  className="flex flex-col items-center min-w-0"
                >
                  {/* Avatar + Crown + Name hovering above podium step */}
                  <div className="flex flex-col items-center text-center w-full mb-2.5 min-w-0">
                    <div
                      className={`relative mb-1.5 ${
                        player.activeDebuff?.type === 'BOMB' ? 'animate-shake' : ''
                      }`}
                    >
                      <div className="absolute -top-3.5 left-1/2 -translate-x-1/2 z-10">
                        <CrownSvg color={crown} />
                      </div>
                      <CharacterAvatar
                        avatarId={player.avatarId}
                        className={`${
                          place === 1 ? 'w-14 h-14 md:w-16 md:h-16' : 'w-11 h-11 md:w-14 md:h-14'
                        } ${player.isFever ? 'ring-3 ring-orange-500' : ''}`}
                      />
                      <span
                        className={`hidden sm:inline-block absolute -bottom-1.5 left-1/2 -translate-x-1/2 px-2 py-0.5 rounded-full text-[9px] font-extrabold tracking-wider uppercase whitespace-nowrap shadow-xs ${badgeCls}`}
                      >
                        {label}
                      </span>
                    </div>

                    <div className="flex items-center justify-center gap-1 w-full px-1 min-w-0 mt-1">
                      <span
                        className={`font-display font-extrabold truncate text-slate-950 ${
                          place === 1 ? 'text-base md:text-lg' : 'text-sm md:text-base'
                        }`}
                      >
                        {player.name}
                      </span>
                      <RankDelta delta={player.rankDelta} />
                    </div>

                    <div className="mt-0.5 min-h-[20px] flex items-center justify-center">
                      <StatusTag player={player} serverTime={serverTime} />
                      {!player.activeDebuff &&
                        !player.isSpinning &&
                        serverTime >= player.doublePointsUntil &&
                        !player.isFever && (
                          <span className="text-[11px] font-bold text-slate-500 tabular-nums truncate">
                            Nón {player.wheelProgress}/{streakTarget} · {player.correctCount} đúng
                          </span>
                        )}
                    </div>
                  </div>

                  {/* Stepped Podium Pedestal */}
                  <div
                    className={`w-full ${pillarHeight} ${pillarCls} rounded-t-2xl px-2 flex flex-col items-center justify-center text-center`}
                  >
                    <div className="flex items-baseline justify-center gap-1.5 flex-wrap">
                      <span
                        className={`font-display font-extrabold tabular-nums leading-none ${
                          place === 1 ? 'text-xl md:text-2xl' : 'text-base md:text-xl'
                        }`}
                      >
                        #{place}
                      </span>
                      <span className="opacity-45 font-extrabold hidden sm:inline">·</span>
                      <span
                        className={`font-display font-extrabold tabular-nums leading-none ${
                          place === 1 ? 'text-xl md:text-3xl' : 'text-base md:text-2xl'
                        }`}
                      >
                        {player.distance.toLocaleString('vi-VN')}
                      </span>
                      <span className="text-[10px] font-extrabold uppercase opacity-75">đ</span>
                    </div>
                  </div>
                </motion.div>
              ) : (
                <div key={place} className="flex flex-col items-center min-w-0">
                  <div className="text-[11px] font-extrabold text-slate-400 mb-2">
                    Chờ Top #{place}
                  </div>
                  <div
                    className={`w-full ${pillarHeight} rounded-t-2xl border-2 border-dashed border-slate-300 bg-white/60 flex items-center justify-center font-display font-extrabold text-slate-400 text-lg`}
                  >
                    #{place}
                  </div>
                </div>
              )
          )}
        </div>
      </div>

      {/* Ranks #4+ Grid */}
      {rest.length > 0 && (
        <div className="flex-1 min-h-0 flex flex-col gap-2">
          <div className="flex items-center justify-between text-xs font-extrabold uppercase tracking-wider text-slate-500">
            <span>Nhóm bám đuổi (#4 – #{players.length})</span>
            <span className="tabular-nums">{rest.length} người chơi</span>
          </div>
          <div className="flex-1 overflow-y-auto pr-1 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-2.5 content-start">
          {rest.map((player) => {
            const pct = Math.min(100, Math.round((player.distance / maxScore) * 100));

            return (
              <motion.div
                key={player.id}
                layout
                transition={SPRING_LAYOUT}
                className={`rounded-2xl border-2 px-3.5 py-2.5 flex flex-col gap-2 ${getRowSurface(
                  player
                )}`}
              >
                <div className="flex items-center justify-between gap-2">
                  <div className="flex items-center gap-2 min-w-0">
                    <span className="font-display font-extrabold text-base text-slate-500 w-7 shrink-0 tabular-nums">
                      #{player.rank}
                    </span>
                    <RankDelta delta={player.rankDelta} />
                    <CharacterAvatar avatarId={player.avatarId} className="w-8 h-8 rounded-xl" />
                    <span className="font-extrabold text-sm text-slate-900 truncate">
                      {player.name}
                    </span>
                    <StatusTag player={player} serverTime={serverTime} />
                  </div>

                  <div className="flex items-center gap-2 shrink-0">
                    {/* Mini Wheel Streak Dots */}
                    <div className="hidden sm:flex items-center gap-1" title="Chuỗi quay nón">
                      {Array.from({ length: streakTarget }, (_, idx) => idx + 1).map((step) => (
                        <span
                          key={step}
                          className={`w-2 h-2 rounded-full ${
                            player.wheelProgress >= step ? 'bg-amber-400' : 'bg-slate-300'
                          }`}
                        />
                      ))}
                    </div>

                    <span className="font-display font-extrabold text-lg text-indigo-700 tabular-nums">
                      {player.distance.toLocaleString('vi-VN')} đ
                    </span>
                  </div>
                </div>

                {/* Progress bar */}
                <div className="w-full h-2 rounded-full bg-slate-200 overflow-hidden">
                  <div
                    style={{ width: `${pct}%`, backgroundColor: player.color }}
                    className="h-full rounded-full transition-all duration-500 ease-[cubic-bezier(0.22,1,0.36,1)]"
                  />
                </div>
              </motion.div>
            );
          })}
          </div>
        </div>
      )}
    </div>
  );
}
