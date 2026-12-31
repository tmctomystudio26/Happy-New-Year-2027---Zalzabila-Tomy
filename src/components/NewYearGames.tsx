import { useCallback, useEffect, useRef, useState } from 'react';
import { AnimatePresence, motion } from 'motion/react';
import {
  CheckCircle2,
  ChevronLeft,
  ChevronRight,
  Clock,
  Flame,
  Gift,
  Lock,
  Plus,
  RotateCcw,
  Sparkles,
  Undo2,
} from 'lucide-react';
import {
  FORTUNE_CRACKERS,
  RESOLUTION_THEMES,
  RESOLUTION_WORD_BANK,
  WISH_LANTERNS,
} from '../data/newYearContent';
import {
  appendResolutionWord,
  calculateFireworkBurstPoints,
  CLOCK_ROUND_SEQUENCES,
  evaluateClockTap,
  GAME_TARGETS,
  isClockGameComplete,
  isCrackerGameComplete,
  isFireworkGameComplete,
  isLanternGameComplete,
  isResolutionGameComplete,
  toggleLanternReleased,
} from '../utils/newYear';
import { KineticHeading } from './KineticTypography';
import { BUTTON_SPRING, SILK_EASE, STAGE_CARD_MOTION } from './stageMotion';

interface GameNavProps {
  onBack: () => void;
  onNext: () => void;
  nextLabel?: string;
  isComplete: boolean;
  progressPct: number;
  progressLabel: string;
}

function GameFooterNav({
  onBack,
  onNext,
  nextLabel = 'Game Berikutnya',
  isComplete,
  progressPct,
  progressLabel,
}: GameNavProps) {
  const safePct = Math.min(100, Math.max(0, Math.round(progressPct)));
  return (
    <div className="mt-5 border-t border-white/12 pt-3.5">
      {/* Live Progress Bar & Unlock Status */}
      <div className="mb-3">
        <div className="mb-1.5 flex items-start justify-between gap-2 text-[11px] font-semibold">
          <span
            className={`inline-flex min-w-0 items-start gap-1.5 leading-snug ${
              isComplete ? 'text-[#f5cf73]' : 'text-[#c8c4d8]'
            }`}
          >
            {isComplete ? (
              <CheckCircle2 className="mt-0.5 h-3.5 w-3.5 shrink-0 text-[#f5cf73]" />
            ) : (
              <Lock className="mt-0.5 h-3.5 w-3.5 shrink-0 text-[#f29cb8]" />
            )}
            <span className="min-w-0 break-words">{progressLabel}</span>
          </span>
          <span className="font-mono-num shrink-0 text-[#f5cf73]">{safePct}%</span>
        </div>
        <div className="h-1.5 w-full overflow-hidden rounded-full bg-white/12">
          <motion.div
            className="h-full rounded-full bg-gradient-to-r from-[#d49b2f] via-[#f5cf73] to-[#f29cb8]"
            initial={false}
            animate={{ width: `${safePct}%` }}
            transition={{ type: 'spring', stiffness: 160, damping: 24 }}
          />
        </div>
      </div>

      <div className="flex flex-col-reverse gap-2.5 sm:flex-row sm:items-center sm:justify-between sm:gap-3">
        <motion.button
          type="button"
          onClick={onBack}
          {...BUTTON_SPRING}
          className="inline-flex min-h-[44px] w-full sm:w-auto max-w-full items-center justify-center gap-1.5 rounded-full border border-white/20 bg-white/10 px-4 py-2 text-sm font-medium text-[#f8f4ea] transition hover:bg-white/18 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#f5cf73] sm:whitespace-nowrap"
        >
          <ChevronLeft className="h-4 w-4 shrink-0" />
          <span>Kembali</span>
        </motion.button>
        <motion.button
          type="button"
          disabled={!isComplete}
          onClick={onNext}
          whileHover={isComplete ? { scale: 1.03, y: -1 } : undefined}
          whileTap={isComplete ? { scale: 0.965, y: 0 } : undefined}
          aria-disabled={!isComplete}
          className={`inline-flex min-h-[44px] w-full sm:w-auto max-w-full items-center justify-center gap-2 rounded-full border px-4 sm:px-5 py-2.5 text-xs sm:text-sm font-bold transition text-center leading-tight sm:whitespace-nowrap focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#f5cf73] ${
            isComplete
              ? 'border-[#fff2c2]/60 bg-gradient-to-r from-[#d49b2f] via-[#f2c968] to-[#e88ca8] text-[#111831] shadow-[0_10px_24px_rgba(245,207,115,0.28)] hover:brightness-105'
              : 'cursor-not-allowed border-white/15 bg-white/10 text-[#9c9ab4]'
          }`}
        >
          {!isComplete && <Lock className="h-3.5 w-3.5 shrink-0" />}
          <span>{nextLabel}</span>
          {isComplete && <ChevronRight className="h-4 w-4 shrink-0" />}
        </motion.button>
      </div>
    </div>
  );
}

/* =========================================================================
 * GAME 1: PECAHKAN KEMBANG API 2027 (Canvas2D Firework Sky Tapper)
 * ========================================================================= */
interface MiniRocket {
  id: number;
  x: number;
  y: number;
  vy: number;
  targetY: number;
  radius: number;
  color: string;
  isHeart: boolean;
}

interface MiniSpark {
  x: number;
  y: number;
  vx: number;
  vy: number;
  life: number;
  maxLife: number;
  color: string;
  size: number;
}

interface FloatingScore {
  x: number;
  y: number;
  text: string;
  life: number;
  color: string;
}

interface FireworkTapperGameProps {
  initialScore: number;
  initialBestCombo: number;
  initialPlayed: boolean;
  onComplete: (score: number, bestCombo: number, played: boolean) => void;
  onLaunchGlobal: () => void;
  onBack: () => void;
  onNext: () => void;
}

const MINI_COLORS = ['#ffd875', '#ff9ec2', '#7dd3fc', '#fda4af', '#c4b5fd'];
const GAME_DURATION = 18;

export function FireworkTapperGame({
  initialScore,
  initialBestCombo,
  initialPlayed,
  onComplete,
  onLaunchGlobal,
  onBack,
  onNext,
}: FireworkTapperGameProps) {
  const [phase, setPhase] = useState<'ready' | 'playing' | 'done'>(
    initialPlayed ? 'done' : 'ready'
  );
  const [playedOnce, setPlayedOnce] = useState(initialPlayed);
  const [score, setScore] = useState(initialScore);
  const [combo, setCombo] = useState(0);
  const [bestCombo, setBestCombo] = useState(initialBestCombo);
  const [timeLeft, setTimeLeft] = useState(GAME_DURATION);

  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const stateRef = useRef({
    phase: initialPlayed ? 'done' : 'ready',
    score: initialScore,
    combo: 0,
    bestCombo: initialBestCombo,
    timeLeft: GAME_DURATION,
    nextId: 1,
    spawnTimer: 0.25,
    rockets: [] as MiniRocket[],
    sparks: [] as MiniSpark[],
    popups: [] as FloatingScore[],
  });

  const onCompleteRef = useRef(onComplete);
  onCompleteRef.current = onComplete;
  const onLaunchRef = useRef(onLaunchGlobal);
  onLaunchRef.current = onLaunchGlobal;

  const startRound = useCallback(() => {
    const s = stateRef.current;
    s.phase = 'playing';
    s.score = 0;
    s.combo = 0;
    s.bestCombo = 0;
    s.timeLeft = GAME_DURATION;
    s.spawnTimer = 0.2;
    s.rockets = [];
    s.sparks = [];
    s.popups = [];
    setScore(0);
    setCombo(0);
    setBestCombo(0);
    setTimeLeft(GAME_DURATION);
    setPhase('playing');
  }, []);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    let rafId = 0;
    let width = 320;
    let height = 250;

    const resize = () => {
      const rect = canvas.getBoundingClientRect();
      width = Math.max(220, rect.width);
      height = Math.max(180, rect.height);
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      canvas.width = Math.floor(width * dpr);
      canvas.height = Math.floor(height * dpr);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    };
    resize();

    const ro = new ResizeObserver(resize);
    ro.observe(canvas);

    let last = performance.now();
    let hudTick = 0;

    const spawnRocket = () => {
      const s = stateRef.current;
      const isHeart = Math.random() < 0.3;
      const x = 36 + Math.random() * Math.max(40, width - 72);
      const targetY = 44 + Math.random() * Math.max(40, height * 0.44);
      s.rockets.push({
        id: s.nextId++,
        x,
        y: height + 18,
        vy: -(82 + Math.random() * 34),
        targetY,
        radius: isHeart ? 24 : 21,
        color: isHeart ? '#ff7fb8' : MINI_COLORS[Math.floor(Math.random() * MINI_COLORS.length)],
        isHeart,
      });
    };

    const drawBackdrop = () => {
      const grad = ctx.createLinearGradient(0, 0, 0, height);
      grad.addColorStop(0, '#070b1e');
      grad.addColorStop(0.65, '#121c44');
      grad.addColorStop(1, '#231c3d');
      ctx.fillStyle = grad;
      ctx.fillRect(0, 0, width, height);

      ctx.fillStyle = 'rgba(255,248,220,0.72)';
      for (let i = 0; i < 24; i++) {
        const sx = ((i * 97 + 19) % 100) * 0.01 * width;
        const sy = ((i * 53 + 11) % 78) * 0.01 * height;
        const sr = i % 3 === 0 ? 1.5 : 0.9;
        ctx.beginPath();
        ctx.arc(sx, sy, sr, 0, Math.PI * 2);
        ctx.fill();
      }
    };

    const loop = (now: number) => {
      const dt = Math.min(0.05, Math.max(0.001, (now - last) / 1000));
      last = now;
      const s = stateRef.current;

      drawBackdrop();

      if (s.phase === 'playing') {
        s.timeLeft = Math.max(0, s.timeLeft - dt);
        s.spawnTimer -= dt;
        const maxActive = s.timeLeft < 8 ? 5 : 4;
        if (s.spawnTimer <= 0 && s.rockets.length < maxActive) {
          spawnRocket();
          s.spawnTimer = 0.54 + Math.random() * 0.4;
        }

        hudTick += dt;
        if (hudTick >= 0.12) {
          hudTick = 0;
          setTimeLeft(Math.ceil(s.timeLeft));
        }

        if (s.timeLeft <= 0) {
          s.phase = 'done';
          setTimeLeft(0);
          setPhase('done');
          setPlayedOnce(true);
          setScore(s.score);
          setBestCombo(s.bestCombo);
          onCompleteRef.current(s.score, s.bestCombo, true);
          onLaunchRef.current();
        }
      }

      for (let i = s.rockets.length - 1; i >= 0; i--) {
        const r = s.rockets[i];
        r.y += r.vy * dt;
        if (r.y < r.targetY) {
          r.vy += 42 * dt;
        }
        if (r.y < -36 || (s.phase === 'playing' && r.y > height + 40 && r.vy > 0)) {
          if (s.phase === 'playing' && r.y > height + 40) {
            s.combo = 0;
            setCombo(0);
          }
          s.rockets.splice(i, 1);
          continue;
        }

        ctx.save();
        ctx.strokeStyle = 'rgba(245,207,115,0.38)';
        ctx.lineWidth = 1.5;
        ctx.beginPath();
        ctx.arc(r.x, r.y, r.radius + 5, 0, Math.PI * 2);
        ctx.stroke();

        const tailGrad = ctx.createLinearGradient(r.x, r.y, r.x, r.y + 28);
        tailGrad.addColorStop(0, r.color);
        tailGrad.addColorStop(1, 'rgba(255,255,255,0)');
        ctx.strokeStyle = tailGrad;
        ctx.lineWidth = 3;
        ctx.beginPath();
        ctx.moveTo(r.x, r.y + 8);
        ctx.lineTo(r.x, r.y + 30);
        ctx.stroke();

        ctx.fillStyle = r.color;
        ctx.beginPath();
        ctx.arc(r.x, r.y, r.radius * 0.72, 0, Math.PI * 2);
        ctx.fill();

        ctx.fillStyle = '#111831';
        ctx.font = r.isHeart ? 'bold 16px sans-serif' : 'bold 13px sans-serif';
        ctx.textAlign = 'center';
        ctx.textBaseline = 'middle';
        ctx.fillText(r.isHeart ? '♥' : '✦', r.x, r.y + 0.5);
        ctx.restore();
      }

      for (let i = s.sparks.length - 1; i >= 0; i--) {
        const sp = s.sparks[i];
        sp.life += dt;
        if (sp.life >= sp.maxLife) {
          s.sparks.splice(i, 1);
          continue;
        }
        sp.vx *= 0.96;
        sp.vy = sp.vy * 0.96 + 75 * dt;
        sp.x += sp.vx * dt;
        sp.y += sp.vy * dt;
        ctx.globalAlpha = 1 - sp.life / sp.maxLife;
        ctx.fillStyle = sp.color;
        ctx.beginPath();
        ctx.arc(sp.x, sp.y, sp.size, 0, Math.PI * 2);
        ctx.fill();
      }
      ctx.globalAlpha = 1;

      for (let i = s.popups.length - 1; i >= 0; i--) {
        const p = s.popups[i];
        p.life += dt;
        p.y -= 36 * dt;
        if (p.life >= 0.85) {
          s.popups.splice(i, 1);
          continue;
        }
        ctx.globalAlpha = 1 - p.life / 0.85;
        ctx.font = 'bold 14px "JetBrains Mono", monospace';
        ctx.textAlign = 'center';
        ctx.fillStyle = p.color;
        ctx.fillText(p.text, p.x, p.y);
      }
      ctx.globalAlpha = 1;

      rafId = requestAnimationFrame(loop);
    };

    rafId = requestAnimationFrame(loop);

    return () => {
      cancelAnimationFrame(rafId);
      ro.disconnect();
    };
  }, []);

  const handlePointerDown = (e: React.PointerEvent<HTMLCanvasElement>) => {
    const s = stateRef.current;
    if (s.phase !== 'playing') return;
    const canvas = canvasRef.current;
    if (!canvas) return;
    const rect = canvas.getBoundingClientRect();
    const px = e.clientX - rect.left;
    const py = e.clientY - rect.top;

    for (let i = s.rockets.length - 1; i >= 0; i--) {
      const r = s.rockets[i];
      const dx = px - r.x;
      const dy = py - r.y;
      const hitRadius = r.radius + 16;
      if (dx * dx + dy * dy <= hitRadius * hitRadius) {
        s.rockets.splice(i, 1);
        const result = calculateFireworkBurstPoints(r.isHeart, s.combo);
        s.score += result.points;
        s.combo = result.nextCombo;
        s.bestCombo = Math.max(s.bestCombo, result.nextCombo);

        setScore(s.score);
        setCombo(s.combo);
        setBestCombo(s.bestCombo);

        const burstCount = r.isHeart ? 24 : 16;
        for (let k = 0; k < burstCount; k++) {
          const angle = (k / burstCount) * Math.PI * 2;
          const speed = 60 + Math.random() * 95;
          s.sparks.push({
            x: r.x,
            y: r.y,
            vx: Math.cos(angle) * speed,
            vy: Math.sin(angle) * speed,
            life: 0,
            maxLife: 0.55 + Math.random() * 0.25,
            color: k % 2 === 0 ? r.color : '#fff8d4',
            size: 2.2 + Math.random() * 1.6,
          });
        }
        s.popups.push({
          x: r.x,
          y: r.y - 10,
          text: `+${result.points}${result.multiplier > 1 ? ` x${result.multiplier}` : ''}`,
          life: 0,
          color: r.isHeart ? '#ffb5d8' : '#ffd875',
        });
        break;
      }
    }
  };

  const targetScore = GAME_TARGETS.fireworkMinScore;
  const isComplete = isFireworkGameComplete(score, playedOnce);
  const progressPct = Math.min(100, (score / targetScore) * 100);
  const progressLabel = isComplete
    ? `Target tercapai (${score}/${targetScore} poin)! Lanjut ke Game 2`
    : phase === 'done'
    ? `Skor ${score}/${targetScore} — main lagi untuk kumpulkan minimal ${targetScore} poin`
    : `Kumpulkan minimal ${targetScore} poin & selesaikan 1 ronde (${score}/${targetScore})`;

  return (
    <motion.div
      {...STAGE_CARD_MOTION}
      className="stage-card-surface mx-auto w-full max-w-xl rounded-3xl border border-[#f5cf73]/30 p-4 sm:p-6 shadow-[0_24px_60px_rgba(0,0,0,0.48)]"
    >
      <p className="text-center text-xs font-semibold text-[#f5cf73]">
        Game Tahun Baru 1 dari 5 · Pecahkan Kembang Api
      </p>
      <KineticHeading
        text="Pecahkan Kembang Api 2027"
        highlightWords={['Kembang', 'Api', '2027']}
        className="font-display mt-1 text-center text-2xl sm:text-3xl font-bold text-[#f8f4ea]"
      />
      <p className="mt-1 text-center text-xs sm:text-sm text-[#d7d3e3]">
        Ketuk kembang api yang meluncur naik sampai minimal <strong className="text-[#f5cf73]">{targetScore} poin</strong> untuk membuka game berikutnya.
      </p>

      <div className="mt-4 grid grid-cols-3 gap-2 text-center">
        <div className="rounded-xl border border-[#f5cf73]/30 bg-[#0e1530]/85 px-2 py-2">
          <div className="text-[11px] font-medium text-[#c8c4d8]">Skor / Target</div>
          <div className="font-mono-num text-lg font-bold text-[#f5cf73]">
            {score}/{targetScore}
          </div>
        </div>
        <div className="rounded-xl border border-[#f29cb8]/30 bg-[#1a1533]/85 px-2 py-2">
          <div className="text-[11px] font-medium text-[#c8c4d8]">Combo</div>
          <div className="font-mono-num text-lg font-bold text-[#f29cb8]">
            {combo >= 8 ? 'x3' : combo >= 4 ? 'x2' : 'x1'} · {combo}
          </div>
        </div>
        <div className="rounded-xl border border-[#7dd3fc]/30 bg-[#0f1c3d]/85 px-2 py-2">
          <div className="text-[11px] font-medium text-[#c8c4d8]">Waktu</div>
          <div className="font-mono-num text-lg font-bold text-[#93c5fd]">{timeLeft}s</div>
        </div>
      </div>

      <div
        data-interactive="true"
        className="relative mt-3 overflow-hidden rounded-2xl border border-[#f5cf73]/35 shadow-inner"
      >
        <canvas
          ref={canvasRef}
          data-testid="firework-game-canvas"
          onPointerDown={handlePointerDown}
          className="block h-[220px] sm:h-[245px] w-full cursor-crosshair touch-none"
        />

        {phase !== 'playing' && (
          <div className="absolute inset-0 flex flex-col items-center justify-center bg-[#080d22]/80 px-4 text-center text-[#f8f4ea]">
            <Sparkles className="mb-2 h-8 w-8 text-[#f5cf73]" />
            <p className="font-display text-2xl font-bold text-[#f5cf73]">
              {phase === 'ready'
                ? 'Siap Nyalakan Langit 2027?'
                : isComplete
                ? `Berhasil! ${score} Poin Kilau!`
                : `Baru ${score} / ${targetScore} Poin`}
            </p>
            <p className="mt-1 max-w-xs text-xs text-[#d7d3e3]">
              {phase === 'ready'
                ? `Sentuh roket bercahaya & hati merah muda selama ${GAME_DURATION} detik.`
                : isComplete
                ? `Combo terbaikmu x${bestCombo >= 8 ? 3 : bestCombo >= 4 ? 2 : 1}. Kamu sudah boleh lanjut ke game berikutnya!`
                : `Ayo coba sekali lagi supaya tembus minimal ${targetScore} poin ya sayang!`}
            </p>
            <motion.button
              type="button"
              onClick={startRound}
              {...BUTTON_SPRING}
              className="mt-4 inline-flex min-h-[44px] max-w-full items-center justify-center gap-2 rounded-full bg-gradient-to-r from-[#d49b2f] via-[#f2c968] to-[#e88ca8] px-5 sm:px-6 py-2 text-xs sm:text-sm font-bold text-[#111831] shadow-lg focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#f5cf73] text-center leading-tight"
            >
              {phase === 'ready' ? (
                <span>Mulai Main ({GAME_DURATION} Detik)</span>
              ) : (
                <>
                  <RotateCcw className="h-4 w-4 shrink-0" />
                  <span>Main Lagi</span>
                </>
              )}
            </motion.button>
          </div>
        )}
      </div>

      <GameFooterNav
        onBack={onBack}
        isComplete={isComplete}
        progressPct={progressPct}
        progressLabel={progressLabel}
        onNext={() => {
          onComplete(score, bestCombo, playedOnce);
          onNext();
        }}
      />
    </motion.div>
  );
}

/* =========================================================================
 * GAME 2: HITUNG MUNDUR JAM TENGAH MALAM (Midnight Chime Sequence Match)
 * ========================================================================= */
const CLOCK_PADS = [
  { id: 0, hour: '12', label: 'Tengah Malam', color: 'from-[#d49b2f] to-[#f5cf73] text-[#111831]', activeRing: 'ring-[#fff2c2]' },
  { id: 1, hour: '03', label: 'Harapan', color: 'from-[#2563eb] to-[#60a5fa] text-white', activeRing: 'ring-[#93c5fd]' },
  { id: 2, hour: '06', label: 'Fajar 2027', color: 'from-[#be185d] to-[#f29cb8] text-white', activeRing: 'ring-[#fbcfe8]' },
  { id: 3, hour: '09', label: 'Doa Kita', color: 'from-[#6d28d9] to-[#a78bfa] text-white', activeRing: 'ring-[#ddd6fe]' },
];

interface MidnightChimeGameProps {
  initialRounds: number;
  onComplete: (roundsCompleted: number) => void;
  onLaunchGlobal: () => void;
  onBack: () => void;
  onNext: () => void;
}

export function MidnightChimeGame({
  initialRounds,
  onComplete,
  onLaunchGlobal,
  onBack,
  onNext,
}: MidnightChimeGameProps) {
  const [roundIdx, setRoundIdx] = useState(
    initialRounds >= CLOCK_ROUND_SEQUENCES.length ? CLOCK_ROUND_SEQUENCES.length - 1 : initialRounds
  );
  const [completedRounds, setCompletedRounds] = useState(initialRounds);
  const [litPad, setLitPad] = useState<number | null>(null);
  const [isShowing, setIsShowing] = useState(false);
  const [playerInput, setPlayerInput] = useState<number[]>([]);
  const [statusMsg, setStatusMsg] = useState(
    initialRounds >= CLOCK_ROUND_SEQUENCES.length
      ? 'Lonceng 2027 berdentang sempurna! Semua 3 ronde selesai.'
      : 'Tekan "Putar Irama Lonceng" lalu ikuti urutan cahayanya.'
  );
  const [shake, setShake] = useState(false);
  const timersRef = useRef<number[]>([]);

  const clearTimers = () => {
    timersRef.current.forEach((id) => window.clearTimeout(id));
    timersRef.current = [];
  };

  useEffect(() => () => clearTimers(), []);

  const playSequence = (targetRound: number) => {
    clearTimers();
    const seq = CLOCK_ROUND_SEQUENCES[targetRound];
    if (!seq) return;
    setIsShowing(true);
    setPlayerInput([]);
    setStatusMsg(`Perhatikan urutan ${seq.length} lonceng Ronde ${targetRound + 1}...`);

    seq.forEach((padId, step) => {
      const startTimer = window.setTimeout(() => {
        setLitPad(padId);
        const endTimer = window.setTimeout(() => setLitPad(null), 420);
        timersRef.current.push(endTimer);
      }, 360 + step * 680);
      timersRef.current.push(startTimer);
    });

    const finishTimer = window.setTimeout(() => {
      setIsShowing(false);
      setStatusMsg('Sekarang giliranmu mengetuk lonceng sesuai urutan!');
    }, 360 + seq.length * 680 + 180);
    timersRef.current.push(finishTimer);
  };

  const handleTapPad = (padId: number) => {
    if (isShowing || completedRounds >= CLOCK_ROUND_SEQUENCES.length) return;
    const seq = CLOCK_ROUND_SEQUENCES[roundIdx];
    setLitPad(padId);
    const flashId = window.setTimeout(() => setLitPad(null), 200);
    timersRef.current.push(flashId);

    const res = evaluateClockTap(seq, playerInput, padId);
    if (res.status === 'mistake') {
      setShake(true);
      setPlayerInput([]);
      setStatusMsg('Hampir tepat! Coba putar ulang lalu ulangi dari awal ya.');
      const t = window.setTimeout(() => setShake(false), 380);
      timersRef.current.push(t);
      return;
    }

    setPlayerInput(res.nextInput);
    if (res.status === 'round-clear') {
      const nextDone = Math.max(completedRounds, roundIdx + 1);
      setCompletedRounds(nextDone);
      onComplete(nextDone);
      onLaunchGlobal();

      if (roundIdx + 1 < CLOCK_ROUND_SEQUENCES.length) {
        const nextRound = roundIdx + 1;
        setRoundIdx(nextRound);
        setPlayerInput([]);
        setStatusMsg(`Ronde ${roundIdx + 1} berhasil! Menyiapkan Ronde ${nextRound + 1}...`);
        const t = window.setTimeout(() => playSequence(nextRound), 950);
        timersRef.current.push(t);
      } else {
        setStatusMsg('Tepat pukul 00:00! Lonceng Tahun Baru 2027 berbunyi merdu!');
      }
    }
  };

  const allDone = isClockGameComplete(completedRounds);
  const progressPct = (completedRounds / GAME_TARGETS.clockRequiredRounds) * 100;
  const progressLabel = allDone
    ? 'Semua 3 ronde lonceng selesai! Lanjut ke Game 3'
    : `Selesaikan ronde lonceng (${completedRounds}/${GAME_TARGETS.clockRequiredRounds})`;

  return (
    <motion.div
      {...STAGE_CARD_MOTION}
      className="stage-card-surface mx-auto w-full max-w-lg rounded-3xl border border-[#f5cf73]/30 p-4 sm:p-6 shadow-[0_24px_60px_rgba(0,0,0,0.48)]"
    >
      <p className="text-center text-xs font-semibold text-[#f5cf73]">
        Game Tahun Baru 2 dari 5 · Hitung Mundur Tengah Malam
      </p>
      <KineticHeading
        text="Lonceng Jam Tengah Malam"
        highlightWords={['Tengah', 'Malam']}
        className="font-display mt-1 text-center text-2xl sm:text-3xl font-bold text-[#f8f4ea]"
      />
      <p className="mt-1 text-center text-xs sm:text-sm text-[#d7d3e3]">
        Ikuti urutan cahaya lonceng jam 2027 selama 3 ronde menuju pukul 00:00!
      </p>

      <div className="mt-4 flex items-center justify-between rounded-2xl border border-[#f5cf73]/30 bg-[#0e1530]/85 px-4 py-2.5 text-xs font-semibold text-[#f8f4ea]">
        <span className="inline-flex items-center gap-1.5">
          <Clock className="h-4 w-4 text-[#f5cf73]" />
          Progres: {completedRounds} / {GAME_TARGETS.clockRequiredRounds} Ronde
        </span>
        <span className="font-mono-num text-[#f29cb8]">
          {allDone ? '00:00:00' : `23:59:${String(57 + completedRounds).padStart(2, '0')}`}
        </span>
      </div>

      <motion.div
        animate={shake ? { x: [-8, 8, -5, 5, 0] } : { x: 0 }}
        transition={{ duration: 0.35 }}
        className="mt-5 grid grid-cols-2 gap-3"
      >
        {CLOCK_PADS.map((pad) => {
          const isLit = litPad === pad.id;
          return (
            <motion.button
              key={pad.id}
              type="button"
              disabled={isShowing}
              onClick={() => handleTapPad(pad.id)}
              whileTap={{ scale: 0.94 }}
              aria-label={`Lonceng jam ${pad.hour} ${pad.label}`}
              className={`relative flex min-h-[88px] flex-col items-center justify-center rounded-2xl border border-white/25 bg-gradient-to-br ${pad.color} p-4 shadow-md transition duration-150 focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-[#f5cf73] disabled:cursor-not-allowed ${
                isLit
                  ? `scale-[1.04] brightness-125 ring-4 ${pad.activeRing} shadow-xl`
                  : 'opacity-90 hover:opacity-100'
              }`}
            >
              <span className="font-mono-num text-2xl font-bold">{pad.hour}:00</span>
              <span className="mt-0.5 text-xs font-semibold opacity-90">{pad.label}</span>
            </motion.button>
          );
        })}
      </motion.div>

      <p className="mt-4 min-h-[36px] text-center text-xs sm:text-sm font-medium text-[#e6e1d6]">
        {statusMsg}
      </p>

      <div className="mt-2 flex flex-wrap justify-center gap-2.5">
        {!allDone ? (
          <motion.button
            type="button"
            disabled={isShowing}
            onClick={() => playSequence(roundIdx)}
            {...BUTTON_SPRING}
            className="inline-flex min-h-[42px] max-w-full items-center justify-center gap-2 rounded-full border border-[#f5cf73]/55 bg-[#1b2449] px-4 sm:px-5 py-2 text-xs sm:text-sm font-semibold text-[#f5cf73] shadow-sm transition hover:bg-[#253161] disabled:opacity-60 text-center"
          >
            <Sparkles className="h-4 w-4 shrink-0" />
            <span>{isShowing ? 'Memutar Irama...' : 'Putar Irama Lonceng'}</span>
          </motion.button>
        ) : (
          <motion.button
            type="button"
            onClick={() => {
              setRoundIdx(0);
              setCompletedRounds(0);
              setPlayerInput([]);
              onComplete(0);
              playSequence(0);
            }}
            {...BUTTON_SPRING}
            className="inline-flex min-h-[42px] max-w-full items-center justify-center gap-2 rounded-full border border-white/25 bg-white/10 px-4 sm:px-5 py-2 text-xs sm:text-sm font-semibold text-[#f8f4ea] shadow-sm hover:bg-white/20 text-center"
          >
            <RotateCcw className="h-4 w-4 shrink-0" />
            <span>Ulangi dari Ronde 1</span>
          </motion.button>
        )}
      </div>

      <GameFooterNav
        onBack={onBack}
        onNext={onNext}
        isComplete={allDone}
        progressPct={progressPct}
        progressLabel={progressLabel}
      />
    </motion.div>
  );
}

/* =========================================================================
 * GAME 3: TERBANGKAN LENTERA HARAPAN 2027 (Wish Lanterns Release)
 * ========================================================================= */
interface WishLanternsGameProps {
  initialReleasedCount: number;
  onUpdate: (count: number) => void;
  onLaunchGlobal: () => void;
  onBack: () => void;
  onNext: () => void;
}

export function WishLanternsGame({
  initialReleasedCount,
  onUpdate,
  onLaunchGlobal,
  onBack,
  onNext,
}: WishLanternsGameProps) {
  const [releasedIds, setReleasedIds] = useState<string[]>(() =>
    WISH_LANTERNS.slice(0, initialReleasedCount).map((l) => l.id)
  );
  const [activeWish, setActiveWish] = useState<string>(
    initialReleasedCount > 0
      ? WISH_LANTERNS[Math.min(initialReleasedCount - 1, WISH_LANTERNS.length - 1)].wish
      : 'Sentuh setiap lentera di bawah untuk menyalakan dan menerbangkannya ke langit 2027.'
  );

  const handleRelease = (lanternId: string, wish: string) => {
    const next = toggleLanternReleased(releasedIds, lanternId);
    setActiveWish(wish);
    if (next.length !== releasedIds.length) {
      setReleasedIds(next);
      onUpdate(next.length);
      onLaunchGlobal();
    }
  };

  const isComplete = isLanternGameComplete(releasedIds.length);
  const progressPct = (releasedIds.length / GAME_TARGETS.lanternsRequired) * 100;
  const progressLabel = isComplete
    ? 'Semua 4 lentera doa mengudara! Lanjut ke Game 4'
    : `Terbangkan semua lentera (${releasedIds.length}/${GAME_TARGETS.lanternsRequired})`;

  return (
    <motion.div
      {...STAGE_CARD_MOTION}
      className="stage-card-surface mx-auto w-full max-w-xl rounded-3xl border border-[#f5cf73]/30 p-4 sm:p-6 shadow-[0_24px_60px_rgba(0,0,0,0.48)]"
    >
      <p className="text-center text-xs font-semibold text-[#f5cf73]">
        Game Tahun Baru 3 dari 5 · Lentera Harapan 2027
      </p>
      <KineticHeading
        text="Terbangkan 4 Lentera Doa"
        highlightWords={['Lentera', 'Doa']}
        className="font-display mt-1 text-center text-2xl sm:text-3xl font-bold text-[#f8f4ea]"
      />
      <p className="mt-1 text-center text-xs sm:text-sm text-[#d7d3e3]">
        Nyalakan dan terbangkan keempat lentera harapan kita ke langit malam tahun baru.
      </p>

      <div
        data-interactive="true"
        className="relative mt-4 h-[210px] sm:h-[235px] overflow-hidden rounded-2xl border border-[#f5cf73]/30 bg-gradient-to-b from-[#070b1e] via-[#131d46] to-[#2c1c3b] shadow-inner"
      >
        {[12, 27, 45, 58, 72, 88].map((left, idx) => (
          <span
            key={left}
            aria-hidden="true"
            className="absolute h-1 w-1 rounded-full bg-[#fff8dc]/80"
            style={{ left: `${left}%`, top: `${14 + (idx % 3) * 18}%` }}
          />
        ))}

        <div
          aria-hidden="true"
          className="absolute right-6 top-5 h-10 w-10 rounded-full bg-gradient-to-br from-[#fff8dc] to-[#f5cf73] shadow-[0_0_26px_rgba(245,207,115,0.6)]"
        />

        {WISH_LANTERNS.map((lantern) => {
          const isUp = releasedIds.includes(lantern.id);
          return (
            <motion.button
              key={lantern.id}
              type="button"
              onClick={() => handleRelease(lantern.id, lantern.wish)}
              aria-label={`${isUp ? 'Baca doa' : 'Terbangkan'} ${lantern.title}`}
              animate={isUp ? { y: -110, scale: 0.94 } : { y: 0, scale: 1 }}
              transition={{ type: 'spring', stiffness: 46, damping: 14 }}
              whileHover={{ scale: isUp ? 1.0 : 1.07 }}
              whileTap={{ scale: 0.94 }}
              style={{ left: `${lantern.xPct}%` }}
              className="absolute bottom-4 -translate-x-1/2 flex flex-col items-center focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#f5cf73] rounded-xl"
            >
              <div
                className="flex h-16 w-12 sm:h-18 sm:w-14 flex-col items-center justify-center rounded-xl border border-white/75 transition"
                style={{
                  background: `radial-gradient(circle at 50% 65%, #fff9e6 0%, ${lantern.color} 72%)`,
                  boxShadow: isUp
                    ? `0 0 26px ${lantern.glow}`
                    : `0 6px 14px rgba(0,0,0,0.38)`,
                }}
              >
                <Flame
                  className={`h-5 w-5 ${isUp ? 'text-[#d97706]' : 'text-[#7c2d12]/65'}`}
                />
              </div>
              <span className="mt-1.5 whitespace-nowrap rounded-md bg-[#080d22]/85 px-1.5 py-0.5 text-[10px] font-semibold text-[#f8f4ea] border border-white/10">
                {lantern.title}
              </span>
            </motion.button>
          );
        })}
      </div>

      <AnimatePresence mode="wait">
        <motion.div
          key={activeWish}
          initial={{ opacity: 0, y: 6 }}
          animate={{ opacity: 1, y: 0 }}
          exit={{ opacity: 0, y: -4 }}
          transition={{ duration: 0.22, ease: SILK_EASE }}
          className="mt-4 min-h-[70px] rounded-2xl border border-[#f5cf73]/30 bg-[#0e1530]/80 px-4 py-3 text-center flex items-center justify-center"
        >
          <p className="font-display text-base sm:text-lg italic font-medium leading-snug text-[#fff5d6]">
            “{activeWish}”
          </p>
        </motion.div>
      </AnimatePresence>

      <GameFooterNav
        onBack={onBack}
        onNext={onNext}
        isComplete={isComplete}
        progressPct={progressPct}
        progressLabel={progressLabel}
      />
    </motion.div>
  );
}

/* =========================================================================
 * GAME 4: KEJUTAN AMPLOP EMAS 2027 (Fortune Crackers Reveal)
 * ========================================================================= */
interface FortuneCrackersGameProps {
  initialOpened: number;
  initialMood: string;
  onUpdate: (openedCount: number, mood: string) => void;
  onLaunchGlobal: () => void;
  onBack: () => void;
  onNext: () => void;
}

export function FortuneCrackersGame({
  initialOpened,
  initialMood,
  onUpdate,
  onLaunchGlobal,
  onBack,
  onNext,
}: FortuneCrackersGameProps) {
  const [openedIds, setOpenedIds] = useState<number[]>(() =>
    FORTUNE_CRACKERS.slice(0, initialOpened).map((c) => c.id)
  );
  const [mood, setMood] = useState(initialMood);

  const toggleOpen = (id: number) => {
    if (openedIds.includes(id)) return;
    const next = [...openedIds, id];
    setOpenedIds(next);
    onUpdate(next.length, mood);
    onLaunchGlobal();
  };

  const selectMood = (chosen: string) => {
    setMood(chosen);
    onUpdate(openedIds.length, chosen);
  };

  const isComplete = isCrackerGameComplete(openedIds.length, mood);
  const stepsDone = openedIds.length + (mood.trim() ? 1 : 0);
  const progressPct = (stepsDone / (GAME_TARGETS.crackersRequired + 1)) * 100;
  const progressLabel = isComplete
    ? 'Semua amplop & reaksi selesai! Lanjut ke Game 5'
    : openedIds.length < GAME_TARGETS.crackersRequired
    ? `Buka semua amplop (${openedIds.length}/${GAME_TARGETS.crackersRequired}) & pilih reaksi`
    : 'Tinggal pilih 1 reaksi perasaanmu di bawah!';

  return (
    <motion.div
      {...STAGE_CARD_MOTION}
      className="stage-card-surface mx-auto w-full max-w-xl rounded-3xl border border-[#f5cf73]/30 p-4 sm:p-6 shadow-[0_24px_60px_rgba(0,0,0,0.48)]"
    >
      <p className="text-center text-xs font-semibold text-[#f5cf73]">
        Game Tahun Baru 4 dari 5 · Kejutan Amplop Emas
      </p>
      <KineticHeading
        text="Buka 4 Amplop Emas 2027"
        highlightWords={['Amplop', 'Emas', '2027']}
        className="font-display mt-1 text-center text-2xl sm:text-3xl font-bold text-[#f8f4ea]"
      />
      <p className="mt-1 text-center text-xs sm:text-sm text-[#d7d3e3]">
        Buka keempat amplop dan pilih 1 reaksi untuk melanjutkan ke game terakhir.
      </p>

      <div className="mt-4 grid grid-cols-1 sm:grid-cols-2 gap-3">
        {FORTUNE_CRACKERS.map((card) => {
          const isOpen = openedIds.includes(card.id);
          return (
            <motion.button
              key={card.id}
              type="button"
              onClick={() => toggleOpen(card.id)}
              whileHover={{ scale: isOpen ? 1 : 1.02 }}
              whileTap={{ scale: 0.97 }}
              aria-label={isOpen ? `Terbuka: ${card.tag}` : `Buka ${card.tag}`}
              className={`relative flex min-h-[144px] flex-col justify-between rounded-2xl border p-4 text-left transition focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#f5cf73] ${
                isOpen
                  ? 'border-[#f5cf73]/45 bg-gradient-to-br from-[#231d14] via-[#171e3f] to-[#2b1a31] shadow-sm'
                  : 'border-[#f5cf73]/40 bg-gradient-to-br from-[#352611] via-[#271b48] to-[#4a1e3e] text-[#f8f4ea] shadow-md hover:border-[#f5cf73]/75'
              }`}
            >
              {!isOpen ? (
                <>
                  <div className="flex items-center justify-between text-xs font-semibold text-[#f5cf73]">
                    <span>{card.tag}</span>
                    <Gift className="h-4 w-4" />
                  </div>
                  <p className="font-display my-2 text-lg font-bold leading-snug text-[#f8f4ea]">
                    {card.prompt}
                  </p>
                  <span className="text-[11px] font-semibold text-[#f29cb8]">
                    Sentuh untuk membuka kejutan →
                  </span>
                </>
              ) : (
                <>
                  <div className="flex items-center justify-between text-[11px] font-semibold text-[#f5cf73]">
                    <span>{card.tag} · Terbuka</span>
                    <Sparkles className="h-3.5 w-3.5" />
                  </div>
                  <p className="my-1.5 text-xs leading-relaxed text-[#e6e1d6]">{card.message}</p>
                  <div className="text-[11px] font-semibold text-[#f29cb8]">
                    Kupon: {card.voucher}
                  </div>
                </>
              )}
            </motion.button>
          );
        })}
      </div>

      <div className="mt-4 rounded-2xl border border-[#f5cf73]/28 bg-[#0e1530]/80 px-3.5 py-3">
        <p className="mb-2 text-center text-[11px] font-semibold text-[#f5cf73]">
          Pilih reaksi paling mewakili perasaanmu:
        </p>
        <div className="mx-auto grid max-w-md grid-cols-1 sm:grid-cols-2 gap-2">
          {['Aamiin paling kencang 🤲', 'Terharu banget 🥹', 'Gas wujudkan di 2027 ✈️', 'Selamanya bareng 💍'].map(
            (item) => {
              const active = mood === item;
              return (
                <button
                  key={item}
                  type="button"
                  onClick={() => selectMood(item)}
                  className={`rounded-full px-3 py-1.5 text-xs font-semibold transition text-center leading-snug ${
                    active
                      ? 'bg-gradient-to-r from-[#d49b2f] via-[#f2c968] to-[#e88ca8] text-[#111831] shadow-sm'
                      : 'border border-white/18 bg-white/8 text-[#e6e1d6] hover:border-[#f5cf73]/60 hover:bg-white/14'
                  }`}
                >
                  {item}
                </button>
              );
            }
          )}
        </div>
      </div>

      <GameFooterNav
        onBack={onBack}
        onNext={onNext}
        isComplete={isComplete}
        progressPct={progressPct}
        progressLabel={progressLabel}
      />
    </motion.div>
  );
}

/* =========================================================================
 * GAME 5: RANGKAI RESOLUSI EMAS 2027 (Golden Resolution Builder)
 * ========================================================================= */
interface GoldenResolutionGameProps {
  initialTheme: string;
  initialResolution: string;
  onSave: (theme: string, resolution: string) => void;
  onLaunchGlobal: () => void;
  onBack: () => void;
  onNext: () => void;
}

export function GoldenResolutionGame({
  initialTheme,
  initialResolution,
  onSave,
  onLaunchGlobal,
  onBack,
  onNext,
}: GoldenResolutionGameProps) {
  const [selectedTheme, setSelectedTheme] = useState(initialTheme || 'champagne');
  const [words, setWords] = useState<string[]>(() =>
    initialResolution.trim() ? initialResolution.trim().split(/\s+/) : ['Di 2027', 'Aku']
  );
  const [customWord, setCustomWord] = useState('');

  const theme =
    RESOLUTION_THEMES.find((t) => t.id === selectedTheme) ?? RESOLUTION_THEMES[0];
  const sentence = words.join(' ');

  const commit = (nextTheme: string, nextWords: string[]) => {
    setSelectedTheme(nextTheme);
    setWords(nextWords);
    onSave(nextTheme, nextWords.join(' '));
  };

  const handleAddWord = (w: string) => {
    const next = appendResolutionWord(words, w, 12);
    if (next.length !== words.length) {
      commit(selectedTheme, next);
    }
  };

  const handleAddCustom = () => {
    if (!customWord.trim()) return;
    handleAddWord(customWord.trim());
    setCustomWord('');
  };

  const minWords = GAME_TARGETS.resolutionMinWords;
  const isComplete = isResolutionGameComplete(words.length);
  const progressPct = Math.min(100, (words.length / minWords) * 100);
  const progressLabel = isComplete
    ? `Resolusi siap (${words.length} kata)! Buka surat tahun baru`
    : `Rangkai minimal ${minWords} kata (${words.length}/${minWords})`;

  return (
    <motion.div
      {...STAGE_CARD_MOTION}
      className="stage-card-surface mx-auto w-full max-w-xl rounded-3xl border border-[#f5cf73]/30 p-4 sm:p-6 shadow-[0_24px_60px_rgba(0,0,0,0.48)]"
    >
      <p className="text-center text-xs font-semibold text-[#f5cf73]">
        Game Tahun Baru 5 dari 5 · Resolusi Emas 2027
      </p>
      <KineticHeading
        text="Rangkai Janji Emas 2027"
        highlightWords={['Janji', 'Emas', '2027']}
        className="font-display mt-1 text-center text-2xl sm:text-3xl font-bold text-[#f8f4ea]"
      />
      <p className="mt-1 text-center text-xs sm:text-sm text-[#d7d3e3]">
        Pilih warna kartu dan rangkai minimal <strong className="text-[#f5cf73]">{minWords} kata</strong> janji kita untuk tahun baru 2027.
      </p>

      <div className="mt-4 flex flex-wrap justify-center gap-2">
        {RESOLUTION_THEMES.map((t) => {
          const active = t.id === selectedTheme;
          return (
            <button
              key={t.id}
              type="button"
              onClick={() => commit(t.id, words)}
              className={`inline-flex items-center gap-1.5 rounded-full px-3 py-1.5 text-xs font-semibold transition ${
                active
                  ? 'bg-[#f5cf73] text-[#111831] shadow-sm'
                  : 'border border-white/18 bg-white/8 text-[#e6e1d6] hover:border-[#f5cf73]/55'
              }`}
            >
              <span
                aria-hidden="true"
                className="h-2.5 w-2.5 rounded-full"
                style={{ backgroundColor: t.badgeHex }}
              />
              <span>{t.label}</span>
            </button>
          );
        })}
      </div>

      <div
        className={`mt-4 rounded-2xl border ${theme.borderClass} bg-gradient-to-br ${theme.bgClass} p-4 text-center shadow-sm`}
      >
        <p className={`text-[11px] font-semibold tracking-wide ${theme.accentClass}`}>
          Kartu Resolusi Tahun Baru 2027 · Zalzabila &amp; Tomy
        </p>
        <p className="font-display mt-2 min-h-[54px] text-xl sm:text-2xl italic font-bold leading-snug text-[#f8f4ea]">
          “{sentence || 'Ketuk kata di bawah untuk merangkai resolusimu...'}”
        </p>
        <div className="mt-2.5 flex items-center justify-center gap-2 text-[11px] font-medium text-[#c8c4d8]">
          <span>{words.length} / 12 kata</span>
          <span aria-hidden="true">·</span>
          <button
            type="button"
            onClick={() => commit(selectedTheme, words.slice(0, -1))}
            disabled={words.length === 0}
            className="inline-flex items-center gap-1 font-semibold text-[#93c5fd] hover:underline disabled:opacity-40"
          >
            <Undo2 className="h-3.5 w-3.5" />
            Hapus Terakhir
          </button>
          <span aria-hidden="true">·</span>
          <button
            type="button"
            onClick={() => commit(selectedTheme, [])}
            disabled={words.length === 0}
            className="font-semibold text-[#f29cb8] hover:underline disabled:opacity-40"
          >
            Kosongkan
          </button>
        </div>
      </div>

      <div className="mt-4 flex flex-wrap justify-center gap-1.5">
        {RESOLUTION_WORD_BANK.map((word) => (
          <motion.button
            key={word}
            type="button"
            whileTap={{ scale: 0.92 }}
            disabled={words.length >= 12}
            onClick={() => handleAddWord(word)}
            className="rounded-full border border-white/18 bg-white/10 px-3 py-1.5 text-xs font-semibold text-[#f8f4ea] shadow-xs transition hover:border-[#f5cf73] hover:bg-[#f5cf73]/20 disabled:opacity-40"
          >
            {word}
          </motion.button>
        ))}
      </div>

      <div className="mt-3 flex min-w-0 items-stretch gap-2">
        <input
          type="text"
          value={customWord}
          onChange={(e) => setCustomWord(e.target.value)}
          onKeyDown={(e) => {
            if (e.key === 'Enter') {
              e.preventDefault();
              handleAddCustom();
            }
          }}
          placeholder="Atau tambah katamu sendiri..."
          aria-label="Tambah kata resolusi sendiri"
          className="min-h-[42px] min-w-0 flex-1 rounded-full border border-[#f5cf73]/35 bg-[#0e1530]/85 px-3.5 sm:px-4 text-xs sm:text-sm text-[#f8f4ea] placeholder-[#9c9ab4] focus:border-[#f5cf73] focus:outline-none focus:ring-2 focus:ring-[#f5cf73]/30"
        />
        <button
          type="button"
          onClick={handleAddCustom}
          disabled={!customWord.trim() || words.length >= 12}
          aria-label="Tambahkan kata"
          className="inline-flex min-h-[42px] shrink-0 items-center justify-center gap-1 rounded-full border border-[#f5cf73]/45 bg-[#1f2952] px-3.5 sm:px-4 text-xs font-semibold text-[#f5cf73] transition hover:bg-[#2b386e] disabled:opacity-45 whitespace-nowrap"
        >
          <Plus className="h-4 w-4 shrink-0" />
          <span>Tambah</span>
        </button>
      </div>

      <GameFooterNav
        onBack={onBack}
        nextLabel="Buka Surat Tahun Baru 2027"
        isComplete={isComplete}
        progressPct={progressPct}
        progressLabel={progressLabel}
        onNext={() => {
          onSave(selectedTheme, sentence);
          onLaunchGlobal();
          onNext();
        }}
      />
    </motion.div>
  );
}
