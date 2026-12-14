import { useEffect, useState } from 'react';
import { motion } from 'motion/react';
import { POWERUP_META, WHEEL_SLOTS } from '@shared/constants';
import { CharacterAvatar } from './CharacterAvatar';
import type { PlayerPrivateState } from '@shared/types';

interface SpinWheelModalProps {
  pendingWheel: NonNullable<PlayerPrivateState['pendingWheel']>;
  serverTime: number;
  onSelectTarget: (targetId: string) => void;
  pickError: string | null;
}

const WEDGE_ITEMS = [
  { type: 'ROCKET' as const, line1: '+150', line2: 'Tên lửa', color: '#F97316', textColor: '#FFFFFF' },
  { type: 'ICE' as const, line1: 'Băng', line2: 'Khóa 8s', color: '#0EA5E9', textColor: '#FFFFFF' },
  { type: 'STEAL' as const, line1: 'Trộm', line2: '25% điểm', color: '#14B8A6', textColor: '#0F172A' },
  { type: 'BOMB' as const, line1: 'Bom', line2: '12s (-150)', color: '#F43F5E', textColor: '#FFFFFF' },
  { type: 'MULTIPLY_1_5' as const, line1: 'x1.5', line2: 'Tổng điểm', color: '#22C55E', textColor: '#FFFFFF' },
  { type: 'SWAP' as const, line1: 'Hoán đổi', line2: 'Top 1', color: '#FACC15', textColor: '#0F172A' },
  { type: 'DOUBLE_BUFF' as const, line1: 'x2', line2: 'Trong 20s', color: '#3B82F6', textColor: '#FFFFFF' },
  { type: 'TAX_PENALTY' as const, line1: '-20%', line2: 'Sét đánh', color: '#475569', textColor: '#FFFFFF' },
];

const SLICE_DEG = 360 / WEDGE_ITEMS.length;

export function SpinWheelModal({
  pendingWheel,
  serverTime,
  onSelectTarget,
  pickError,
}: SpinWheelModalProps) {
  const [rotation, setRotation] = useState(0);
  const [landed, setLanded] = useState(false);

  const outcomeIdx = Math.max(0, WHEEL_SLOTS.indexOf(pendingWheel.outcome));
  const meta = POWERUP_META[pendingWheel.outcome];

  useEffect(() => {
    const centerAngle = outcomeIdx * SLICE_DEG + SLICE_DEG / 2;
    const targetMod = (360 - centerAngle + 360) % 360;
    const totalDeg = 360 * 5 + targetMod;

    const raf = requestAnimationFrame(() => {
      setRotation(totalDeg);
    });
    const timer = setTimeout(() => {
      setLanded(true);
    }, 2600);

    return () => {
      cancelAnimationFrame(raf);
      clearTimeout(timer);
    };
  }, [outcomeIdx, pendingWheel.spinsAt]);

  const targetSecsLeft =
    pendingWheel.targetDeadlineAt !== null
      ? Math.max(0, Math.ceil((pendingWheel.targetDeadlineAt - serverTime) / 1000))
      : 5;

  const isSteal = pendingWheel.outcome === 'STEAL';

  return (
    <div className="fixed inset-0 z-50 bg-indigo-950/80 backdrop-blur-md flex items-center justify-center p-4">
      <motion.div
        initial={{ opacity: 0, scale: 0.9, y: 12 }}
        animate={{ opacity: 1, scale: 1, y: 0 }}
        transition={{ type: 'spring', stiffness: 320, damping: 22 }}
        className="w-full max-w-md arcade-card p-5 md:p-6 text-center"
      >
        {!pendingWheel.awaitingTarget ? (
          <>
            <div className="inline-block px-3.5 py-1 rounded-full bg-amber-400 text-slate-950 font-display font-extrabold text-xs uppercase tracking-wider border border-amber-600 mb-2">
              ĐỦ CHUỖI 3 CÂU ĐÚNG!
            </div>
            <h2 className="font-display text-2xl font-extrabold text-indigo-950 mb-4">
              QUAY CHIẾC NÓN KỲ TÍCH
            </h2>

            {/* Pointer + 8-Wedge SVG Wheel */}
            <div className="relative w-72 h-72 mx-auto my-2">
              <div className="absolute -top-3 left-1/2 -translate-x-1/2 z-20 w-0 h-0 border-l-[14px] border-r-[14px] border-t-[24px] border-l-transparent border-r-transparent border-t-indigo-950 drop-shadow-md" />

              <div
                style={{
                  transform: `rotate(${rotation}deg)`,
                  transition: 'transform 2.55s cubic-bezier(0.12, 0.85, 0.22, 1)',
                }}
                className="w-full h-full rounded-full border-[7px] border-indigo-950 ring-4 ring-amber-400 shadow-2xl overflow-hidden"
              >
                <svg viewBox="0 0 200 200" className="w-full h-full">
                  {WEDGE_ITEMS.map((item, idx) => {
                    const startDeg = idx * SLICE_DEG - 90;
                    const endDeg = startDeg + SLICE_DEG;
                    const startRad = (startDeg * Math.PI) / 180;
                    const endRad = (endDeg * Math.PI) / 180;
                    const x1 = 100 + 100 * Math.cos(startRad);
                    const y1 = 100 + 100 * Math.sin(startRad);
                    const x2 = 100 + 100 * Math.cos(endRad);
                    const y2 = 100 + 100 * Math.sin(endRad);
                    const midDeg = idx * SLICE_DEG + SLICE_DEG / 2;

                    return (
                      <g key={item.type}>
                        <path
                          d={`M 100 100 L ${x1} ${y1} A 100 100 0 0 1 ${x2} ${y2} Z`}
                          fill={item.color}
                          stroke="#1e1b4b"
                          strokeWidth="2"
                        />
                        <g transform={`rotate(${midDeg - 90} 100 100)`}>
                          <text
                            x="156"
                            y="95"
                            textAnchor="middle"
                            dominantBaseline="central"
                            fill={item.textColor}
                            fontSize="11"
                            fontWeight="900"
                          >
                            {item.line1}
                          </text>
                          <text
                            x="156"
                            y="106"
                            textAnchor="middle"
                            dominantBaseline="central"
                            fill={item.textColor}
                            fontSize="7"
                            fontWeight="800"
                            opacity="0.92"
                          >
                            {item.line2}
                          </text>
                        </g>
                      </g>
                    );
                  })}
                  <circle
                    cx="100"
                    cy="100"
                    r="18"
                    fill="#1E1B4B"
                    stroke="#FACC15"
                    strokeWidth="4"
                  />
                </svg>
              </div>
            </div>

            <div className="mt-5 min-h-12 flex items-center justify-center">
              {landed ? (
                <motion.div
                  initial={{ scale: 0.8, opacity: 0 }}
                  animate={{ scale: 1, opacity: 1 }}
                  transition={{ type: 'spring', stiffness: 360, damping: 18 }}
                  style={{ backgroundColor: meta.color, color: meta.textColor }}
                  className="px-5 py-2.5 rounded-2xl border-2 border-indigo-950 font-display font-extrabold text-base shadow-lg"
                >
                  {pendingWheel.outcome === 'TAX_PENALTY' ? 'Ô rủi ro: ' : 'TRÚNG: '}
                  {meta.label}
                </motion.div>
              ) : (
                <div className="text-sm font-extrabold text-indigo-700">
                  Đang quay siêu tốc...
                </div>
              )}
            </div>
          </>
        ) : (
          <>
            <div className="inline-block px-3 py-1 rounded-full bg-rose-500 text-white font-display font-extrabold text-xs mb-2 tabular-nums">
              Tự chọn sau {targetSecsLeft}s
            </div>

            <h2 className="font-display text-2xl font-extrabold text-indigo-950">
              {pendingWheel.outcome === 'ICE'
                ? 'Chọn đối thủ ĐÓNG BĂNG (8s)'
                : isSteal
                ? 'Chọn đối thủ TRỘM 25% ĐIỂM'
                : 'Chọn đối thủ GẮN BOM (12s)'}
            </h2>
            <p className="text-xs font-bold text-slate-500 mt-1 mb-3">
              Chạm nhanh một người bên dưới để ra đòn!
            </p>

            {pickError && (
              <div className="mb-2.5 px-3 py-2 rounded-xl bg-rose-50 border border-rose-300 text-rose-700 text-xs font-bold">
                {pickError}
              </div>
            )}

            <div className="space-y-2 max-h-72 overflow-y-auto text-left pr-0.5">
              {pendingWheel.candidates.map((cand) => {
                const disabled = Boolean(cand.protectedReason);
                return (
                  <button
                    key={cand.id}
                    type="button"
                    disabled={disabled}
                    onClick={() => onSelectTarget(cand.id)}
                    className={`w-full flex items-center justify-between px-3.5 py-2.5 rounded-2xl border-2 font-extrabold transition ${
                      disabled
                        ? 'bg-slate-100 border-slate-200 text-slate-400 cursor-not-allowed'
                        : 'toy-btn bg-amber-50 hover:bg-amber-200 border-indigo-950 text-slate-950 cursor-pointer'
                    }`}
                  >
                    <div className="flex items-center gap-2.5 min-w-0">
                      <span className="font-display text-sm font-extrabold w-6 text-slate-500 tabular-nums">
                        #{cand.rank}
                      </span>
                      <CharacterAvatar avatarId={cand.avatarId} className="w-8 h-8 rounded-xl" />
                      <span className="truncate text-sm">{cand.name}</span>
                    </div>
                    <div className="shrink-0 text-right ml-2">
                      <div className="font-display font-extrabold text-sm text-indigo-700 tabular-nums">
                        {cand.distance.toLocaleString('vi-VN')} điểm
                      </div>
                      {isSteal && !disabled && cand.stealPreviewMeters !== undefined && (
                        <div className="text-[11px] font-extrabold text-teal-700 tabular-nums">
                          Trộm +{cand.stealPreviewMeters.toLocaleString('vi-VN')} đ
                        </div>
                      )}
                      {cand.protectedReason && (
                        <div className="text-[10px] font-bold text-slate-500">
                          {cand.protectedReason}
                        </div>
                      )}
                    </div>
                  </button>
                );
              })}
            </div>
          </>
        )}
      </motion.div>
    </div>
  );
}
