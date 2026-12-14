import { useState } from 'react';
import { motion } from 'motion/react';
import { RACER_AVATARS } from '@shared/constants';
import { CharacterAvatar } from '../components/CharacterAvatar';

interface HomePageProps {
  onGoHost: () => void;
  onGoPlay: (pin?: string) => void;
}

const WHEEL_SLICES = [
  { line1: '+150', color: '#F97316', text: '#FFFFFF' },
  { line1: 'Băng 8s', color: '#0EA5E9', text: '#FFFFFF' },
  { line1: 'Trộm 25%', color: '#14B8A6', text: '#0F172A' },
  { line1: 'Bom 12s', color: '#F43F5E', text: '#FFFFFF' },
  { line1: 'x1.5', color: '#22C55E', text: '#FFFFFF' },
  { line1: 'Đổi Top', color: '#FACC15', text: '#0F172A' },
  { line1: 'x2 (20s)', color: '#3B82F6', text: '#FFFFFF' },
  { line1: '-20%', color: '#475569', text: '#FFFFFF' },
];

const PARADE_IDS = [0, 1, 4, 6, 7, 8, 11, 14, 15, 16, 17, 23, 24, 25, 26, 29, 30, 31, 45, 49];

// 16 studio bulbs offset by half a step so 12 o'clock stays clear for the pointer
const STUDIO_BULBS = Array.from({ length: 16 }, (_, idx) => {
  const angleRad = (((idx + 0.5) * 360) / 16 - 90) * (Math.PI / 180);
  return {
    cx: 120 + 108 * Math.cos(angleRad),
    cy: 120 + 108 * Math.sin(angleRad),
    amber: idx % 2 === 0,
  };
});

export function HomePage({ onGoHost, onGoPlay }: HomePageProps) {
  const [quickPin, setQuickPin] = useState('');
  const sliceDeg = 360 / WHEEL_SLICES.length;

  const handleQuickJoin = (e: React.FormEvent) => {
    e.preventDefault();
    onGoPlay(quickPin.trim() || undefined);
  };

  return (
    <main className="min-h-[100dvh] flex flex-col justify-between overflow-hidden">
      {/* Top Studio Header */}
      <header className="w-full max-w-6xl mx-auto px-4 pt-5 md:px-10 flex items-center justify-between gap-4">
        <div className="inline-flex items-center gap-2.5 px-3.5 py-1.5 rounded-2xl bg-indigo-950/60 border border-white/20">
          <CharacterAvatar avatarId={4} className="w-7 h-7 rounded-xl" />
          <span className="font-display text-sm md:text-base font-extrabold text-white tracking-wide">
            Chiếc Nón Kỳ Tích
          </span>
        </div>

        <div className="flex items-center gap-2.5">
          <span className="hidden sm:inline-block px-3.5 py-1.5 rounded-full bg-white/15 border border-white/20 text-xs font-extrabold text-amber-200">
            50 Nhân Vật
          </span>
          <button
            type="button"
            onClick={onGoHost}
            className="toy-btn px-4 py-2 rounded-xl bg-emerald-500 border-2 border-emerald-800 text-white font-display text-xs md:text-sm font-extrabold cursor-pointer"
          >
            MỞ MÀN HÌNH CHIẾU
          </button>
        </div>
      </header>

      {/* Center Stage */}
      <section className="w-full max-w-6xl mx-auto px-4 py-6 md:px-10 my-auto">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 items-center">
          {/* Left: Clean 2-line Poster Title + Quick PIN Box */}
          <motion.div
            initial={{ opacity: 0, y: 18 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ type: 'spring', stiffness: 250, damping: 22 }}
            className="lg:col-span-6 space-y-6 text-center lg:text-left"
          >
            <h1 className="font-display text-5xl sm:text-6xl lg:text-7xl font-extrabold text-white tracking-tight leading-[1.02] drop-shadow-[0_5px_0_rgba(30,27,75,0.85)]">
              Chiếc Nón
              <span className="block text-amber-300">Kỳ Tích</span>
            </h1>

            {/* Quick-Join Arcade Card */}
            <form
              onSubmit={handleQuickJoin}
              className="arcade-card p-4 sm:p-5 max-w-lg mx-auto lg:mx-0 space-y-3"
            >
              <div className="flex flex-col sm:flex-row items-stretch gap-2.5">
                <input
                  type="text"
                  inputMode="numeric"
                  maxLength={6}
                  value={quickPin}
                  onChange={(e) => setQuickPin(e.target.value)}
                  placeholder="Nhập mã PIN..."
                  className="min-w-0 w-full h-13 sm:flex-1 px-4 rounded-2xl border-2 border-slate-300 focus:border-indigo-700 outline-none font-display text-xl font-extrabold tracking-widest text-center text-indigo-950 tabular-nums"
                />
                <button
                  type="submit"
                  className="toy-btn h-13 px-6 rounded-2xl bg-amber-400 border-2 border-amber-700 text-slate-950 font-display text-lg font-extrabold cursor-pointer shrink-0 flex items-center justify-center whitespace-nowrap"
                >
                  VÀO CHƠI!
                </button>
              </div>
              <div className="text-center sm:text-left">
                <button
                  type="button"
                  onClick={() => onGoPlay()}
                  className="text-xs font-extrabold text-indigo-700 hover:underline cursor-pointer"
                >
                  Mở trang chọn nhân vật →
                </button>
              </div>
            </form>
          </motion.div>

          {/* Right: Perfectly Aligned Auto-Spinning Game-Show Wheel */}
          <motion.div
            initial={{ opacity: 0, scale: 0.9 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ type: 'spring', stiffness: 220, damping: 20, delay: 0.08 }}
            className="lg:col-span-6 flex justify-center"
          >
            <div className="relative w-72 h-72 sm:w-88 sm:h-88 aspect-square">
              {/* Layer 1: Static Outer Bezel + 16 Studio Bulbs */}
              <svg
                viewBox="0 0 240 240"
                className="absolute inset-0 w-full h-full drop-shadow-[0_22px_36px_rgba(15,23,42,0.75)]"
              >
                <circle
                  cx="120"
                  cy="120"
                  r="116"
                  fill="#1E1B4B"
                  stroke="#FACC15"
                  strokeWidth="4"
                />
                {STUDIO_BULBS.map((bulb, idx) => (
                  <circle
                    key={idx}
                    cx={bulb.cx}
                    cy={bulb.cy}
                    r="3.2"
                    fill={bulb.amber ? '#FDE047' : '#FFFFFF'}
                  />
                ))}
              </svg>

              {/* Layer 2: Auto-Spinning 8-Wedge Wheel (exact 85% inner circle -> inset 7.5%) */}
              <motion.div
                animate={{ rotate: 360 }}
                transition={{ repeat: Infinity, duration: 16, ease: 'linear' }}
                className="absolute inset-[7.5%] rounded-full overflow-hidden"
              >
                <svg viewBox="0 0 200 200" className="w-full h-full block">
                  {WHEEL_SLICES.map((item, idx) => {
                    const startDeg = idx * sliceDeg - 90;
                    const endDeg = startDeg + sliceDeg;
                    const startRad = (startDeg * Math.PI) / 180;
                    const endRad = (endDeg * Math.PI) / 180;
                    const x1 = 100 + 99 * Math.cos(startRad);
                    const y1 = 100 + 99 * Math.sin(startRad);
                    const x2 = 100 + 99 * Math.cos(endRad);
                    const y2 = 100 + 99 * Math.sin(endRad);
                    const midDeg = idx * sliceDeg + sliceDeg / 2;

                    return (
                      <g key={item.line1}>
                        <path
                          d={`M 100 100 L ${x1} ${y1} A 99 99 0 0 1 ${x2} ${y2} Z`}
                          fill={item.color}
                          stroke="#1e1b4b"
                          strokeWidth="2.2"
                        />
                        <text
                          x="155"
                          y="100"
                          textAnchor="middle"
                          dominantBaseline="central"
                          fill={item.text}
                          fontSize="10.5"
                          fontWeight="900"
                          transform={`rotate(${midDeg - 90} 100 100)`}
                        >
                          {item.line1}
                        </text>
                      </g>
                    );
                  })}
                  <circle
                    cx="100"
                    cy="100"
                    r="98.5"
                    fill="none"
                    stroke="#1e1b4b"
                    strokeWidth="3"
                  />
                </svg>
              </motion.div>

              {/* Layer 3: Static Center Hub & 12 o'clock Pointer in exact same 240x240 coordinate space */}
              <svg
                viewBox="0 0 240 240"
                className="absolute inset-0 w-full h-full pointer-events-none"
              >
                <polygon
                  points="108,2 132,2 120,24"
                  fill="#FACC15"
                  stroke="#1E1B4B"
                  strokeWidth="3"
                  strokeLinejoin="round"
                />
                <circle
                  cx="120"
                  cy="120"
                  r="20"
                  fill="#1E1B4B"
                  stroke="#FACC15"
                  strokeWidth="4.5"
                />
                <circle cx="120" cy="120" r="6" fill="#FACC15" />
              </svg>
            </div>
          </motion.div>
        </div>
      </section>

      {/* Bottom Scrolling Character Showcase Strip */}
      <footer className="w-full py-3.5 bg-indigo-950/55 border-t-2 border-white/15 overflow-hidden">
        <div className="animate-mascot-marquee gap-3 px-3">
          {[...PARADE_IDS, ...PARADE_IDS].map((id, idx) => (
            <div
              key={`${id}-${idx}`}
              className="flex items-center gap-2 px-3 py-1.5 rounded-2xl bg-white/95 border-2 border-indigo-950 border-b-4 shrink-0 shadow-sm"
            >
              <CharacterAvatar avatarId={id} className="w-8 h-8 rounded-xl" />
              <span className="font-display text-xs font-extrabold text-indigo-950 whitespace-nowrap">
                {RACER_AVATARS[id]?.label}
              </span>
            </div>
          ))}
        </div>
      </footer>
    </main>
  );
}
