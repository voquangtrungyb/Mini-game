import { describe, expect, it } from 'vitest';
import { GAME_CONFIG } from '../../shared/constants';
import type { Question } from '../../shared/types';
import { GameRoomEngine } from '../gameEngine';

const TEST_QUESTIONS: Question[] = [
  { id: 'q1', prompt: 'Q1', options: ['A', 'B', 'C', 'D'], correctIndex: 0 },
  { id: 'q2', prompt: 'Q2', options: ['A', 'B', 'C', 'D'], correctIndex: 1 },
  { id: 'q3', prompt: 'Q3', options: ['A', 'B', 'C', 'D'], correctIndex: 2 },
  { id: 'q4', prompt: 'Q4', options: ['A', 'B', 'C', 'D'], correctIndex: 3 },
];

function setupRace(rngVal = 0) {
  let time = 1_000_000;
  let rng = rngVal;
  const engine = new GameRoomEngine({
    pin: '123456',
    durationMs: GAME_CONFIG.DEFAULT_DURATION_MS,
    shuffleQuestions: false,
    now: () => time,
    rng: () => rng,
  });
  engine.setQuestions(TEST_QUESTIONS);
  const p1 = engine.addOrReconnectPlayer({ id: 'p1', name: 'An', avatarId: 0 }).player!;
  const p2 = engine.addOrReconnectPlayer({ id: 'p2', name: 'Bình', avatarId: 49 }).player!;
  expect(p2.avatarId).toBe(49);
  engine.startMatch();
  time += GAME_CONFIG.COUNTDOWN_SECONDS * 1000;
  engine.tick();

  return {
    engine,
    p1,
    p2,
    advance: (ms: number) => {
      time += ms;
      engine.tick();
    },
    setRng: (val: number) => {
      rng = val;
    },
  };
}

describe('GameRoomEngine', () => {
  it('awards +50m normally with no answer time limit, 0m on wrong, and +100m in last 60s', () => {
    const { engine, p1, advance } = setupRace();

    // Even after 20s thinking on a normal question, still +50m
    advance(20_000);
    expect(engine.submitAnswer(p1.id, 0)).toMatchObject({
      accepted: true,
      correct: true,
      deltaMeters: 50,
      streak: 1,
    });
    expect(p1.distance).toBe(50);

    // Quick answer also +50m (no pressure timer)
    expect(engine.submitAnswer(p1.id, 1)).toMatchObject({
      accepted: true,
      correct: true,
      deltaMeters: 50,
      streak: 2,
    });
    expect(p1.distance).toBe(100);

    // Wrong answer -> +0m, streak reset
    expect(engine.submitAnswer(p1.id, 0)).toMatchObject({
      accepted: true,
      correct: false,
      deltaMeters: 0,
      streak: 0,
    });
    expect(p1.distance).toBe(100);

    // Advance into final 60s (5m05s elapsed total -> 55s remaining)
    advance(5 * 60 * 1000 - 15_000);
    expect(engine.isFinalMinute()).toBe(true);

    // Correct in final minute -> +100m
    expect(engine.submitAnswer(p1.id, 3)).toMatchObject({
      accepted: true,
      correct: true,
      deltaMeters: 100,
    });
    expect(p1.distance).toBe(200);
  });

  it('activates Fever Mode (+25m/answer) at 5 consecutive correct answers', () => {
    const { engine, p1, advance } = setupRace(0.0);

    // 3 answers (slow >4s to isolate base + fever math)
    advance(5000);
    engine.submitAnswer(p1.id, 0); // 50m, streak 1
    advance(5000);
    engine.submitAnswer(p1.id, 1); // 100m, streak 2
    advance(5000);
    engine.submitAnswer(p1.id, 2); // 150m, streak 3 -> wheel ROCKET
    advance(GAME_CONFIG.WHEEL_SPIN_MS); // +150m -> 300m

    advance(5000);
    engine.submitAnswer(p1.id, 3); // 350m, streak 4
    expect(p1.isFever).toBe(false);

    advance(5000);
    const res5 = engine.submitAnswer(p1.id, 0); // streak 5 -> Fever activated! +50 +25 = +75m
    expect(res5.isFever).toBe(true);
    expect(res5.deltaMeters).toBe(75);
    expect(p1.distance).toBe(425);

    // Wrong answer turns off Fever
    advance(5000);
    const resWrong = engine.submitAnswer(p1.id, 0); // Q2 correctIndex is 1
    expect(resWrong.correct).toBe(false);
    expect(resWrong.isFever).toBe(false);
  });

  it('triggers stadium events periodically (x2 meters, 2-streak wheel, supply drop)', () => {
    const { engine, p1, advance } = setupRace(0.0);

    // Advance 75s -> DOUBLE_METERS stadium event activates for 20s
    advance(GAME_CONFIG.STADIUM_EVENT_INTERVAL_MS);
    const pub = engine.getPublicState();
    expect(pub.activeStadiumEvent?.type).toBe('DOUBLE_METERS');

    // Answer slowly (>4s) -> 50 * 2 = 100m
    advance(5000);
    const resDouble = engine.submitAnswer(p1.id, 0);
    expect(resDouble.deltaMeters).toBe(100);

    // Let event expire (20s) + next interval (75s) -> FAST_WHEEL (2 streak = wheel)
    advance(GAME_CONFIG.STADIUM_EVENT_DURATION_MS + GAME_CONFIG.STADIUM_EVENT_INTERVAL_MS);
    expect(engine.getPublicState().activeStadiumEvent?.type).toBe('FAST_WHEEL');
    expect(engine.getStreakTarget()).toBe(2);

    // Note: p1 already has wheelProgress = 1 from before; 1 more correct triggers wheel at 2!
    const resFast = engine.submitAnswer(p1.id, 1);
    expect(resFast.triggeredWheel).toBe('ROCKET');
  });

  it('triggers 3s wheel on 3 consecutive correct answers and applies Rocket (+150m)', () => {
    const { engine, p1, advance } = setupRace(0.0);

    advance(5000);
    engine.submitAnswer(p1.id, 0);
    advance(5000);
    engine.submitAnswer(p1.id, 1);
    advance(5000);
    const res3 = engine.submitAnswer(p1.id, 2);

    expect(res3.triggeredWheel).toBe('ROCKET');
    expect(p1.distance).toBe(150);
    expect(p1.pendingWheel).not.toBeNull();
    expect(engine.submitAnswer(p1.id, 3).accepted).toBe(false);

    advance(GAME_CONFIG.WHEEL_SPIN_MS);
    expect(p1.pendingWheel).toBeNull();
    expect(p1.distance).toBe(300);
  });

  it('applies Ice Bullet for 8s and blocks answers while frozen', () => {
    const { engine, p1, p2, advance } = setupRace(0.15);

    engine.submitAnswer(p1.id, 0);
    engine.submitAnswer(p1.id, 1);
    const res3 = engine.submitAnswer(p1.id, 2);
    expect(res3.triggeredWheel).toBe('ICE');

    advance(GAME_CONFIG.WHEEL_SPIN_MS);
    expect(p1.pendingWheel?.awaitingTarget).toBe(true);

    const pick = engine.selectPowerUpTarget(p1.id, p2.id);
    expect(pick.accepted).toBe(true);
    expect(p2.activeDebuff?.type).toBe('ICE');
    expect(engine.submitAnswer(p2.id, 0).accepted).toBe(false);

    advance(GAME_CONFIG.ICE_DURATION_MS);
    expect(p2.activeDebuff).toBeNull();
    expect(engine.submitAnswer(p2.id, 0).accepted).toBe(true);
  });

  it('plants 12s Bomb that explodes -150m (floor 0m) or counter-attacks thrower -50m when defused', () => {
    const { engine, p1, p2, advance } = setupRace(0.4);

    advance(5000);
    engine.submitAnswer(p2.id, 0);
    advance(5000);
    engine.submitAnswer(p2.id, 1);
    expect(p2.distance).toBe(100);

    // p1 gets 3 streak -> 150m and plants BOMB on p2
    advance(5000);
    engine.submitAnswer(p1.id, 0);
    advance(5000);
    engine.submitAnswer(p1.id, 1);
    advance(5000);
    engine.submitAnswer(p1.id, 2);
    expect(p1.distance).toBe(150);
    advance(GAME_CONFIG.WHEEL_SPIN_MS);
    engine.selectPowerUpTarget(p1.id, p2.id);
    expect(p2.activeDebuff?.type).toBe('BOMB');

    // Let 12s expire -> explodes -150m from 100m -> floored at 0m
    advance(GAME_CONFIG.BOMB_DURATION_MS);
    expect(p2.activeDebuff).toBeNull();
    expect(p2.distance).toBe(0);

    // Immediately plant another bomb (no shield) and defuse it:
    // p2 gains +50m + 50m defuse = +100m, while p1 (thrower) loses -50m!
    advance(5000);
    engine.submitAnswer(p1.id, 3); // 200
    advance(5000);
    engine.submitAnswer(p1.id, 0); // 250 (Fever +25 = 275)
    advance(5000);
    engine.submitAnswer(p1.id, 1); // 350 -> BOMB
    const p1BeforeDefuse = p1.distance;
    advance(GAME_CONFIG.WHEEL_SPIN_MS);
    engine.selectPowerUpTarget(p1.id, p2.id);
    expect(p2.activeDebuff?.type).toBe('BOMB');

    advance(5000);
    const defuseRes = engine.submitAnswer(p2.id, 2);
    expect(defuseRes.correct).toBe(true);
    expect(defuseRes.defusedBomb).toBe(true);
    expect(p2.activeDebuff).toBeNull();
    expect(p2.distance).toBe(100);
    expect(p1.distance).toBe(p1BeforeDefuse - GAME_CONFIG.BOMB_DEFUSE_BONUS_M);
  });

  it('swaps directly with Top 1, or converts to +150m if Top 1 spins Swap', () => {
    const { engine, p1, p2, advance } = setupRace(0.65);

    advance(5000);
    engine.submitAnswer(p2.id, 0); // 50
    advance(5000);
    engine.submitAnswer(p2.id, 1); // 100
    advance(5000);
    engine.submitAnswer(p2.id, 0); // wrong
    advance(5000);
    engine.submitAnswer(p2.id, 3); // 150
    advance(5000);
    engine.submitAnswer(p2.id, 0); // 200

    advance(5000);
    engine.submitAnswer(p1.id, 0); // 50
    advance(5000);
    engine.submitAnswer(p1.id, 1); // 100
    advance(5000);
    engine.submitAnswer(p1.id, 2); // 150 -> SWAP with p2 (200m)
    advance(GAME_CONFIG.WHEEL_SPIN_MS);

    expect(p1.distance).toBe(200);
    expect(p2.distance).toBe(150);

    // p1 is Top 1 -> streak reaches 5 & 6 (Fever +25m each), and spinning SWAP converts to +150m
    advance(5000);
    engine.submitAnswer(p1.id, 3); // streak 4: +50 -> 250
    advance(5000);
    engine.submitAnswer(p1.id, 0); // streak 5 (Fever): +75 -> 325
    advance(5000);
    engine.submitAnswer(p1.id, 1); // streak 6 (Fever): +75 -> 400 -> SWAP fallback +150
    advance(GAME_CONFIG.WHEEL_SPIN_MS);
    expect(p1.distance).toBe(550);
  });

  it('supports x1.5 total score, x2 20s buff, Steal 25%, and -20% hazard penalty', () => {
    const { engine, p1, p2, advance, setRng } = setupRace(0.55);

    // p1 gets 3 right -> 150m -> x1.5 -> +75m = 225m
    engine.submitAnswer(p1.id, 0);
    engine.submitAnswer(p1.id, 1);
    const resMultiply = engine.submitAnswer(p1.id, 2);
    expect(resMultiply.triggeredWheel).toBe('MULTIPLY_1_5');
    advance(GAME_CONFIG.WHEEL_SPIN_MS);
    expect(p1.distance).toBe(225);

    // Switch rng = 0.80 -> slot 6 ('DOUBLE_BUFF') for p2
    setRng(0.8);
    engine.submitAnswer(p2.id, 0);
    engine.submitAnswer(p2.id, 1);
    const resDouble = engine.submitAnswer(p2.id, 2);
    expect(resDouble.triggeredWheel).toBe('DOUBLE_BUFF');
    advance(GAME_CONFIG.WHEEL_SPIN_MS);
    const ansDoubled = engine.submitAnswer(p2.id, 3);
    expect(ansDoubled.deltaMeters).toBe(100);
    expect(p2.distance).toBe(250);

    // Switch rng = 0.28 -> slot 2 ('STEAL'): p2 steals 25% from p1 (225 * 0.25 = 56m)
    setRng(0.28);
    engine.submitAnswer(p2.id, 0); // streak 5 -> Fever +25 + 100 = 125 -> 375
    engine.submitAnswer(p2.id, 1); // +125 -> 500 -> STEAL
    advance(GAME_CONFIG.WHEEL_SPIN_MS);
    expect(p2.pendingWheel?.awaitingTarget).toBe(true);
    const p1BeforeSteal = p1.distance;
    const expectedSteal = Math.floor(p1BeforeSteal * GAME_CONFIG.STEAL_RATIO);
    const p2BeforeSteal = p2.distance;
    engine.selectPowerUpTarget(p2.id, p1.id);
    expect(p1.distance).toBe(p1BeforeSteal - expectedSteal);
    expect(p2.distance).toBe(p2BeforeSteal + expectedSteal);

    // Switch rng = 0.90 -> slot 7 ('TAX_PENALTY'): p2 loses 20%
    setRng(0.9);
    engine.submitAnswer(p2.id, 2);
    engine.submitAnswer(p2.id, 3);
    const resTax = engine.submitAnswer(p2.id, 0);
    expect(resTax.triggeredWheel).toBe('TAX_PENALTY');
    const distBeforeTax = p2.distance;
    advance(GAME_CONFIG.WHEEL_SPIN_MS);
    const expectedLoss = Math.round(distBeforeTax * GAME_CONFIG.TAX_PENALTY_RATIO);
    expect(p2.distance).toBe(distBeforeTax - expectedLoss);
  });

  it('ends race cleanly after 6 minutes', () => {
    const { engine, p1, advance } = setupRace(0.0);
    advance(GAME_CONFIG.DEFAULT_DURATION_MS);
    expect(engine.phase).toBe('FINISHED');
    expect(engine.getRemainingMs()).toBe(0);
    expect(engine.submitAnswer(p1.id, 0).accepted).toBe(false);
  });

  it('handles 50 concurrent players across a full match with compact player payloads', () => {
    let now = 1_000_000;
    let rngTick = 0;
    const engine = new GameRoomEngine({
      pin: '505050',
      shuffleQuestions: true,
      now: () => now,
      rng: () => {
        rngTick = (rngTick + 0.17) % 1;
        return rngTick;
      },
    });
    engine.setQuestions([
      { id: 'q1', prompt: 'Q1', options: ['a', 'b', 'c', 'd'], correctIndex: 0 },
      { id: 'q2', prompt: 'Q2', options: ['a', 'b', 'c', 'd'], correctIndex: 1 },
      { id: 'q3', prompt: 'Q3', options: ['a', 'b', 'c', 'd'], correctIndex: 2 },
      { id: 'q4', prompt: 'Q4', options: ['a', 'b', 'c', 'd'], correctIndex: 3 },
    ]);

    const playerIds: string[] = [];
    for (let i = 1; i <= 50; i += 1) {
      const res = engine.addOrReconnectPlayer({
        id: `sock-${i}`,
        name: `HocSinh_${i}`,
        avatarId: i % 50,
      });
      expect(res.player).toBeDefined();
      playerIds.push(res.player!.id);
    }

    expect(engine.startMatch().ok).toBe(true);
    now += GAME_CONFIG.COUNTDOWN_SECONDS * 1000;
    engine.tick();
    expect(engine.phase).toBe('RACING');

    const startedCpu = performance.now();
    // Simulate 50 players answering, picking targets, and ticking across the whole match
    for (let step = 0; step < 240; step += 1) {
      for (let idx = 0; idx < playerIds.length; idx += 1) {
        const pid = playerIds[idx];
        const priv = engine.getPrivateState(pid);
        if (priv?.pendingWheel?.awaitingTarget && priv.pendingWheel.candidates?.length) {
          engine.selectPowerUpTarget(pid, priv.pendingWheel.candidates[0].id);
        } else if (priv?.currentQuestion && (step + idx) % 3 !== 2) {
          // Mix right and wrong answers
          const qIdx = Number(priv.currentQuestion.id.slice(1)) - 1;
          const answer = (idx + step) % 5 === 0 ? (qIdx + 1) % 4 : qIdx;
          engine.submitAnswer(pid, answer);
        }
      }

      now += 1500;
      engine.tick();

      const sorted = engine.getSortedPlayers();
      const rankMap = new Map<string, number>();
      sorted.forEach((p, i) => rankMap.set(p.id, i + 1));

      if (step === 100) {
        const hostView = engine.getPublicState({ includePlayers: true, sortedPlayers: sorted });
        const playerRoomView = engine.getPublicState({
          includePlayers: false,
          sortedPlayers: sorted,
        });
        const samplePrivate = engine.getPrivateState(playerIds[0], sorted, rankMap);
        expect(hostView.players).toHaveLength(50);
        expect(playerRoomView.players).toHaveLength(0);
        expect(samplePrivate?.totalPlayers).toBe(50);

        const hostBytes = JSON.stringify(hostView).length;
        const playerBytes = JSON.stringify({ room: playerRoomView, me: samplePrivate }).length;
        expect(playerBytes).toBeLessThan(hostBytes / 3);
      }

      if (engine.phase === 'FINISHED') break;
    }
    const elapsedCpuMs = performance.now() - startedCpu;

    expect(engine.phase).toBe('FINISHED');
    expect(elapsedCpuMs).toBeLessThan(2000);
    const finalState = engine.getPublicState();
    expect(finalState.players).toHaveLength(50);
    finalState.players.forEach((p, idx) => {
      expect(p.rank).toBe(idx + 1);
      expect(Number.isFinite(p.distance)).toBe(true);
      expect(p.distance).toBeGreaterThanOrEqual(0);
    });
  });
});
