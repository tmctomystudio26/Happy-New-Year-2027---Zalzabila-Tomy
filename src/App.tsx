import { useCallback, useEffect, useRef, useState } from 'react';
import { AnimatePresence, MotionConfig, motion } from 'motion/react';
import { Sparkles } from 'lucide-react';
import { ASSETS, SLIDER_QUESTIONS, TEXT_QUESTIONS } from './data/newYearContent';
import { NewYearFormState, TARGET_YEAR } from './utils/newYear';
import { SpatialCameraRig } from './components/SpatialCameraRig';
import { KineticHeading, KineticParagraph, MorphingStickerOrb } from './components/KineticTypography';
import { NovelStage } from './components/NovelStage';
import { IntroCountdownStage } from './components/IntroCountdownStage';
import { SliderQuestionView, TextQuestionView } from './components/QuestionStages';
import {
  FireworkTapperGame,
  FortuneCrackersGame,
  GoldenResolutionGame,
  MidnightChimeGame,
  WishLanternsGame,
} from './components/NewYearGames';
import { FinalLetterStage } from './components/FinalLetterStage';
import {
  BUTTON_SPRING,
  STAGE_CARD_MOTION,
  STAGE_ENTER_MS,
  STAGE_EXIT_MS,
  STAGE_GAP_MS,
} from './components/stageMotion';

type StageKey =
  | 'opening'
  | 'novel'
  | 'intro'
  | 'slider-0'
  | 'slider-1'
  | 'slider-2'
  | 'slider-3'
  | 'text-0'
  | 'text-1'
  | 'text-2'
  | 'game-1'
  | 'game-2'
  | 'game-3'
  | 'game-4'
  | 'game-5'
  | 'final';

const STAGE_ORDER: StageKey[] = [
  'opening',
  'novel',
  'intro',
  'slider-0',
  'slider-1',
  'slider-2',
  'slider-3',
  'text-0',
  'text-1',
  'text-2',
  'game-1',
  'game-2',
  'game-3',
  'game-4',
  'game-5',
  'final',
];

interface FullscreenDoc extends Document {
  webkitFullscreenElement?: Element | null;
  mozFullScreenElement?: Element | null;
  msFullscreenElement?: Element | null;
}

interface FullscreenEl extends HTMLElement {
  webkitRequestFullscreen?: (options?: FullscreenOptions) => Promise<void> | void;
  mozRequestFullScreen?: () => Promise<void> | void;
  msRequestFullscreen?: () => Promise<void> | void;
}

function isDocumentFullscreen(): boolean {
  if (typeof document === 'undefined') return false;
  const doc = document as FullscreenDoc;
  return Boolean(
    doc.fullscreenElement ||
      doc.webkitFullscreenElement ||
      doc.mozFullScreenElement ||
      doc.msFullscreenElement
  );
}

function requestAppFullscreen(): void {
  if (typeof document === 'undefined' || isDocumentFullscreen()) return;
  const el = document.documentElement as FullscreenEl;
  try {
    if (typeof el.requestFullscreen === 'function') {
      const result = el.requestFullscreen({ navigationUI: 'hide' });
      if (result && typeof result.catch === 'function') {
        result.catch(() => {});
      }
    } else if (typeof el.webkitRequestFullscreen === 'function') {
      const result = el.webkitRequestFullscreen({ navigationUI: 'hide' });
      if (result && typeof result.catch === 'function') {
        result.catch(() => {});
      }
    } else if (typeof el.mozRequestFullScreen === 'function') {
      const result = el.mozRequestFullScreen();
      if (result && typeof result.catch === 'function') {
        result.catch(() => {});
      }
    } else if (typeof el.msRequestFullscreen === 'function') {
      const result = el.msRequestFullscreen();
      if (result && typeof result.catch === 'function') {
        result.catch(() => {});
      }
    }
  } catch {
    // Gracefully ignore when blocked by browser/iframe fullscreen policy
  }
}

export default function App() {
  const autostart =
    typeof window !== 'undefined' &&
    new URLSearchParams(window.location.search).get('autostart') === '1';

  const initialStage: StageKey = autostart ? 'intro' : 'opening';
  const [stage, setStage] = useState<StageKey>(initialStage);
  const [displayedStage, setDisplayedStage] = useState<StageKey | null>(initialStage);
  const [audioStarted, setAudioStarted] = useState(false);
  const [burstSignal, setBurstSignal] = useState(0);
  const audioRef = useRef<HTMLAudioElement | null>(null);
  const audioStartedRef = useRef(false);
  const isTransitioningRef = useRef(false);
  const transitionTimersRef = useRef<number[]>([]);
  const mainScrollRef = useRef<HTMLElement | null>(null);

  useEffect(() => {
    return () => {
      transitionTimersRef.current.forEach((id) => window.clearTimeout(id));
      transitionTimersRef.current = [];
    };
  }, []);

  const [formState, setFormState] = useState<NewYearFormState>({
    sliders: {
      gratitude2026: 90,
      distanceFaith2027: 100,
      countdownLonging: 100,
      readyFuture2027: 100,
    },
    memory2026: '',
    datePlan2027: '',
    resolution2027: '',
    games: {
      fireworkScore: 0,
      fireworkBestCombo: 0,
      fireworkPlayed: false,
      clockCompletedRounds: 0,
      lanternsReleased: 0,
      crackersOpened: 0,
      crackerMood: '',
      resolutionTheme: 'champagne',
      customResolution: '',
    },
  });

  // Load new music source with guaranteed continuous looping (native loop + ended/visibility fallbacks)
  useEffect(() => {
    const audio = new Audio(ASSETS.musicUrl);
    audio.loop = true;
    audio.preload = 'auto';
    audio.setAttribute('playsinline', 'true');
    audioRef.current = audio;

    const handleEnded = () => {
      audio.currentTime = 0;
      if (audioStartedRef.current) {
        audio.play().catch(() => {});
      }
    };

    const handleVisibilityChange = () => {
      if (!document.hidden && audioStartedRef.current && audio.paused) {
        audio.play().catch(() => {});
      }
    };

    audio.addEventListener('ended', handleEnded);
    document.addEventListener('visibilitychange', handleVisibilityChange);

    return () => {
      audio.removeEventListener('ended', handleEnded);
      document.removeEventListener('visibilitychange', handleVisibilityChange);
      audio.pause();
      audioRef.current = null;
    };
  }, []);

  // Enter fullscreen automatically on user gesture so mobile browsers hide the address bar
  useEffect(() => {
    const handleGesture = () => {
      requestAppFullscreen();
    };
    window.addEventListener('pointerdown', handleGesture, { passive: true, capture: true });
    window.addEventListener('click', handleGesture, { passive: true, capture: true });
    return () => {
      window.removeEventListener('pointerdown', handleGesture, true);
      window.removeEventListener('click', handleGesture, true);
    };
  }, []);

  const startMusic = useCallback(() => {
    const audio = audioRef.current;
    if (!audio) return;
    if (!audioStarted || audio.paused) {
      audioStartedRef.current = true;
      setAudioStarted(true);
      audio.loop = true;
      audio.play().catch(() => {});
    }
  }, [audioStarted]);

  const triggerFireworkVolley = useCallback(() => {
    setBurstSignal((n) => n + 1);
  }, []);

  const stageIndex = STAGE_ORDER.indexOf(stage);
  const isCelebrationStage = stage === 'opening' || stage === 'intro' || stage === 'final';
  const isReadingStage =
    stage === 'novel' ||
    stage === 'final' ||
    stage.startsWith('slider-') ||
    stage.startsWith('text-');

  const goTo = useCallback(
    (next: StageKey) => {
      requestAppFullscreen();
      startMusic();
      if (isTransitioningRef.current || next === stage) return;
      isTransitioningRef.current = true;

      // Step 1: Smoothly fade out the current card so zero cards overlap or flicker
      setDisplayedStage(null);

      // Step 2: Brief open-background pause, then silently reset scroll and fade in next card
      const enterTimer = window.setTimeout(() => {
        setStage(next);
        if (mainScrollRef.current) {
          mainScrollRef.current.scrollTo({ top: 0, behavior: 'auto' });
        }
        setDisplayedStage(next);
        if (next === 'intro' || next === 'game-1' || next === 'final') {
          setBurstSignal((n) => n + 1);
        }

        const unlockTimer = window.setTimeout(() => {
          isTransitioningRef.current = false;
        }, Math.round(STAGE_ENTER_MS * 0.7));
        transitionTimersRef.current.push(unlockTimer);
      }, STAGE_EXIT_MS + STAGE_GAP_MS);
      transitionTimersRef.current.push(enterTimer);
    },
    [stage, startMusic]
  );

  const renderStage = () => {
    if (!displayedStage) return null;
    switch (displayedStage) {
      case 'opening':
        return (
          <motion.div
            key="opening"
            {...STAGE_CARD_MOTION}
            className="stage-card-surface mx-auto w-full max-w-md rounded-3xl border border-[#f5cf73]/35 p-6 sm:p-9 text-center shadow-[0_24px_60px_rgba(0,0,0,0.42)]"
          >
            <MorphingStickerOrb fallbackEmoji="🎆" alt="Buka Perayaan Tahun Baru 2027" size="lg" />
            <p className="mt-5 text-xs font-semibold tracking-wide text-[#f5cf73]">
              31 Desember 2026 — 1 Januari {TARGET_YEAR}
            </p>
            <KineticHeading
              text="Happy New Year 2027, Zalzabila Sayangku"
              highlightWords={['2027,', 'Zalzabila', 'Sayangku']}
              className="font-display mt-2 text-3xl sm:text-4xl font-bold text-[#f8f4ea]"
            />
            <KineticParagraph
              text="Di bawah gemerlap kembang api malam pergantian tahun, ada kisah cinta kita, 5 permainan bertema 2027, dan surat panjang khusus untukmu."
              className="mt-3 text-sm leading-relaxed text-[#e6e1d6]"
            />
            <div className="mt-7 flex flex-col items-center gap-3">
              <motion.button
                type="button"
                data-start="true"
                onClick={() => goTo('novel')}
                {...BUTTON_SPRING}
                aria-label="Sentuh untuk Membuka Perayaan Tahun Baru 2027"
                className="flex h-20 w-20 items-center justify-center rounded-full border-2 border-[#fff2c2]/80 bg-gradient-to-br from-[#d49b2f] via-[#f5cf73] to-[#e88ca8] text-[#111831] shadow-[0_0_36px_rgba(245,207,115,0.45)] focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-[#f5cf73]/50"
              >
                <Sparkles className="h-9 w-9" />
              </motion.button>
              <span className="text-xs font-semibold text-[#f5cf73]">
                Sentuh bintang emas untuk mulai ya sayang!
              </span>
            </div>
          </motion.div>
        );

      case 'novel':
        return <NovelStage key="novel" onComplete={() => goTo('intro')} />;

      case 'intro':
        return <IntroCountdownStage key="intro" onNext={() => goTo('slider-0')} />;

      case 'slider-0':
      case 'slider-1':
      case 'slider-2':
      case 'slider-3': {
        const sIdx = Number(displayedStage.split('-')[1]);
        const q = SLIDER_QUESTIONS[sIdx];
        const prevStage: StageKey = sIdx === 0 ? 'intro' : (`slider-${sIdx - 1}` as StageKey);
        const nextStage: StageKey =
          sIdx === SLIDER_QUESTIONS.length - 1 ? 'text-0' : (`slider-${sIdx + 1}` as StageKey);
        return (
          <SliderQuestionView
            key={displayedStage}
            question={q}
            value={formState.sliders[q.key] ?? q.defaultValue}
            stepNumber={sIdx + 1}
            totalQuestions={SLIDER_QUESTIONS.length + TEXT_QUESTIONS.length}
            onChange={(val) =>
              setFormState((prev) => ({
                ...prev,
                sliders: { ...prev.sliders, [q.key]: val },
              }))
            }
            onBack={() => goTo(prevStage)}
            onNext={() => goTo(nextStage)}
          />
        );
      }

      case 'text-0':
      case 'text-1':
      case 'text-2': {
        const tIdx = Number(displayedStage.split('-')[1]);
        const tq = TEXT_QUESTIONS[tIdx];
        const prevStage: StageKey =
          tIdx === 0 ? 'slider-3' : (`text-${tIdx - 1}` as StageKey);
        const nextStage: StageKey =
          tIdx === TEXT_QUESTIONS.length - 1 ? 'game-1' : (`text-${tIdx + 1}` as StageKey);
        return (
          <TextQuestionView
            key={displayedStage}
            question={tq}
            value={formState[tq.field]}
            stepNumber={SLIDER_QUESTIONS.length + tIdx + 1}
            totalQuestions={SLIDER_QUESTIONS.length + TEXT_QUESTIONS.length}
            isLastQuestion={tIdx === TEXT_QUESTIONS.length - 1}
            onChange={(val) =>
              setFormState((prev) => ({
                ...prev,
                [tq.field]: val,
              }))
            }
            onBack={() => goTo(prevStage)}
            onNext={() => goTo(nextStage)}
          />
        );
      }

      case 'game-1':
        return (
          <FireworkTapperGame
            key="game-1"
            initialScore={formState.games.fireworkScore}
            initialBestCombo={formState.games.fireworkBestCombo}
            initialPlayed={formState.games.fireworkPlayed}
            onComplete={(fireworkScore, fireworkBestCombo, fireworkPlayed) =>
              setFormState((prev) => ({
                ...prev,
                games: {
                  ...prev.games,
                  fireworkScore,
                  fireworkBestCombo,
                  fireworkPlayed,
                },
              }))
            }
            onLaunchGlobal={triggerFireworkVolley}
            onBack={() => goTo('text-2')}
            onNext={() => goTo('game-2')}
          />
        );

      case 'game-2':
        return (
          <MidnightChimeGame
            key="game-2"
            initialRounds={formState.games.clockCompletedRounds}
            onComplete={(clockCompletedRounds) =>
              setFormState((prev) => ({
                ...prev,
                games: { ...prev.games, clockCompletedRounds },
              }))
            }
            onLaunchGlobal={triggerFireworkVolley}
            onBack={() => goTo('game-1')}
            onNext={() => goTo('game-3')}
          />
        );

      case 'game-3':
        return (
          <WishLanternsGame
            key="game-3"
            initialReleasedCount={formState.games.lanternsReleased}
            onUpdate={(lanternsReleased) =>
              setFormState((prev) => ({
                ...prev,
                games: { ...prev.games, lanternsReleased },
              }))
            }
            onLaunchGlobal={triggerFireworkVolley}
            onBack={() => goTo('game-2')}
            onNext={() => goTo('game-4')}
          />
        );

      case 'game-4':
        return (
          <FortuneCrackersGame
            key="game-4"
            initialOpened={formState.games.crackersOpened}
            initialMood={formState.games.crackerMood}
            onUpdate={(crackersOpened, crackerMood) =>
              setFormState((prev) => ({
                ...prev,
                games: { ...prev.games, crackersOpened, crackerMood },
              }))
            }
            onLaunchGlobal={triggerFireworkVolley}
            onBack={() => goTo('game-3')}
            onNext={() => goTo('game-5')}
          />
        );

      case 'game-5':
        return (
          <GoldenResolutionGame
            key="game-5"
            initialTheme={formState.games.resolutionTheme}
            initialResolution={formState.games.customResolution}
            onSave={(resolutionTheme, customResolution) =>
              setFormState((prev) => ({
                ...prev,
                games: { ...prev.games, resolutionTheme, customResolution },
              }))
            }
            onLaunchGlobal={triggerFireworkVolley}
            onBack={() => goTo('game-4')}
            onNext={() => goTo('final')}
          />
        );

      case 'final':
        return (
          <FinalLetterStage
            key="final"
            formState={formState}
            onCelebrationBurst={triggerFireworkVolley}
          />
        );
    }
  };

  return (
    <MotionConfig reducedMotion="user">
      <SpatialCameraRig
        stageIndex={stageIndex}
        totalStages={STAGE_ORDER.length}
        intensityBoost={stage.startsWith('game-') ? 0.12 : 0}
        burstSignal={burstSignal}
        celebrationMode={isCelebrationStage}
        readingMode={isReadingStage}
      >
        <main
          ref={mainScrollRef}
          data-stage-state={displayedStage ?? 'transitioning'}
          className="relative z-10 flex h-full w-full flex-col items-center overflow-x-hidden overflow-y-auto px-3.5 pt-5 pb-10 sm:px-6 sm:pt-7 sm:pb-11"
        >
          <div className="my-auto stage-stack max-w-full">
            <AnimatePresence mode="wait">
              {renderStage()}
            </AnimatePresence>
          </div>
        </main>

        {/* Subtle translucent bottom-right watermark */}
        <div
          aria-hidden="true"
          className="pointer-events-none fixed bottom-2.5 right-3.5 z-40 select-none text-[10px] sm:text-[11px] font-medium tracking-wide text-[#f8f4ea]/45 drop-shadow-[0_1px_3px_rgba(0,0,0,0.65)]"
        >
          Zalzabila &amp; Tomy - Happy New Year {TARGET_YEAR}
        </div>
      </SpatialCameraRig>
    </MotionConfig>
  );
}
