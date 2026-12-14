import {
  GAME_CONFIG,
  RACER_AVATARS,
  RACER_COLORS,
  STADIUM_EVENTS_META,
  WHEEL_SLOTS,
} from '../shared/constants';
import type {
  GamePhase,
  PlayerPrivateState,
  PlayerState,
  PowerUpType,
  PublicPlayerView,
  Question,
  RaceEvent,
  RoomPublicState,
  StadiumEvent,
  StadiumEventType,
  TargetCandidate,
} from '../shared/types';
import { SAMPLE_QUESTIONS } from './sampleQuestions';

export interface EngineOptions {
  pin: string;
  durationMs?: number;
  shuffleQuestions?: boolean;
  now?: () => number;
  rng?: () => number;
}

export interface AnswerResult {
  accepted: boolean;
  reason?: string;
  correct?: boolean;
  deltaMeters?: number;
  streak?: number;
  wheelProgress?: number;
  isFever?: boolean;
  triggeredWheel?: PowerUpType | null;
  defusedBomb?: boolean;
}

export interface TargetPickResult {
  accepted: boolean;
  reason?: string;
}

const STADIUM_EVENT_POOL: StadiumEventType[] = [
  'DOUBLE_METERS',
  'FAST_WHEEL',
  'SUPPLY_DROP',
];

export class GameRoomEngine {
  readonly pin: string;
  phase: GamePhase = 'LOBBY';
  durationMs: number;
  readonly targetDistance: number = GAME_CONFIG.TARGET_DISTANCE_M;
  private readonly shuffleQuestions: boolean;

  private questions: Question[] = [...SAMPLE_QUESTIONS];
  private players = new Map<string, PlayerState>();
  private recentEvents: RaceEvent[] = [];
  private milestoneReached = new Set<string>();
  private finalMinuteAnnounced = false;
  private currentLeaderId: string | null = null;

  private activeStadiumEvent: StadiumEvent | null = null;
  private nextStadiumEventAt = 0;
  private stadiumEventIndex = 0;

  private countdownEndAt = 0;
  private raceStartAt = 0;
  private raceEndAt = 0;
  private eventSeq = 0;
  private feedbackMap = new Map<string, PlayerPrivateState['lastFeedback']>();

  private readonly nowFn: () => number;
  private readonly rngFn: () => number;

  constructor(options: EngineOptions) {
    this.pin = options.pin;
    this.durationMs = options.durationMs ?? GAME_CONFIG.DEFAULT_DURATION_MS;
    this.shuffleQuestions = options.shuffleQuestions ?? false;
    this.nowFn = options.now ?? (() => Date.now());
    this.rngFn = options.rng ?? (() => Math.random());
  }

  getQuestionCount(): number {
    return this.questions.length;
  }

  setQuestions(newQuestions: Question[]): void {
    if (this.phase !== 'LOBBY' && this.phase !== 'FINISHED') {
      throw new Error('Không thể đổi bộ câu hỏi khi trận đấu đang diễn ra.');
    }
    if (newQuestions.length === 0) {
      throw new Error('Bộ câu hỏi phải có ít nhất 1 câu.');
    }
    this.questions = [...newQuestions];
    for (const player of this.players.values()) {
      player.questionOrder = this.buildQuestionOrder();
      player.questionCursor = 0;
    }
  }

  setDurationMs(durationMs: number): void {
    if (this.phase !== 'LOBBY' && this.phase !== 'FINISHED') {
      throw new Error('Không thể đổi thời lượng khi trận đấu đang diễn ra.');
    }
    if (!Number.isFinite(durationMs)) {
      throw new Error('Thời lượng không hợp lệ.');
    }
    this.durationMs = Math.max(30_000, Math.min(30 * 60_000, Math.round(durationMs)));
  }

  addOrReconnectPlayer(params: {
    id: string;
    token?: string;
    name: string;
    avatarId: number;
  }): { player?: PlayerState; error?: string } {
    const cleanName = params.name.trim().slice(0, 18);
    if (!cleanName) {
      return { error: 'Vui lòng nhập tên hiển thị.' };
    }

    if (params.token) {
      for (const existing of this.players.values()) {
        if (existing.token === params.token) {
          existing.connected = true;
          return { player: existing };
        }
      }
    }

    if (this.phase === 'FINISHED') {
      return { error: 'Trận đấu đã kết thúc. Vui lòng đợi phòng mới.' };
    }

    if (this.players.size >= GAME_CONFIG.MAX_PLAYERS) {
      return { error: `Phòng đã đạt tối đa ${GAME_CONFIG.MAX_PLAYERS} người chơi.` };
    }

    const duplicate = [...this.players.values()].some(
      (p) => p.name.toLowerCase() === cleanName.toLowerCase()
    );
    if (duplicate) {
      return { error: 'Tên này đã có người dùng trong phòng, hãy chọn tên khác.' };
    }

    const now = this.nowFn();
    const color = RACER_COLORS[this.players.size % RACER_COLORS.length];
    const token =
      params.token ||
      `${this.pin}-${this.players.size + 1}-${Math.floor(this.rngFn() * 1_000_000)}`;

    const player: PlayerState = {
      id: params.id,
      token,
      name: cleanName,
      avatarId: Math.max(0, Math.min(RACER_AVATARS.length - 1, params.avatarId)),
      color,
      distance: 0,
      streak: 0,
      wheelProgress: 0,
      isFever: false,
      doublePointsUntil: 0,
      correctCount: 0,
      wrongCount: 0,
      questionOrder: this.buildQuestionOrder(),
      questionCursor: 0,
      supplyDropClaimedAt: 0,
      previousRank: null,
      rankDelta: 0,
      lastProgressAt: now,
      connected: true,
      activeDebuff: null,
      pendingWheel: null,
    };

    this.players.set(player.id, player);
    return { player };
  }

  setPlayerSocketId(oldId: string, newId: string): PlayerState | undefined {
    const player = this.players.get(oldId);
    if (!player) return undefined;
    this.players.delete(oldId);
    player.id = newId;
    player.connected = true;
    this.players.set(newId, player);
    return player;
  }

  markDisconnected(playerId: string): void {
    const player = this.players.get(playerId);
    if (player) {
      player.connected = false;
    }
  }

  removePlayerInLobby(playerId: string): boolean {
    if (this.phase !== 'LOBBY') return false;
    return this.players.delete(playerId);
  }

  startMatch(): { ok: boolean; error?: string } {
    if (this.phase !== 'LOBBY') {
      return { ok: false, error: 'Trận đấu đã bắt đầu.' };
    }
    if (this.players.size === 0) {
      return { ok: false, error: 'Cần ít nhất 1 người chơi để bắt đầu.' };
    }
    const now = this.nowFn();
    this.phase = 'COUNTDOWN';
    this.countdownEndAt = now + GAME_CONFIG.COUNTDOWN_SECONDS * 1000;
    return { ok: true };
  }

  resetToLobby(): void {
    this.phase = 'LOBBY';
    this.recentEvents = [];
    this.milestoneReached.clear();
    this.finalMinuteAnnounced = false;
    this.currentLeaderId = null;
    this.activeStadiumEvent = null;
    this.nextStadiumEventAt = 0;
    this.stadiumEventIndex = 0;
    this.countdownEndAt = 0;
    this.raceStartAt = 0;
    this.raceEndAt = 0;
    this.feedbackMap.clear();

    const now = this.nowFn();
    for (const player of this.players.values()) {
      player.distance = 0;
      player.streak = 0;
      player.wheelProgress = 0;
      player.isFever = false;
      player.doublePointsUntil = 0;
      player.correctCount = 0;
      player.wrongCount = 0;
      player.questionOrder = this.buildQuestionOrder();
      player.questionCursor = 0;
      player.supplyDropClaimedAt = 0;
      player.previousRank = null;
      player.rankDelta = 0;
      player.lastProgressAt = now;
      player.activeDebuff = null;
      player.pendingWheel = null;
    }
  }

  forceFinish(): void {
    if (this.phase === 'RACING' || this.phase === 'COUNTDOWN') {
      this.finishRace();
    }
  }

  isFinalMinute(now = this.nowFn()): boolean {
    if (this.phase !== 'RACING') return false;
    return this.raceEndAt - now <= GAME_CONFIG.FINAL_MINUTE_MS;
  }

  getStreakTarget(now = this.nowFn()): number {
    if (this.activeStadiumEvent?.type === 'FAST_WHEEL' && now < this.activeStadiumEvent.expiresAt) {
      return GAME_CONFIG.FAST_WHEEL_STREAK_TRIGGER;
    }
    return GAME_CONFIG.STREAK_TRIGGER;
  }

  getRemainingMs(now = this.nowFn()): number {
    if (this.phase === 'LOBBY') return this.durationMs;
    if (this.phase === 'COUNTDOWN') return this.durationMs;
    if (this.phase === 'FINISHED') return 0;
    return Math.max(0, this.raceEndAt - now);
  }

  tick(): { phaseChanged: boolean; eventsAdded: RaceEvent[] } {
    const now = this.nowFn();
    const beforeCount = this.recentEvents.length;
    let phaseChanged = false;

    if (this.phase === 'COUNTDOWN' && now >= this.countdownEndAt) {
      this.phase = 'RACING';
      this.raceStartAt = now;
      this.raceEndAt = now + this.durationMs;
      this.nextStadiumEventAt = now + GAME_CONFIG.STADIUM_EVENT_INTERVAL_MS;
      phaseChanged = true;
    }

    if (this.phase !== 'RACING') {
      return { phaseChanged, eventsAdded: [] };
    }

    if (!this.finalMinuteAnnounced && this.isFinalMinute(now)) {
      this.finalMinuteAnnounced = true;
      this.activeStadiumEvent = null;
      this.pushEvent(
        'FINAL_MINUTE',
        '⚡ 60 GIÂY CUỐI! Mỗi câu đúng tăng lên +100 điểm!',
        true
      );
    }

    // Expire active stadium event
    if (this.activeStadiumEvent && now >= this.activeStadiumEvent.expiresAt) {
      this.activeStadiumEvent = null;
    }

    // Trigger periodic stadium events before final minute
    if (
      !this.isFinalMinute(now) &&
      !this.activeStadiumEvent &&
      this.raceEndAt - now > GAME_CONFIG.FINAL_MINUTE_MS + 10_000 &&
      now >= this.nextStadiumEventAt
    ) {
      this.triggerNextStadiumEvent(now);
    }

    for (const player of this.players.values()) {
      if (player.activeDebuff && now >= player.activeDebuff.expiresAt) {
        this.expireDebuff(player, now);
      }

      if (player.pendingWheel && now >= player.pendingWheel.resolvesAt) {
        this.processPendingWheel(player, now);
      }
    }

    this.refreshRankTracking();

    if (now >= this.raceEndAt) {
      this.finishRace();
      phaseChanged = true;
    }

    const eventsAdded = this.recentEvents.slice(0, this.recentEvents.length - beforeCount);
    return { phaseChanged, eventsAdded };
  }

  submitAnswer(playerId: string, optionIndex: number): AnswerResult {
    const now = this.nowFn();
    const player = this.players.get(playerId);
    if (!player) {
      return { accepted: false, reason: 'Không tìm thấy người chơi.' };
    }
    if (this.phase !== 'RACING') {
      return { accepted: false, reason: 'Cuộc đua chưa bắt đầu hoặc đã kết thúc.' };
    }
    if (player.activeDebuff?.type === 'ICE' && now < player.activeDebuff.expiresAt) {
      return { accepted: false, reason: 'Bạn đang bị Đạn Băng khóa chân!' };
    }
    if (player.pendingWheel) {
      return { accepted: false, reason: 'Đang mở Vòng quay phần thưởng!' };
    }

    const question = this.getCurrentQuestionForPlayer(player);
    player.questionCursor += 1;

    const isCorrect = optionIndex === question.correctIndex;
    if (!isCorrect) {
      player.wrongCount += 1;
      player.streak = 0;
      player.wheelProgress = 0;
      player.isFever = false;
      this.feedbackMap.set(player.id, {
        id: `fb-${now}-${Math.floor(this.rngFn() * 1000)}`,
        correct: false,
        deltaMeters: 0,
        feverBonus: 0,
        eventBonus: 0,
        message: 'Sai rồi! Không được cộng điểm (+0 điểm)',
      });
      return {
        accepted: true,
        correct: false,
        deltaMeters: 0,
        streak: 0,
        wheelProgress: 0,
        isFever: false,
        triggeredWheel: null,
      };
    }

    let baseMeters = this.isFinalMinute(now)
      ? GAME_CONFIG.FINAL_MINUTE_STEP_M
      : GAME_CONFIG.NORMAL_STEP_M;

    if (
      this.activeStadiumEvent?.type === 'DOUBLE_METERS' &&
      now < this.activeStadiumEvent.expiresAt
    ) {
      baseMeters *= 2;
    }

    if (now < player.doublePointsUntil) {
      baseMeters *= 2;
    }

    player.streak += 1;
    player.wheelProgress += 1;

    const justEnteredFever =
      !player.isFever && player.streak >= GAME_CONFIG.FEVER_STREAK_THRESHOLD;
    if (player.streak >= GAME_CONFIG.FEVER_STREAK_THRESHOLD) {
      player.isFever = true;
    }
    const feverBonus = player.isFever ? GAME_CONFIG.FEVER_BONUS_M : 0;

    let eventBonus = 0;
    if (
      this.activeStadiumEvent?.type === 'SUPPLY_DROP' &&
      now < this.activeStadiumEvent.expiresAt &&
      player.supplyDropClaimedAt < this.activeStadiumEvent.startedAt
    ) {
      player.supplyDropClaimedAt = now;
      eventBonus += GAME_CONFIG.SUPPLY_DROP_BONUS_M;
    }

    let defusedBomb = false;
    if (player.activeDebuff?.type === 'BOMB') {
      defusedBomb = true;
      const thrower = this.players.get(player.activeDebuff.byPlayerId);
      player.activeDebuff = null;
      const defuseBonus = GAME_CONFIG.BOMB_DEFUSE_BONUS_M;
      eventBonus += defuseBonus;

      if (thrower && thrower.id !== player.id) {
        const beforeThrower = thrower.distance;
        thrower.distance = Math.max(0, thrower.distance - defuseBonus);
        const lost = beforeThrower - thrower.distance;
        this.feedbackMap.set(thrower.id, {
          id: `fb-${now}-${Math.floor(this.rngFn() * 1000)}`,
          correct: false,
          deltaMeters: -lost,
          feverBonus: 0,
          eventBonus: 0,
          message: `💥 ${player.name} gỡ bom phản công! Bạn bị trừ -${lost} điểm!`,
        });
        this.pushEvent(
          'BOMB_DEFUSE',
          `💥 ${player.name} gỡ bom (+${defuseBonus} điểm) & phản công trừ ${thrower.name} -${lost} điểm!`,
          true,
          player.id,
          thrower.id
        );
      } else {
        this.pushEvent(
          'BOMB_DEFUSE',
          `💥 ${player.name} gỡ bom thành công (+${defuseBonus} điểm)!`,
          false,
          player.id
        );
      }
    }

    const totalDelta = baseMeters + feverBonus + eventBonus;
    player.distance += totalDelta;
    player.correctCount += 1;
    player.lastProgressAt = now;

    if (justEnteredFever) {
      this.pushEvent(
        'FEVER',
        `🔥 ${player.name} bùng nổ FEVER MODE (5 câu đúng liên tiếp, +${GAME_CONFIG.FEVER_BONUS_M} điểm/câu)!`,
        false,
        player.id
      );
    }

    this.checkMilestone(player);
    this.refreshRankTracking();

    let triggeredWheel: PowerUpType | null = null;
    const streakTarget = this.getStreakTarget(now);
    if (player.wheelProgress >= streakTarget) {
      player.wheelProgress = 0;
      const idx = Math.min(
        WHEEL_SLOTS.length - 1,
        Math.floor(this.rngFn() * WHEEL_SLOTS.length)
      );
      triggeredWheel = WHEEL_SLOTS[idx];
      player.pendingWheel = {
        outcome: triggeredWheel,
        spinsAt: now,
        resolvesAt: now + GAME_CONFIG.WHEEL_SPIN_MS,
        awaitingTarget: false,
        targetDeadlineAt: null,
      };
    }

    const parts: string[] = [`+${baseMeters} điểm`];
    if (feverBonus > 0) parts.push(`🔥Fever +${feverBonus}`);
    if (defusedBomb) parts.push(`💥Phản công +${GAME_CONFIG.BOMB_DEFUSE_BONUS_M}`);
    else if (eventBonus > 0) parts.push(`🎁Kho báu +${eventBonus}`);

    this.feedbackMap.set(player.id, {
      id: `fb-${now}-${Math.floor(this.rngFn() * 1000)}`,
      correct: true,
      deltaMeters: totalDelta,
      feverBonus,
      eventBonus,
      message: `Chính xác! ${parts.join(' · ')}`,
    });

    return {
      accepted: true,
      correct: true,
      deltaMeters: totalDelta,
      streak: player.streak,
      wheelProgress: player.wheelProgress,
      isFever: player.isFever,
      triggeredWheel,
      defusedBomb,
    };
  }

  selectPowerUpTarget(playerId: string, targetId: string): TargetPickResult {
    const now = this.nowFn();
    const actor = this.players.get(playerId);
    if (!actor || !actor.pendingWheel || !actor.pendingWheel.awaitingTarget) {
      return { accepted: false, reason: 'Không có vòng quay chờ chọn mục tiêu.' };
    }

    const target = this.players.get(targetId);
    if (!target || target.id === actor.id) {
      return { accepted: false, reason: 'Mục tiêu không hợp lệ.' };
    }

    const protectedReason = this.getTargetProtectedReason(
      target,
      actor.pendingWheel.outcome
    );
    if (protectedReason) {
      return { accepted: false, reason: `${target.name} ${protectedReason.toLowerCase()}.` };
    }

    this.applyTargetedEffect(actor, target, actor.pendingWheel.outcome, now);
    actor.pendingWheel = null;
    return { accepted: true };
  }

  getSortedPlayers(): PlayerState[] {
    return [...this.players.values()].sort((a, b) => {
      if (b.distance !== a.distance) return b.distance - a.distance;
      if (a.lastProgressAt !== b.lastProgressAt) return a.lastProgressAt - b.lastProgressAt;
      if (a.wrongCount !== b.wrongCount) return a.wrongCount - b.wrongCount;
      return a.name.localeCompare(b.name, 'vi');
    });
  }

  getPublicState(options?: {
    includePlayers?: boolean;
    sortedPlayers?: PlayerState[];
  }): RoomPublicState {
    const now = this.nowFn();
    const includePlayers = options?.includePlayers ?? true;
    let players: PublicPlayerView[] = [];

    if (includePlayers) {
      const sorted = options?.sortedPlayers ?? this.getSortedPlayers();
      players = sorted.map((p, index) => ({
        id: p.id,
        name: p.name,
        avatarId: p.avatarId,
        color: p.color,
        distance: p.distance,
        streak: p.streak,
        wheelProgress: p.wheelProgress,
        isFever: p.isFever,
        doublePointsUntil: p.doublePointsUntil,
        correctCount: p.correctCount,
        wrongCount: p.wrongCount,
        rank: index + 1,
        rankDelta: p.rankDelta,
        connected: p.connected,
        activeDebuff: p.activeDebuff,
        isSpinning: Boolean(p.pendingWheel),
      }));
    }

    return {
      pin: this.pin,
      phase: this.phase,
      durationMs: this.durationMs,
      targetDistance: this.targetDistance,
      remainingMs: this.getRemainingMs(now),
      isFinalMinute: this.isFinalMinute(now),
      countdownSeconds:
        this.phase === 'COUNTDOWN'
          ? Math.max(1, Math.ceil((this.countdownEndAt - now) / 1000))
          : 0,
      questionCount: this.questions.length,
      streakTarget: this.getStreakTarget(now),
      activeStadiumEvent: this.activeStadiumEvent,
      players,
      recentEvents: this.recentEvents.slice(0, 15),
      serverTime: now,
    };
  }

  getPrivateState(
    playerId: string,
    sortedPlayers?: PlayerState[],
    rankByPlayerId?: Map<string, number>
  ): PlayerPrivateState | null {
    const player = this.players.get(playerId);
    if (!player) return null;

    const now = this.nowFn();
    const sorted = sortedPlayers ?? this.getSortedPlayers();
    const rank =
      rankByPlayerId?.get(player.id) ?? sorted.findIndex((p) => p.id === player.id) + 1;
    const q = this.getCurrentQuestionForPlayer(player);

    const candidates: TargetCandidate[] =
      player.pendingWheel?.awaitingTarget
        ? this.buildTargetCandidates(player, sorted, player.pendingWheel.outcome)
        : [];

    return {
      playerId: player.id,
      name: player.name,
      avatarId: player.avatarId,
      color: player.color,
      distance: player.distance,
      rank,
      rankDelta: player.rankDelta,
      totalPlayers: sorted.length,
      streak: player.streak,
      wheelProgress: player.wheelProgress,
      streakTarget: this.getStreakTarget(now),
      isFever: player.isFever,
      doublePointsUntil: player.doublePointsUntil,
      correctCount: player.correctCount,
      wrongCount: player.wrongCount,
      activeDebuff: player.activeDebuff,
      currentQuestion:
        this.phase === 'RACING'
          ? {
              id: q.id,
              prompt: q.prompt,
              options: q.options,
              index: player.questionCursor + 1,
              total: this.questions.length,
            }
          : null,
      pendingWheel: player.pendingWheel
        ? {
            ...player.pendingWheel,
            candidates,
          }
        : null,
      lastFeedback: this.feedbackMap.get(player.id) ?? null,
    };
  }

  private buildQuestionOrder(): number[] {
    const indices = this.questions.map((_, idx) => idx);
    if (!this.shuffleQuestions) return indices;

    for (let i = indices.length - 1; i > 0; i -= 1) {
      const j = Math.floor(this.rngFn() * (i + 1));
      [indices[i], indices[j]] = [indices[j], indices[i]];
    }
    return indices;
  }

  private getCurrentQuestionForPlayer(player: PlayerState): Question {
    if (player.questionOrder.length !== this.questions.length) {
      player.questionOrder = this.buildQuestionOrder();
    }
    const mappedIdx = player.questionOrder[player.questionCursor % player.questionOrder.length];
    return this.questions[mappedIdx];
  }

  private triggerNextStadiumEvent(now: number): void {
    const type = STADIUM_EVENT_POOL[this.stadiumEventIndex % STADIUM_EVENT_POOL.length];
    this.stadiumEventIndex += 1;
    const meta = STADIUM_EVENTS_META[type];
    this.activeStadiumEvent = {
      type,
      title: meta.title,
      description: meta.description,
      startedAt: now,
      expiresAt: now + GAME_CONFIG.STADIUM_EVENT_DURATION_MS,
    };
    this.nextStadiumEventAt = now + GAME_CONFIG.STADIUM_EVENT_INTERVAL_MS;
    this.pushEvent('STADIUM_EVENT', `${meta.title} ${meta.description}`, true);
  }

  private refreshRankTracking(): void {
    if (this.phase !== 'RACING') return;
    const sorted = this.getSortedPlayers();
    sorted.forEach((p, idx) => {
      const newRank = idx + 1;
      if (p.previousRank !== null && p.previousRank !== newRank) {
        p.rankDelta = p.previousRank - newRank;
      }
      p.previousRank = newRank;
    });

    const leader = sorted[0];
    if (
      leader &&
      leader.distance > 0 &&
      this.currentLeaderId !== null &&
      this.currentLeaderId !== leader.id
    ) {
      this.pushEvent(
        'NEW_LEADER',
        `👑 TÂN VƯƠNG MỚI! ${leader.name} vừa vươn lên chiếm TOP 1 (${leader.distance.toLocaleString('vi-VN')} điểm)!`,
        true,
        leader.id
      );
    }
    if (leader && leader.distance > 0) {
      this.currentLeaderId = leader.id;
    }
  }

  private expireDebuff(player: PlayerState, now: number): void {
    const debuff = player.activeDebuff;
    if (!debuff) return;

    player.activeDebuff = null;

    if (debuff.type === 'BOMB') {
      const before = player.distance;
      player.distance = Math.max(0, player.distance - GAME_CONFIG.BOMB_PENALTY_M);
      const lost = before - player.distance;
      this.pushEvent(
        'BOMB_EXPLODE',
        `💥 BÙM! Bom nổ khiến ${player.name} mất -${lost} điểm!`,
        true,
        debuff.byPlayerId,
        player.id
      );
      this.feedbackMap.set(player.id, {
        id: `fb-${now}-${Math.floor(this.rngFn() * 1000)}`,
        correct: false,
        deltaMeters: -lost,
        feverBonus: 0,
        eventBonus: 0,
        message: `💥 Bom nổ! Bạn bị trừ -${lost} điểm!`,
      });
    }
  }

  private processPendingWheel(player: PlayerState, now: number): void {
    const wheel = player.pendingWheel;
    if (!wheel) return;

    if (wheel.outcome === 'ROCKET') {
      player.distance += GAME_CONFIG.ROCKET_BOOST_M;
      player.lastProgressAt = now;
      player.pendingWheel = null;
      this.checkMilestone(player);
      this.pushEvent(
        'ROCKET',
        `🚀 ${player.name} trúng Tên lửa +${GAME_CONFIG.ROCKET_BOOST_M} điểm!`,
        false,
        player.id
      );
      return;
    }

    if (wheel.outcome === 'MULTIPLY_1_5') {
      const gained = Math.max(50, Math.round(player.distance * 0.5));
      player.distance += gained;
      player.lastProgressAt = now;
      player.pendingWheel = null;
      this.checkMilestone(player);
      this.feedbackMap.set(player.id, {
        id: `fb-${now}-${Math.floor(this.rngFn() * 1000)}`,
        correct: true,
        deltaMeters: gained,
        feverBonus: 0,
        eventBonus: gained,
        message: `✨ Nhân 1.5x tổng điểm! Bạn nhận thêm +${gained} điểm!`,
      });
      this.pushEvent(
        'MULTIPLY',
        `✨ ${player.name} trúng NHÂN 1.5x TỔNG ĐIỂM (+${gained} → ${player.distance.toLocaleString('vi-VN')} điểm)!`,
        true,
        player.id
      );
      return;
    }

    if (wheel.outcome === 'DOUBLE_BUFF') {
      player.doublePointsUntil = now + GAME_CONFIG.DOUBLE_BUFF_DURATION_MS;
      player.pendingWheel = null;
      this.feedbackMap.set(player.id, {
        id: `fb-${now}-${Math.floor(this.rngFn() * 1000)}`,
        correct: true,
        deltaMeters: 0,
        feverBonus: 0,
        eventBonus: 0,
        message: '⚡ Kích hoạt x2 điểm mọi câu đúng trong 20 giây!',
      });
      this.pushEvent(
        'MULTIPLY',
        `⚡ ${player.name} kích hoạt TĂNG TỐC x2 ĐIỂM trong 20 giây!`,
        false,
        player.id
      );
      return;
    }

    if (wheel.outcome === 'TAX_PENALTY') {
      const lost = Math.round(player.distance * GAME_CONFIG.TAX_PENALTY_RATIO);
      player.distance = Math.max(0, player.distance - lost);
      player.pendingWheel = null;
      this.feedbackMap.set(player.id, {
        id: `fb-${now}-${Math.floor(this.rngFn() * 1000)}`,
        correct: false,
        deltaMeters: -lost,
        feverBonus: 0,
        eventBonus: 0,
        message: `🌩️ Sét đánh! Bạn bị mất -20% số điểm (-${lost} điểm)!`,
      });
      this.pushEvent(
        'HAZARD',
        `🌩️ Ô RỦI RO! ${player.name} quay trúng Sét đánh mất 20% (-${lost} điểm)!`,
        true,
        player.id
      );
      return;
    }

    if (wheel.outcome === 'SWAP') {
      const sorted = this.getSortedPlayers();
      const top1 = sorted[0];
      if (!top1 || top1.id === player.id || top1.distance <= player.distance) {
        player.distance += GAME_CONFIG.ROCKET_BOOST_M;
        player.lastProgressAt = now;
        player.pendingWheel = null;
        this.checkMilestone(player);
        this.pushEvent(
          'ROCKET',
          `👑 ${player.name} (đang dẫn đầu) quay trúng Hoán đổi → Nhận +${GAME_CONFIG.ROCKET_BOOST_M} điểm!`,
          false,
          player.id
        );
        return;
      }

      const oldPlayerDist = player.distance;
      const oldTop1Dist = top1.distance;
      player.distance = oldTop1Dist;
      top1.distance = oldPlayerDist;
      player.lastProgressAt = now;
      top1.lastProgressAt = now;
      player.pendingWheel = null;
      this.checkMilestone(player);
      this.pushEvent(
        'SWAP',
        `🔄 ĐỊA CHẤN! ${player.name} hoán đổi điểm với Top 1 ${top1.name} (${oldTop1Dist.toLocaleString('vi-VN')} ⇄ ${oldPlayerDist.toLocaleString('vi-VN')} điểm)!`,
        true,
        player.id,
        top1.id
      );
      return;
    }

    const otherPlayers = [...this.players.values()].filter((p) => p.id !== player.id);
    if (otherPlayers.length === 0) {
      player.distance += GAME_CONFIG.ROCKET_BOOST_M;
      player.lastProgressAt = now;
      player.pendingWheel = null;
      this.pushEvent(
        'ROCKET',
        `🚀 ${player.name} nhận +${GAME_CONFIG.ROCKET_BOOST_M} điểm (không có đối thủ).`,
        false,
        player.id
      );
      return;
    }

    if (!wheel.awaitingTarget) {
      const eligible = this.getSortedPlayers().filter(
        (p) => p.id !== player.id && !this.getTargetProtectedReason(p, wheel.outcome)
      );
      if (eligible.length === 0) {
        player.distance += GAME_CONFIG.ROCKET_BOOST_M;
        player.lastProgressAt = now;
        player.pendingWheel = null;
        this.pushEvent(
          'ROCKET',
          `⚡ Tất cả đối thủ đang bận/dính hiệu ứng! ${player.name} nhận +${GAME_CONFIG.ROCKET_BOOST_M} điểm!`,
          false,
          player.id
        );
        return;
      }

      wheel.awaitingTarget = true;
      wheel.targetDeadlineAt = now + GAME_CONFIG.TARGET_PICK_TIMEOUT_MS;
      return;
    }

    if (wheel.targetDeadlineAt !== null && now >= wheel.targetDeadlineAt) {
      const autoTarget = this.getSortedPlayers().find(
        (p) => p.id !== player.id && !this.getTargetProtectedReason(p, wheel.outcome)
      );
      if (autoTarget) {
        this.applyTargetedEffect(player, autoTarget, wheel.outcome, now);
      } else {
        player.distance += GAME_CONFIG.ROCKET_BOOST_M;
      }
      player.pendingWheel = null;
    }
  }

  private getTargetProtectedReason(target: PlayerState, outcome: PowerUpType): string | null {
    if (target.pendingWheel) return 'Đang quay vòng quay';
    if (outcome !== 'STEAL' && target.activeDebuff) {
      return target.activeDebuff.type === 'ICE' ? 'Đang bị Đóng Băng' : 'Đang dính Bom';
    }
    return null;
  }

  private applyTargetedEffect(
    actor: PlayerState,
    target: PlayerState,
    type: PowerUpType,
    now: number
  ): void {
    if (type === 'STEAL') {
      const stolen = Math.floor(target.distance * GAME_CONFIG.STEAL_RATIO);
      target.distance = Math.max(0, target.distance - stolen);
      actor.distance += stolen;
      actor.lastProgressAt = now;
      this.checkMilestone(actor);
      this.feedbackMap.set(actor.id, {
        id: `fb-${now}-${Math.floor(this.rngFn() * 1000)}`,
        correct: true,
        deltaMeters: stolen,
        feverBonus: 0,
        eventBonus: stolen,
        message: `🦊 Trộm thành công +${stolen} điểm (25%) từ ${target.name}!`,
      });
      this.feedbackMap.set(target.id, {
        id: `fb-${now}-${Math.floor(this.rngFn() * 1000)}`,
        correct: false,
        deltaMeters: -stolen,
        feverBonus: 0,
        eventBonus: 0,
        message: `🦊 ${actor.name} vừa trộm của bạn -${stolen} điểm (25%)!`,
      });
      this.pushEvent(
        'STEAL',
        `🦊 TRỘM ĐIỂM! ${actor.name} cướp ${stolen} điểm (25%) từ ${target.name}!`,
        true,
        actor.id,
        target.id
      );
      return;
    }

    const duration =
      type === 'ICE' ? GAME_CONFIG.ICE_DURATION_MS : GAME_CONFIG.BOMB_DURATION_MS;

    target.activeDebuff = {
      type: type as 'ICE' | 'BOMB',
      byPlayerId: actor.id,
      byPlayerName: actor.name,
      startedAt: now,
      expiresAt: now + duration,
    };

    if (type === 'ICE') {
      this.pushEvent(
        'ICE',
        `❄️ ${actor.name} bắn Đạn Băng khóa chân ${target.name} trong 8 giây!`,
        false,
        actor.id,
        target.id
      );
    } else {
      this.pushEvent(
        'BOMB_PLANT',
        `💣 ${actor.name} gắn Quả Bom 12s lên ${target.name}!`,
        false,
        actor.id,
        target.id
      );
    }
  }

  private buildTargetCandidates(
    actor: PlayerState,
    sorted: PlayerState[],
    outcome: PowerUpType
  ): TargetCandidate[] {
    const actorIdx = sorted.findIndex((p) => p.id === actor.id);
    const chosen = new Map<string, TargetCandidate>();

    const addCandidate = (p: PlayerState, rank: number) => {
      if (p.id === actor.id || chosen.has(p.id)) return;
      chosen.set(p.id, {
        id: p.id,
        name: p.name,
        rank,
        distance: p.distance,
        stealPreviewMeters:
          outcome === 'STEAL' ? Math.floor(p.distance * GAME_CONFIG.STEAL_RATIO) : undefined,
        color: p.color,
        avatarId: p.avatarId,
        protectedReason: this.getTargetProtectedReason(p, outcome),
      });
    };

    for (let i = 0; i < Math.min(5, sorted.length); i += 1) {
      addCandidate(sorted[i], i + 1);
    }

    if (actorIdx > 0) addCandidate(sorted[actorIdx - 1], actorIdx);
    if (actorIdx + 1 < sorted.length) addCandidate(sorted[actorIdx + 1], actorIdx + 2);

    for (let i = 0; i < sorted.length && chosen.size < 10; i += 1) {
      addCandidate(sorted[i], i + 1);
    }

    return [...chosen.values()];
  }

  private checkMilestone(player: PlayerState): void {
    if (player.distance >= this.targetDistance && !this.milestoneReached.has(player.id)) {
      this.milestoneReached.add(player.id);
      this.pushEvent(
        'MILESTONE',
        `🏆 ${player.name} vừa vượt mốc ${this.targetDistance.toLocaleString('vi-VN')} điểm!`,
        false,
        player.id
      );
    }
  }

  private finishRace(): void {
    this.phase = 'FINISHED';
    this.activeStadiumEvent = null;
    for (const player of this.players.values()) {
      player.activeDebuff = null;
      player.pendingWheel = null;
    }
  }

  private pushEvent(
    kind: RaceEvent['kind'],
    message: string,
    spotlight = false,
    actorId?: string,
    targetId?: string
  ): void {
    this.eventSeq += 1;
    this.recentEvents.unshift({
      id: `evt-${this.eventSeq}`,
      timestamp: this.nowFn(),
      kind,
      message,
      spotlight,
      actorId,
      targetId,
    });
    if (this.recentEvents.length > 25) {
      this.recentEvents.length = 25;
    }
  }
}
