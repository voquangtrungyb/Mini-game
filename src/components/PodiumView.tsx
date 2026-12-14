import { useEffect } from 'react';
import confetti from 'canvas-confetti';
import { motion } from 'motion/react';
import { ArrowCounterClockwise } from '@phosphor-icons/react';
import { CharacterAvatar } from './CharacterAvatar';
import type { PublicPlayerView } from '@shared/types';
import { sfx } from '../utils/sound';

interface PodiumViewProps {
  players: PublicPlayerView[];
  onPlayAgain: () => void;
}

const EASE_OUT_EXPO = [0.22, 1, 0.36, 1] as const;

export function PodiumView({ players, onPlayAgain }: PodiumViewProps) {
  useEffect(() => {
    sfx.playVictory();
    const fire = () => {
      void confetti({
        particleCount: 95,
        spread: 85,
        origin: { y: 0.58 },
      });
    };
    fire();
    const timer = setTimeout(fire, 700);
    return () => clearTimeout(timer);
  }, []);

  const top1 = players[0];
  const top2 = players[1];
  const top3 = players[2];

  const podiumOrder = [
    {
      player: top2,
      place: 2,
      delay: 0.15,
      height: 'h-36',
      pillar: 'bg-slate-200 border-3 border-indigo-950 text-slate-900',
      badge: 'bg-slate-200 text-slate-950',
    },
    {
      player: top1,
      place: 1,
      delay: 0.05,
      height: 'h-48',
      pillar: 'bg-amber-400 border-3 border-indigo-950 text-slate-950 shadow-2xl',
      badge: 'bg-amber-400 text-slate-950',
    },
    {
      player: top3,
      place: 3,
      delay: 0.25,
      height: 'h-28',
      pillar: 'bg-orange-300 border-3 border-indigo-950 text-slate-950',
      badge: 'bg-orange-300 text-slate-950',
    },
  ];

  return (
    <div className="min-h-[100dvh] px-4 py-8 md:px-10 flex flex-col items-center justify-between">
      <motion.div
        initial={{ opacity: 0, y: 16 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.5, ease: EASE_OUT_EXPO }}
        className="text-center"
      >
        <div className="inline-block -rotate-1 px-4 py-1 rounded-2xl bg-amber-400 text-slate-950 font-display font-extrabold text-xs tracking-wider uppercase border-2 border-indigo-950 mb-3">
          KẾT QUẢ CHUNG CUỘC
        </div>
        <h1 className="font-display text-4xl md:text-5xl font-extrabold text-white drop-shadow-[0_4px_0_rgba(30,27,75,0.7)]">
          BỤC VINH QUANG TOP 3
        </h1>
      </motion.div>

      {/* Top 3 Podium */}
      <div className="w-full max-w-4xl grid grid-cols-3 gap-3 md:gap-5 items-end my-8">
        {podiumOrder.map(({ player, place, delay, height, pillar, badge }) => (
          <motion.div
            key={place}
            initial={{ opacity: 0, y: 32 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6, delay, ease: EASE_OUT_EXPO }}
            className="flex flex-col items-center"
          >
            {player ? (
              <>
                <span className={`px-3 py-0.5 rounded-full text-xs font-extrabold border-2 border-indigo-950 mb-2 ${badge}`}>
                  TOP {place}
                </span>
                <CharacterAvatar avatarId={player.avatarId} className="w-16 h-16 md:w-20 md:h-20 mb-2" />
                <div className="font-display font-extrabold text-lg md:text-2xl text-white text-center truncate max-w-full drop-shadow">
                  {player.name}
                </div>
                <div className="font-display font-extrabold text-amber-300 text-xl md:text-2xl mb-3 tabular-nums">
                  {player.distance.toLocaleString('vi-VN')} điểm
                </div>
                <div
                  className={`w-full ${height} ${pillar} rounded-t-3xl flex flex-col items-center justify-center px-2`}
                >
                  <span className="font-display text-4xl md:text-5xl font-extrabold tabular-nums">
                    #{place}
                  </span>
                  <span className="text-xs font-extrabold opacity-80 mt-1 text-center tabular-nums">
                    {player.correctCount} đúng · {player.wrongCount} sai
                  </span>
                </div>
              </>
            ) : (
              <div
                className={`w-full ${height} bg-white/10 border-2 border-dashed border-white/25 rounded-t-3xl`}
              />
            )}
          </motion.div>
        ))}
      </div>

      {/* Full Rankings */}
      <div className="w-full max-w-4xl arcade-card p-5 md:p-6">
        <div className="flex flex-wrap items-center justify-between gap-3 mb-4">
          <h2 className="font-display font-extrabold text-xl text-indigo-950">
            Bảng xếp hạng toàn lớp ({players.length} người chơi)
          </h2>
          <button
            type="button"
            onClick={onPlayAgain}
            className="toy-btn inline-flex items-center gap-2 px-5 py-2.5 rounded-2xl bg-emerald-500 border-2 border-emerald-800 text-white font-display text-base font-extrabold cursor-pointer"
          >
            <ArrowCounterClockwise weight="bold" className="w-4 h-4" />
            CHƠI VÁN MỚI
          </button>
        </div>

        <div className="max-h-60 overflow-y-auto divide-y divide-slate-100 pr-1">
          {players.map((p) => (
            <div key={p.id} className="py-2.5 px-2 flex items-center justify-between text-sm">
              <div className="flex items-center gap-3 min-w-0">
                <span className="w-8 font-display font-extrabold text-slate-500 tabular-nums">
                  #{p.rank}
                </span>
                <CharacterAvatar avatarId={p.avatarId} className="w-8 h-8 rounded-xl" />
                <span className="font-extrabold text-slate-900 truncate">{p.name}</span>
              </div>
              <div className="flex items-center gap-4 shrink-0 ml-2">
                <span className="text-xs font-bold text-slate-500 tabular-nums">
                  {p.correctCount} đúng · {p.wrongCount} sai
                </span>
                <span className="font-display font-extrabold text-indigo-700 w-24 text-right tabular-nums">
                  {p.distance.toLocaleString('vi-VN')} điểm
                </span>
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
