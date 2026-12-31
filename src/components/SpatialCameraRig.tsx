import { useEffect, useRef } from 'react';
import { motion, useMotionValue, useSpring, useTransform } from 'motion/react';
import { ASSETS } from '../data/newYearContent';
import { getStageCameraPose } from '../utils/newYear';

interface SpatialCameraRigProps {
  stageIndex: number;
  totalStages: number;
  intensityBoost?: number;
  burstSignal?: number;
  celebrationMode?: boolean;
  readingMode?: boolean;
  children: React.ReactNode;
}

interface FloatingDecor {
  x: number;
  y: number;
  size: number;
  vy: number;
  vx: number;
  swayAmp: number;
  swayFreq: number;
  phase: number;
  rot: number;
  vRot: number;
  alpha: number;
  kind: 'star' | 'spark';
  tint: 'gold' | 'rose' | 'white';
}

interface FireworkRocket {
  active: boolean;
  x: number;
  y: number;
  vx: number;
  vy: number;
  targetY: number;
  color: string;
  coreColor: string;
  style: 'chrysanthemum' | 'heart' | 'willow' | 'ring';
  trail: Array<{ x: number; y: number }>;
}

interface FireworkSpark {
  active: boolean;
  x: number;
  y: number;
  px: number;
  py: number;
  vx: number;
  vy: number;
  life: number;
  maxLife: number;
  size: number;
  color: string;
  coreColor: string;
  gravity: number;
  drag: number;
  twinkle: boolean;
}

interface ShockRing {
  active: boolean;
  x: number;
  y: number;
  r: number;
  maxR: number;
  life: number;
  maxLife: number;
  color: string;
}

const FIREWORK_PALETTES = [
  { color: '#ffd875', coreColor: '#fffdf2' }, // Champagne Gold
  { color: '#ff9ec2', coreColor: '#fff0f6' }, // Rose Gold
  { color: '#f5b041', coreColor: '#fff8dc' }, // Festive Amber
  { color: '#7dd3fc', coreColor: '#f0f9ff' }, // Starlight Ice Blue
  { color: '#fb7185', coreColor: '#ffe4e6' }, // Ruby Spark
  { color: '#c4b5fd', coreColor: '#f5f3ff' }, // Midnight Lavender
];

const MAX_ROCKETS = 4;
const MAX_SPARKS = 160;
const MAX_RINGS = 6;

function drawTinyStar(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  r: number,
  rot: number,
  color: string,
  alpha: number
) {
  ctx.save();
  ctx.globalAlpha = alpha;
  ctx.translate(x, y);
  ctx.rotate(rot);
  ctx.fillStyle = 'rgba(255, 255, 255, 0.55)';
  ctx.beginPath();
  ctx.arc(0, 0, r * 1.1, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = color;
  ctx.beginPath();
  for (let i = 0; i < 8; i++) {
    const angle = (i * Math.PI) / 4;
    const rad = i % 2 === 0 ? r : r * 0.34;
    const px = Math.cos(angle) * rad;
    const py = Math.sin(angle) * rad;
    if (i === 0) ctx.moveTo(px, py);
    else ctx.lineTo(px, py);
  }
  ctx.closePath();
  ctx.fill();
  ctx.restore();
}

export function SpatialCameraRig({
  stageIndex,
  totalStages,
  intensityBoost = 0,
  burstSignal = 0,
  celebrationMode = false,
  readingMode = false,
  children,
}: SpatialCameraRigProps) {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const launchFnRef = useRef<((targetX?: number, targetY?: number) => void) | null>(null);
  const celebrationRef = useRef(celebrationMode);
  const readingRef = useRef(readingMode);
  const boostRef = useRef(intensityBoost);

  celebrationRef.current = celebrationMode;
  readingRef.current = readingMode;
  boostRef.current = intensityBoost;

  const pose = getStageCameraPose(stageIndex, totalStages);

  const pointerX = useMotionValue(0);
  const pointerY = useMotionValue(0);
  const smoothX = useSpring(pointerX, { stiffness: 45, damping: 30, mass: 1.2 });
  const smoothY = useSpring(pointerY, { stiffness: 45, damping: 30, mass: 1.2 });

  const bgParallaxX = useTransform(smoothX, [-1, 1], [6, -6]);
  const bgParallaxY = useTransform(smoothY, [-1, 1], [4, -4]);
  const midParallaxX = useTransform(smoothX, [-1, 1], [3, -3]);
  const midParallaxY = useTransform(smoothY, [-1, 1], [2, -2]);

  useEffect(() => {
    const handleMove = (e: PointerEvent) => {
      if (e.pointerType !== 'mouse') return;
      const nx = (e.clientX / Math.max(1, window.innerWidth)) * 2 - 1;
      const ny = (e.clientY / Math.max(1, window.innerHeight)) * 2 - 1;
      pointerX.set(nx);
      pointerY.set(ny);
    };
    window.addEventListener('pointermove', handleMove, { passive: true });
    return () => window.removeEventListener('pointermove', handleMove);
  }, [pointerX, pointerY]);

  // Trigger a gentle celebratory accent when burstSignal increments
  useEffect(() => {
    if (burstSignal <= 0) return;
    const launcher = launchFnRef.current;
    if (!launcher) return;
    const count = celebrationRef.current && !readingRef.current ? 2 : 1;
    for (let i = 0; i < count; i++) {
      window.setTimeout(() => {
        const w = window.innerWidth;
        const h = window.innerHeight;
        const pickLeft = i % 2 === 0;
        const x = readingRef.current
          ? w * (pickLeft ? 0.1 + Math.random() * 0.12 : 0.78 + Math.random() * 0.12)
          : w * (0.14 + Math.random() * 0.72);
        const y = h * (0.1 + Math.random() * 0.18);
        launcher(x, y);
      }, i * 550);
    }
  }, [burstSignal]);

  useEffect(() => {
    const prefersReduced =
      typeof window !== 'undefined' &&
      window.matchMedia &&
      window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (prefersReduced) return;

    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    let rafId = 0;
    let width = window.innerWidth;
    let height = window.innerHeight;
    const dpr = Math.min(window.devicePixelRatio || 1, 1.5);

    const resize = () => {
      width = window.innerWidth;
      height = window.innerHeight;
      canvas.width = Math.floor(width * dpr);
      canvas.height = Math.floor(height * dpr);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    };
    resize();
    window.addEventListener('resize', resize);

    // Subtle, calm floating golden/rose champagne dust across the edges
    const decorCount = 10;
    const decors: FloatingDecor[] = Array.from({ length: decorCount }, (_, i) => ({
      x: ((i + 0.5) / decorCount) * width + (Math.random() - 0.5) * 24,
      y: Math.random() * height,
      size: i % 3 === 0 ? 3.8 + (i % 2) * 0.8 : 2.6 + (i % 2) * 0.6,
      vy: -(0.08 + (i % 3) * 0.025),
      vx: (i % 2 === 0 ? 1 : -1) * (0.02 + (i % 3) * 0.012),
      swayAmp: 0.1 + (i % 3) * 0.04,
      swayFreq: 0.0005 + (i % 4) * 0.00015,
      phase: i * 1.15,
      rot: Math.random() * Math.PI * 2,
      vRot: (i % 2 === 0 ? 1 : -1) * 0.002,
      alpha: 0.34 + (i % 3) * 0.06,
      kind: i % 3 === 0 ? 'star' : 'spark',
      tint: i % 3 === 0 ? 'gold' : i % 2 === 0 ? 'rose' : 'white',
    }));

    // Pre-allocated zero-GC pools for rockets, sparks, and shock rings
    const rockets: FireworkRocket[] = Array.from({ length: MAX_ROCKETS }, () => ({
      active: false,
      x: 0,
      y: 0,
      vx: 0,
      vy: 0,
      targetY: 0,
      color: '#e45196',
      coreColor: '#ffe8f3',
      style: 'chrysanthemum',
      trail: [],
    }));

    const sparks: FireworkSpark[] = Array.from({ length: MAX_SPARKS }, () => ({
      active: false,
      x: 0,
      y: 0,
      px: 0,
      py: 0,
      vx: 0,
      vy: 0,
      life: 0,
      maxLife: 1,
      size: 2,
      color: '#d9921e',
      coreColor: '#fff8d4',
      gravity: 0.08,
      drag: 0.96,
      twinkle: false,
    }));

    const rings: ShockRing[] = Array.from({ length: MAX_RINGS }, () => ({
      active: false,
      x: 0,
      y: 0,
      r: 4,
      maxR: 72,
      life: 0,
      maxLife: 0.5,
      color: '#d9921e',
    }));

    let sparkCursor = 0;
    let ringCursor = 0;

    const spawnSpark = (
      x: number,
      y: number,
      vx: number,
      vy: number,
      color: string,
      coreColor: string,
      maxLife: number,
      size: number,
      gravity: number,
      drag: number,
      twinkle: boolean
    ) => {
      const s = sparks[sparkCursor];
      sparkCursor = (sparkCursor + 1) % MAX_SPARKS;
      s.active = true;
      s.x = x;
      s.y = y;
      s.px = x;
      s.py = y;
      s.vx = vx;
      s.vy = vy;
      s.life = 0;
      s.maxLife = maxLife;
      s.size = size;
      s.color = color;
      s.coreColor = coreColor;
      s.gravity = gravity;
      s.drag = drag;
      s.twinkle = twinkle;
    };

    const detonate = (rocket: FireworkRocket) => {
      const r = rings[ringCursor];
      ringCursor = (ringCursor + 1) % MAX_RINGS;
      r.active = true;
      r.x = rocket.x;
      r.y = rocket.y;
      r.r = 4;
      r.maxR = rocket.style === 'heart' ? 88 : 74;
      r.life = 0;
      r.maxLife = 0.52;
      r.color = rocket.color;

      const secondary = FIREWORK_PALETTES[Math.floor(Math.random() * FIREWORK_PALETTES.length)];

      if (rocket.style === 'heart') {
        const count = 28;
        for (let i = 0; i < count; i++) {
          const t = (i / count) * Math.PI * 2;
          const hx = 16 * Math.pow(Math.sin(t), 3);
          const hy = -(
            13 * Math.cos(t) -
            5 * Math.cos(2 * t) -
            2 * Math.cos(3 * t) -
            Math.cos(4 * t)
          );
          const speed = 0.2 + (Math.random() - 0.5) * 0.03;
          spawnSpark(
            rocket.x,
            rocket.y,
            hx * speed,
            hy * speed,
            rocket.color,
            rocket.coreColor,
            1.35 + Math.random() * 0.35,
            2.4 + Math.random() * 0.8,
            0.045,
            0.968,
            false
          );
        }
      } else if (rocket.style === 'ring') {
        const count = 24;
        for (let i = 0; i < count; i++) {
          const angle = (i / count) * Math.PI * 2;
          const speed = 2.6 + (i % 2) * 0.3;
          spawnSpark(
            rocket.x,
            rocket.y,
            Math.cos(angle) * speed,
            Math.sin(angle) * speed,
            i % 2 === 0 ? rocket.color : secondary.color,
            rocket.coreColor,
            1.15 + Math.random() * 0.3,
            2.3,
            0.05,
            0.966,
            false
          );
        }
      } else if (rocket.style === 'willow') {
        const count = 28;
        for (let i = 0; i < count; i++) {
          const angle = Math.random() * Math.PI * 2;
          const speed = 1.4 + Math.random() * 2.4;
          spawnSpark(
            rocket.x,
            rocket.y,
            Math.cos(angle) * speed,
            Math.sin(angle) * speed - 0.5,
            '#e5b452',
            '#fff8d4',
            1.5 + Math.random() * 0.45,
            2.1 + Math.random() * 0.8,
            0.08,
            0.963,
            false
          );
        }
      } else {
        const count = 26;
        for (let i = 0; i < count; i++) {
          const angle = (i / count) * Math.PI * 2 + (Math.random() - 0.5) * 0.14;
          const layer = i % 3 === 0 ? 1.0 : i % 3 === 1 ? 0.68 : 0.48;
          const speed = (2.1 + Math.random() * 1.2) * layer;
          spawnSpark(
            rocket.x,
            rocket.y,
            Math.cos(angle) * speed,
            Math.sin(angle) * speed,
            layer < 0.7 ? secondary.color : rocket.color,
            rocket.coreColor,
            1.2 + Math.random() * 0.4,
            2.3 + layer * 0.9,
            0.058,
            0.966,
            false
          );
        }
      }
    };

    let sideToggle = 0;
    const launchRocket = (targetX?: number, targetY?: number) => {
      const slot = rockets.find((r) => !r.active);
      if (!slot) return;

      // Frame bursts around the outer margins or upper sky during reading so text stays restful
      let goalX: number;
      let goalY: number;
      if (targetX !== undefined && targetY !== undefined) {
        goalX = targetX;
        goalY = Math.min(height * 0.56, Math.max(height * 0.08, targetY));
      } else if (readingRef.current) {
        sideToggle = 1 - sideToggle;
        const isWide = width >= 640;
        if (isWide) {
          goalX = sideToggle === 0
            ? width * (0.07 + Math.random() * 0.15)
            : width * (0.78 + Math.random() * 0.15);
          goalY = height * (0.12 + Math.random() * 0.3);
        } else {
          goalX = width * (sideToggle === 0 ? 0.12 + Math.random() * 0.2 : 0.68 + Math.random() * 0.2);
          goalY = height * (0.08 + Math.random() * 0.14);
        }
      } else {
        sideToggle = 1 - sideToggle;
        goalX = sideToggle === 0
          ? width * (0.1 + Math.random() * 0.24)
          : width * (0.66 + Math.random() * 0.24);
        goalY = height * (0.12 + Math.random() * 0.26);
      }

      const startX = goalX + (Math.random() - 0.5) * 44;

      const palette = FIREWORK_PALETTES[Math.floor(Math.random() * FIREWORK_PALETTES.length)];
      const styles: FireworkRocket['style'][] = ['chrysanthemum', 'heart', 'willow', 'ring'];
      const chosenStyle = styles[Math.floor(Math.random() * styles.length)];

      const flightTime = 0.88 + Math.random() * 0.26;
      const startY = height + 18;
      const distY = startY - goalY;
      const gravityPerFrame = 0.068;
      const frames = flightTime * 60;

      slot.active = true;
      slot.x = Math.max(24, Math.min(width - 24, startX));
      slot.y = startY;
      slot.vx = (goalX - slot.x) / frames;
      slot.vy = -(distY / frames + 0.5 * gravityPerFrame * frames);
      slot.targetY = goalY;
      slot.color = palette.color;
      slot.coreColor = palette.coreColor;
      slot.style = chosenStyle;
      slot.trail = [];
    };

    launchFnRef.current = launchRocket;

    // Gentle opening pair framing left and right corners
    launchRocket(width * 0.18, height * 0.22);
    window.setTimeout(() => launchRocket(width * 0.82, height * 0.18), 900);

    let lastTime = performance.now();
    let autoLaunchTimer = 2.6;

    const handleCanvasClick = (e: MouseEvent) => {
      const target = e.target as HTMLElement | null;
      if (!target) return;
      if (target.closest('button, a, input, textarea, [role="dialog"], [data-interactive="true"]')) {
        return;
      }
      launchRocket(e.clientX, e.clientY);
    };
    window.addEventListener('pointerdown', handleCanvasClick, { passive: true });

    const render = (now: number) => {
      if (document.hidden) {
        lastTime = now;
        rafId = requestAnimationFrame(render);
        return;
      }

      const rawDt = (now - lastTime) / 1000;
      const dt = Math.min(0.05, Math.max(0.001, rawDt));
      const frameScale = dt * 60;
      lastTime = now;

      autoLaunchTimer -= dt;
      const launchInterval = readingRef.current
        ? 4.4 + Math.random() * 2.0
        : celebrationRef.current
        ? 2.8 + Math.random() * 1.4
        : 3.4 + Math.random() * 1.6;

      if (autoLaunchTimer <= 0) {
        launchRocket();
        autoLaunchTimer = launchInterval;
      }

      ctx.clearRect(0, 0, width, height);

      // 1. Floating ambient New Year sparkles & stars
      for (const p of decors) {
        p.x += (p.vx + Math.sin(now * p.swayFreq + p.phase) * p.swayAmp) * frameScale;
        p.y += (p.vy - boostRef.current * 0.4) * frameScale;
        p.rot += p.vRot * frameScale;

        if (p.y < -16) {
          p.y = height + 16;
          p.x = Math.random() * width;
        }
        if (p.x < -16) p.x = width + 16;
        if (p.x > width + 16) p.x = -16;

        const twinkle = p.alpha * (0.72 + 0.28 * Math.sin(now * 0.0032 + p.phase));
        const starColor =
          p.tint === 'gold' ? '#ffd875' : p.tint === 'rose' ? '#ff9ec2' : '#fffdf2';
        drawTinyStar(ctx, p.x, p.y, p.size, p.rot, starColor, twinkle);
      }

      // 2. Expanding shockwave rings (visible even over pastel sky)
      for (const ring of rings) {
        if (!ring.active) continue;
        ring.life += dt;
        const t = ring.life / ring.maxLife;
        if (t >= 1) {
          ring.active = false;
          continue;
        }
        const ease = 1 - Math.pow(1 - t, 3);
        const rad = ring.r + (ring.maxR - ring.r) * ease;
        ctx.save();
        ctx.globalAlpha = (1 - t) * 0.52;
        ctx.strokeStyle = ring.color;
        ctx.lineWidth = 2.2 * (1 - t * 0.6);
        ctx.beginPath();
        ctx.arc(ring.x, ring.y, rad, 0, Math.PI * 2);
        ctx.stroke();
        ctx.restore();
      }

      // 3. Flying firework rockets with glowing tails
      for (const r of rockets) {
        if (!r.active) continue;
        r.trail.push({ x: r.x, y: r.y });
        if (r.trail.length > 10) r.trail.shift();

        r.x += r.vx * frameScale;
        r.y += r.vy * frameScale;
        r.vy += 0.068 * frameScale;

        // Draw luminous ascending tail
        if (r.trail.length > 1) {
          for (let i = 1; i < r.trail.length; i++) {
            const p0 = r.trail[i - 1];
            const p1 = r.trail[i];
            const ratio = i / r.trail.length;
            ctx.save();
            ctx.globalAlpha = ratio * 0.52;
            ctx.strokeStyle = ratio > 0.65 ? r.coreColor : r.color;
            ctx.lineWidth = 1.1 + ratio * 1.9;
            ctx.lineCap = 'round';
            ctx.beginPath();
            ctx.moveTo(p0.x, p0.y);
            ctx.lineTo(p1.x, p1.y);
            ctx.stroke();
            ctx.restore();
          }
        }

        // Rocket head glow
        ctx.save();
        ctx.fillStyle = r.color;
        ctx.beginPath();
        ctx.arc(r.x, r.y, 3.6, 0, Math.PI * 2);
        ctx.fill();
        ctx.fillStyle = r.coreColor;
        ctx.beginPath();
        ctx.arc(r.x, r.y, 1.9, 0, Math.PI * 2);
        ctx.fill();
        ctx.restore();

        // Detonate when reaching target altitude or apex
        if (r.y <= r.targetY || r.vy >= -0.35) {
          r.active = false;
          detonate(r);
        }
      }

      // 4. Burst sparks with crisp trails (silky smooth fade, no harsh flicker)
      ctx.lineCap = 'round';
      for (const s of sparks) {
        if (!s.active) continue;
        s.life += dt;
        const t = s.life / s.maxLife;
        if (t >= 1) {
          s.active = false;
          continue;
        }
        s.px = s.x;
        s.py = s.y;
        const dragPow = Math.pow(s.drag, frameScale);
        s.vx *= dragPow;
        s.vy *= dragPow;
        s.vy += s.gravity * frameScale;
        s.x += s.vx * frameScale;
        s.y += s.vy * frameScale;

        const alpha = (1 - Math.pow(t, 1.45)) * 0.9;

        ctx.globalAlpha = Math.max(0, Math.min(1, alpha));
        ctx.strokeStyle = s.color;
        ctx.lineWidth = s.size * (1.15 - t * 0.45);
        ctx.beginPath();
        ctx.moveTo(s.px, s.py);
        ctx.lineTo(s.x, s.y);
        ctx.stroke();

        // Crisp luminous core dot so bursts sparkle clearly on light sky backgrounds
        ctx.fillStyle = s.coreColor;
        ctx.beginPath();
        ctx.arc(s.x, s.y, Math.max(0.9, s.size * 0.55 * (1 - t * 0.48)), 0, Math.PI * 2);
        ctx.fill();
      }
      ctx.globalAlpha = 1;

      rafId = requestAnimationFrame(render);
    };

    rafId = requestAnimationFrame(render);

    return () => {
      cancelAnimationFrame(rafId);
      window.removeEventListener('resize', resize);
      window.removeEventListener('pointerdown', handleCanvasClick);
      launchFnRef.current = null;
    };
  }, []);

  return (
    <div className="relative h-dvh w-full overflow-hidden bg-gradient-to-br from-[#080d22] via-[#12193b] to-[#231533] select-none">
      {/* Layer 1: Exact Preserved User Background Image wrapped in New Year Midnight twilight veil */}
      <motion.div
        aria-hidden="true"
        className="pointer-events-none fixed inset-[-4%] z-0 transform-gpu"
        animate={{
          x: pose.x * 0.4,
          y: pose.y * 0.4,
          scale: pose.scale + intensityBoost * 0.035,
        }}
        transition={{
          type: 'spring',
          stiffness: 42,
          damping: 24,
          mass: 1.1,
        }}
        style={{
          translateX: bgParallaxX,
          translateY: bgParallaxY,
        }}
      >
        <img
          src={ASSETS.bgImageUrl}
          alt=""
          referrerPolicy="no-referrer"
          className="h-full w-full object-cover object-center opacity-90"
        />
        <div
          className="absolute inset-0"
          style={{
            background:
              'radial-gradient(circle at 50% 35%, rgba(245, 207, 115, 0.08) 0%, rgba(10, 15, 38, 0.42) 52%, rgba(8, 12, 30, 0.58) 100%)',
          }}
        />
      </motion.div>

      {/* Layer 2: Ambient Champagne-Gold Celestial Arcs */}
      <motion.svg
        aria-hidden="true"
        viewBox="0 0 1200 800"
        preserveAspectRatio="xMidYMid slice"
        className="pointer-events-none fixed inset-0 z-0 h-full w-full opacity-35 transform-gpu"
        animate={{
          x: pose.x * 0.3,
          y: pose.y * 0.3,
        }}
        transition={{ type: 'spring', stiffness: 45, damping: 24 }}
        style={{
          translateX: midParallaxX,
          translateY: midParallaxY,
        }}
      >
        <circle cx="220" cy="180" r="170" fill="none" stroke="rgba(245,207,115,0.34)" strokeWidth="1" />
        <circle cx="980" cy="610" r="220" fill="none" stroke="rgba(242,156,184,0.28)" strokeWidth="1" />
        <path
          d="M 140 560 Q 460 320 620 420 T 1060 240"
          fill="none"
          stroke="rgba(245,207,115,0.3)"
          strokeWidth="1.2"
          strokeDasharray="6 8"
        />
      </motion.svg>

      {/* Layer 3: Interactive Stage */}
      <div className="relative z-10 flex h-full w-full flex-col">{children}</div>

      {/* Layer 4: Foreground Flying Fireworks Canvas (non-blocking, calm opacity while reading) */}
      <canvas
        ref={canvasRef}
        data-testid="fireworks-canvas"
        aria-hidden="true"
        className={`pointer-events-none fixed inset-0 z-30 h-full w-full transition-opacity duration-700 ${
          readingMode ? 'opacity-50' : celebrationMode ? 'opacity-72' : 'opacity-58'
        }`}
      />
    </div>
  );
}
