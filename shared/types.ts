export type PowerUpType =
  | 'ROCKET'
  | 'ICE'
  | 'BOMB'
  | 'SWAP'
  | 'MULTIPLY_1_5'
  | 'DOUBLE_BUFF'
  | 'STEAL'
  | 'TAX_PENALTY';

export type GamePhase = 'LOBBY' | 'COUNTDOWN' | 'RACING' | 'FINISHED';

export type DebuffType = 'ICE' | 'BOMB';

export type StadiumEventType = 'DOUBLE_METERS' | 'FAST_WHEEL' | 'SUPPLY_DROP';

export interface StadiumEvent {
  type: StadiumEventType;
  title: string;
  description: string;
  startedAt: number;
  expiresAt: number;
}

export interface Question {
  id: string;
  prompt: string;
  options: [string, string, string, string];
  correctIndex: 0 | 1 | 2 | 3;
}

export interface PlayerDebuff {
  type: DebuffType;
  byPlayerId: string;
  byPlayerName: string;
  startedAt: number;
  expiresAt: number;
}

export interface PlayerState {
  id: string;
  token: string;
  name: string;
  avatarId: number;
  color: string;
  distance: number;
  streak: number;
  wheelProgress: number;
  isFever: boolean;
  doublePointsUntil: number;
  correctCount: number;
  wrongCount: number;
  questionOrder: number[];
  questionCursor: number;
  supplyDropClaimedAt: number;
  previousRank: number | null;
  rankDelta: number;
  lastProgressAt: number;
  connected: boolean;
  activeDebuff: PlayerDebuff | null;
  pendingWheel: {
    outcome: PowerUpType;
    spinsAt: number;
    resolvesAt: number;
    awaitingTarget: boolean;
    targetDeadlineAt: number | null;
  } | null;
}

export interface PublicPlayerView {
  id: string;
  name: string;
  avatarId: number;
  color: string;
  distance: number;
  streak: number;
  wheelProgress: number;
  isFever: boolean;
  doublePointsUntil: number;
  correctCount: number;
  wrongCount: number;
  rank: number;
  rankDelta: number;
  connected: boolean;
  activeDebuff: PlayerDebuff | null;
  isSpinning: boolean;
}

export interface RaceEvent {
  id: string;
  timestamp: number;
  kind:
    | 'ROCKET'
    | 'ICE'
    | 'BOMB_PLANT'
    | 'BOMB_EXPLODE'
    | 'BOMB_DEFUSE'
    | 'SWAP'
    | 'STEAL'
    | 'MULTIPLY'
    | 'HAZARD'
    | 'FINAL_MINUTE'
    | 'MILESTONE'
    | 'STADIUM_EVENT'
    | 'NEW_LEADER'
    | 'FEVER';
  message: string;
  spotlight?: boolean;
  actorId?: string;
  targetId?: string;
}

export interface RoomPublicState {
  pin: string;
  phase: GamePhase;
  durationMs: number;
  targetDistance: number;
  remainingMs: number;
  isFinalMinute: boolean;
  countdownSeconds: number;
  questionCount: number;
  streakTarget: number;
  activeStadiumEvent: StadiumEvent | null;
  players: PublicPlayerView[];
  recentEvents: RaceEvent[];
  serverTime: number;
}

export interface TargetCandidate {
  id: string;
  name: string;
  rank: number;
  distance: number;
  stealPreviewMeters?: number;
  color: string;
  avatarId: number;
  protectedReason: string | null;
}

export interface PlayerPrivateState {
  playerId: string;
  name: string;
  avatarId: number;
  color: string;
  distance: number;
  rank: number;
  rankDelta: number;
  totalPlayers: number;
  streak: number;
  wheelProgress: number;
  streakTarget: number;
  isFever: boolean;
  doublePointsUntil: number;
  correctCount: number;
  wrongCount: number;
  activeDebuff: PlayerDebuff | null;
  currentQuestion: {
    id: string;
    prompt: string;
    options: [string, string, string, string];
    index: number;
    total: number;
  } | null;
  pendingWheel: {
    outcome: PowerUpType;
    spinsAt: number;
    resolvesAt: number;
    awaitingTarget: boolean;
    targetDeadlineAt: number | null;
    candidates: TargetCandidate[];
  } | null;
  lastFeedback: {
    id: string;
    correct: boolean;
    deltaMeters: number;
    feverBonus: number;
    eventBonus: number;
    message: string;
  } | null;
}
