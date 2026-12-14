import type { PowerUpType, StadiumEventType } from './types';

export const GAME_CONFIG = {
  DEFAULT_DURATION_MS: 6 * 60 * 1000, // 6 minutes
  FINAL_MINUTE_MS: 60 * 1000, // Last 60s
  TARGET_DISTANCE_M: 1000,
  NORMAL_STEP_M: 50,
  FINAL_MINUTE_STEP_M: 100,
  FEVER_STREAK_THRESHOLD: 5,
  FEVER_BONUS_M: 25,
  STREAK_TRIGGER: 3,
  FAST_WHEEL_STREAK_TRIGGER: 2,
  WHEEL_SPIN_MS: 3000,
  TARGET_PICK_TIMEOUT_MS: 5000,
  ROCKET_BOOST_M: 150,
  ICE_DURATION_MS: 8000,
  BOMB_DURATION_MS: 12000,
  BOMB_PENALTY_M: 150,
  BOMB_DEFUSE_BONUS_M: 50,
  DOUBLE_BUFF_DURATION_MS: 20000,
  STEAL_RATIO: 0.25,
  TAX_PENALTY_RATIO: 0.2,
  STADIUM_EVENT_INTERVAL_MS: 90000,
  STADIUM_EVENT_DURATION_MS: 30000,
  SUPPLY_DROP_BONUS_M: 100,
  MAX_PLAYERS: 60,
  COUNTDOWN_SECONDS: 3,
} as const;

export const STADIUM_EVENTS_META: Record<
  StadiumEventType,
  { title: string; description: string; badge: string }
> = {
  DOUBLE_METERS: {
    title: '💨 GIÓ THUẬN TOÀN SÂN!',
    description: 'Nhân đôi điểm cơ bản mỗi câu đúng trong 30s!',
    badge: '💨 x2 ĐIỂM',
  },
  FAST_WHEEL: {
    title: '⚡ CƠN MƯA CHIẾC NÓN!',
    description: 'Chỉ cần 2 câu đúng liên tiếp để mở Vòng quay 8 ô trong 30s!',
    badge: '⚡ 2 CÂU = QUAY',
  },
  SUPPLY_DROP: {
    title: '🎁 MƯA KHO BÁU +100 điểm!',
    description: 'Trả lời đúng 1 câu trong 30s nhận ngay +100 điểm thưởng nóng!',
    badge: '🎁 KHO BÁU +100',
  },
};

export const POWERUP_META: Record<
  PowerUpType,
  {
    label: string;
    shortLabel: string;
    description: string;
    color: string;
    textColor: string;
    needsTarget: boolean;
  }
> = {
  ROCKET: {
    label: 'Tên lửa (+150 điểm)',
    shortLabel: 'Tên lửa +150',
    description: 'Bứt tốc cộng thẳng +150 điểm!',
    color: '#EA580C',
    textColor: '#FFFFFF',
    needsTarget: false,
  },
  ICE: {
    label: 'Đạn Băng (8s)',
    shortLabel: 'Đạn Băng 8s',
    description: 'Khóa lượt trả lời 1 đối thủ trong 8 giây!',
    color: '#0284C7',
    textColor: '#FFFFFF',
    needsTarget: true,
  },
  STEAL: {
    label: 'Trộm 25% điểm',
    shortLabel: 'Trộm 25%',
    description: 'Chọn 1 đối thủ để cướp 25% số điểm của họ!',
    color: '#0D9488',
    textColor: '#FFFFFF',
    needsTarget: true,
  },
  BOMB: {
    label: 'Quả Bom (12s)',
    shortLabel: 'Quả Bom -150',
    description: 'Gắn bom 12s! Không gỡ kịp mất -150 điểm (gỡ được phản công -50 điểm)!',
    color: '#E11D48',
    textColor: '#FFFFFF',
    needsTarget: true,
  },
  MULTIPLY_1_5: {
    label: 'Nhân 1.5x tổng điểm',
    shortLabel: 'x1.5 Điểm',
    description: 'Nhân 1.5 lần toàn bộ số điểm hiện tại của bạn!',
    color: '#16A34A',
    textColor: '#FFFFFF',
    needsTarget: false,
  },
  SWAP: {
    label: 'Hoán đổi Top 1',
    shortLabel: 'Hoán đổi Top 1',
    description: 'Đổi vị trí trực tiếp với người đang dẫn đầu!',
    color: '#F59E0B',
    textColor: '#0F172A',
    needsTarget: false,
  },
  DOUBLE_BUFF: {
    label: 'x2 Điểm trong 20s',
    shortLabel: 'x2 (20s)',
    description: 'Nhân đôi số điểm mọi câu trả lời đúng trong 20 giây!',
    color: '#2563EB',
    textColor: '#FFFFFF',
    needsTarget: false,
  },
  TAX_PENALTY: {
    label: 'Sét đánh (-20% điểm)',
    shortLabel: 'Mất 20%',
    description: 'Ô rủi ro! Mất 20% số điểm hiện có!',
    color: '#334155',
    textColor: '#FFFFFF',
    needsTarget: false,
  },
};

export const WHEEL_SLOTS: PowerUpType[] = [
  'ROCKET',
  'ICE',
  'STEAL',
  'BOMB',
  'MULTIPLY_1_5',
  'SWAP',
  'DOUBLE_BUFF',
  'TAX_PENALTY',
];

export const RACER_AVATARS = [
  { id: 0, label: 'Cáo Lửa', bg: '#FFEDD5' },
  { id: 1, label: 'Mèo Ninja', bg: '#E0E7FF' },
  { id: 2, label: 'Gấu Trúc', bg: '#DCFCE7' },
  { id: 3, label: 'Ếch Vui Vẻ', bg: '#ECFCCB' },
  { id: 4, label: 'Kỳ Lân', bg: '#FCE7F3' },
  { id: 5, label: 'Rồng Con', bg: '#D1FAE5' },
  { id: 6, label: 'Phi Hành Gia', bg: '#E0F2FE' },
  { id: 7, label: 'Robot Bo', bg: '#DBEAFE' },
  { id: 8, label: 'Vua Sư Tử', bg: '#FEF3C7' },
  { id: 9, label: 'Cánh Cụt', bg: '#E0F2FE' },
  { id: 10, label: 'Ong Mật', bg: '#FEF9C3' },
  { id: 11, label: 'Cá Mập', bg: '#CFFAFE' },
  { id: 12, label: 'Bạch Tuộc', bg: '#FFE4E6' },
  { id: 13, label: 'Ma Cute', bg: '#EDE9FE' },
  { id: 14, label: 'Trà Sữa', bg: '#FEF3C7' },
  { id: 15, label: 'Phù Thủy', bg: '#F3E8FF' },
  { id: 16, label: 'Thỏ Hồng', bg: '#FCE7F3' },
  { id: 17, label: 'Cún Shiba', bg: '#FFEDD5' },
  { id: 18, label: 'Mèo Mướp', bg: '#FEF3C7' },
  { id: 19, label: 'Gấu Nâu', bg: '#FDE68A' },
  { id: 20, label: 'Khỉ Con', bg: '#FED7AA' },
  { id: 21, label: 'Hổ Vằn', bg: '#FFEDD5' },
  { id: 22, label: 'Cú Mèo', bg: '#E0E7FF' },
  { id: 23, label: 'Khủng Long', bg: '#DCFCE7' },
  { id: 24, label: 'Người Ngoài Hành Tinh', bg: '#D1FAE5' },
  { id: 25, label: 'Hiệp Sĩ', bg: '#E2E8F0' },
  { id: 26, label: 'Hải Tặc', bg: '#FEE2E2' },
  { id: 27, label: 'Vịt Vàng', bg: '#FEF9C3' },
  { id: 28, label: 'Cà Rốt', bg: '#FFEDD5' },
  { id: 29, label: 'Dâu Tây', bg: '#FFE4E6' },
  { id: 30, label: 'Bánh Donut', bg: '#FCE7F3' },
  { id: 31, label: 'Ngôi Sao', bg: '#FEF08A' },
  { id: 32, label: 'Chuột Hamster', bg: '#FFEDD5' },
  { id: 33, label: 'Gấu Koala', bg: '#E2E8F0' },
  { id: 34, label: 'Hươu Cao Cổ', bg: '#FEF3C7' },
  { id: 35, label: 'Voi Con', bg: '#DBEAFE' },
  { id: 36, label: 'Bò Sữa', bg: '#F1F5F9' },
  { id: 37, label: 'Heo Hồng', bg: '#FCE7F3' },
  { id: 38, label: 'Gà Con', bg: '#FEF9C3' },
  { id: 39, label: 'Cua Đỏ', bg: '#FFE4E6' },
  { id: 40, label: 'Rùa Xanh', bg: '#DCFCE7' },
  { id: 41, label: 'Nhím Xù', bg: '#FDE68A' },
  { id: 42, label: 'Lạc Đà', bg: '#F3E8FF' },
  { id: 43, label: 'Hồng Hạc', bg: '#FCE7F3' },
  { id: 44, label: 'Dưa Hấu', bg: '#DCFCE7' },
  { id: 45, label: 'Bánh Pizza', bg: '#FEF3C7' },
  { id: 46, label: 'Kem Ốc Quế', bg: '#FCE7F3' },
  { id: 47, label: 'Bí Ngô', bg: '#FFEDD5' },
  { id: 48, label: 'Người Tuyết', bg: '#E0F2FE' },
  { id: 49, label: 'Siêu Nhân', bg: '#DBEAFE' },
] as const;

export const RACER_COLORS = [
  '#EF4444',
  '#F97316',
  '#EAB308',
  '#22C55E',
  '#06B6D4',
  '#3B82F6',
  '#EC4899',
  '#8B5CF6',
  '#14B8A6',
  '#F43F5E',
] as const;
