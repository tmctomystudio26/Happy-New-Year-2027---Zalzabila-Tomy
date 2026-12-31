import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { createPortal } from 'react-dom';
import { AnimatePresence, motion } from 'motion/react';
import { Send, Sparkles, X } from 'lucide-react';
import { FINAL_LETTER_PARAGRAPHS } from '../data/newYearContent';
import {
  buildWhatsAppUrl,
  canAdvanceReading,
  formatWhatsAppSummary,
  isScrolledToBottom,
  NEW_YEAR_DATE_LABEL,
  NewYearFormState,
  TARGET_YEAR,
} from '../utils/newYear';
import { KineticHeading, MorphingStickerOrb } from './KineticTypography';
import { SILK_EASE, STAGE_CARD_MOTION } from './stageMotion';

interface FinalLetterStageProps {
  formState: NewYearFormState;
  onCelebrationBurst: () => void;
}

export function FinalLetterStage({ formState, onCelebrationBurst }: FinalLetterStageProps) {
  const { paragraphRanges, totalChars } = useMemo(() => {
    let cursor = 0;
    const ranges = FINAL_LETTER_PARAGRAPHS.map((text, idx) => {
      const start = cursor;
      cursor += text.length;
      return { idx, text, start, end: cursor };
    });
    return { paragraphRanges: ranges, totalChars: cursor };
  }, []);

  const isFast =
    typeof window !== 'undefined' &&
    new URLSearchParams(window.location.search).get('fast') === '1';

  const msPerChar = isFast ? 1 : 13;
  const celebrationMs = isFast ? 150 : 1700;

  const [showCelebration, setShowCelebration] = useState(true);
  const [typedChars, setTypedChars] = useState(0);
  const [readCompleted, setReadCompleted] = useState(false);
  const [previewOpen, setPreviewOpen] = useState(false);
  const scrollRef = useRef<HTMLDivElement | null>(null);
  const burstRef = useRef(onCelebrationBurst);
  burstRef.current = onCelebrationBurst;

  const typingDone = !showCelebration && typedChars >= totalChars;

  useEffect(() => {
    burstRef.current();
    const introTimer = window.setTimeout(() => {
      setShowCelebration(false);
      burstRef.current();
    }, celebrationMs);
    return () => window.clearTimeout(introTimer);
  }, [celebrationMs]);

  useEffect(() => {
    if (showCelebration) return;
    const startTime = performance.now();
    const timer = window.setInterval(() => {
      const elapsed = performance.now() - startTime;
      const next = Math.min(totalChars, Math.floor(elapsed / msPerChar));
      setTypedChars(next);
      if (next >= totalChars) {
        window.clearInterval(timer);
      }
    }, 32);
    return () => window.clearInterval(timer);
  }, [showCelebration, msPerChar, totalChars]);

  const checkBottom = useCallback(() => {
    if (!typingDone) return;
    const el = scrollRef.current;
    if (!el) return;
    if (isScrolledToBottom(el.scrollTop, el.clientHeight, el.scrollHeight, 28)) {
      setReadCompleted(true);
    }
  }, [typingDone]);

  useEffect(() => {
    if (!typingDone) return;
    const id = requestAnimationFrame(checkBottom);
    return () => cancelAnimationFrame(id);
  }, [typingDone, checkBottom]);

  useEffect(() => {
    window.addEventListener('resize', checkBottom);
    return () => window.removeEventListener('resize', checkBottom);
  }, [checkBottom]);

  const canSendWhatsApp = canAdvanceReading(typingDone, readCompleted);
  const summaryText = formatWhatsAppSummary(formState);
  const whatsappUrl = buildWhatsAppUrl(summaryText);
  const typedPct = totalChars > 0 ? Math.min(100, Math.round((typedChars / totalChars) * 100)) : 0;

  return (
    <motion.div
      {...STAGE_CARD_MOTION}
      className="stage-card-surface mx-auto flex h-[calc(100dvh-4.5rem)] max-h-[700px] min-h-[360px] w-full max-w-2xl flex-col rounded-3xl border border-[#f5cf73]/30 p-4 sm:p-7 shadow-[0_24px_60px_rgba(0,0,0,0.42)]"
    >
      <div className="flex shrink-0 flex-col items-center gap-2.5 border-b border-white/12 pb-3.5 text-center sm:flex-row sm:items-center sm:gap-4 sm:text-left">
        <MorphingStickerOrb
          src="https://htmlku.com/0/panda/terlope2.gif"
          fallbackEmoji="🎆"
          alt="Surat Tahun Baru 2027"
          size="sm"
        />
        <div className="min-w-0 flex-1">
          <p className="text-[11px] sm:text-xs font-semibold text-[#f5cf73]">
            Surat Cinta Tahun Baru {TARGET_YEAR} · {NEW_YEAR_DATE_LABEL}
          </p>
          <KineticHeading
            text="Untuk Rumah Terbaikku, Zalzabila Tahir"
            highlightWords={['Rumah', 'Terbaikku,', 'Zalzabila', 'Tahir']}
            className="font-display mt-0.5 text-2xl sm:text-3xl font-bold text-[#f8f4ea] leading-tight"
          />
        </div>
      </div>

      <div
        ref={scrollRef}
        onScroll={checkBottom}
        data-testid="letter-scroll-box"
        className="subtle-scroll my-3.5 min-h-0 flex-1 overflow-y-auto pr-2"
      >
        <AnimatePresence mode="wait">
          {showCelebration ? (
            <motion.div
              key="celebration"
              initial={{ opacity: 0, scale: 0.94 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 1.04 }}
              transition={{ duration: 0.35, ease: SILK_EASE }}
              className="flex min-h-[240px] flex-col items-center justify-center py-8 text-center"
            >
              <motion.div
                animate={{ scale: [1, 1.14, 1], rotate: [0, 6, -6, 0] }}
                transition={{ duration: 1.3, repeat: Infinity, ease: 'easeInOut' }}
                className="mb-4 flex h-18 w-18 items-center justify-center rounded-full border border-[#f5cf73]/55 bg-gradient-to-br from-[#2d2312] via-[#1b2242] to-[#341a31] text-[#f5cf73] shadow-[0_0_28px_rgba(245,207,115,0.28)]"
              >
                <Sparkles className="h-9 w-9" />
              </motion.div>
              <p className="font-display text-3xl sm:text-4xl font-bold text-[#f5cf73]">
                Happy New Year {TARGET_YEAR}
              </p>
              <p className="mt-2 text-sm sm:text-base font-semibold text-[#f29cb8]">
                Zalzabila &amp; Tomy · Selamat Menyambut Tahun Baru Bersama
              </p>
            </motion.div>
          ) : (
            <motion.div
              key="letter-body"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              transition={{ duration: 0.35 }}
              className="space-y-4 text-sm sm:text-[15.5px] leading-relaxed text-[#f5f1e6]"
            >
              {paragraphRanges.map(({ idx, text, start, end }) => {
                if (typedChars <= start) return null;
                const visibleCount = Math.min(text.length, typedChars - start);
                const isTypingHere = !typingDone && typedChars >= start && typedChars < end;
                const isHighlightBanner = text.startsWith('HAPPY NEW YEAR 2027');
                const isQuote = text.startsWith('Happy New Year 2027, my forever home');
                return (
                  <p
                    key={idx}
                    className={
                      isHighlightBanner
                        ? 'font-display py-1 text-xl sm:text-2xl font-bold tracking-wide text-[#f5cf73]'
                        : isQuote
                        ? 'font-display pt-2 text-lg sm:text-xl italic font-bold text-[#f29cb8]'
                        : idx === 0
                        ? 'font-display text-lg sm:text-xl font-bold text-[#f29cb8]'
                        : ''
                    }
                  >
                    {text.slice(0, visibleCount)}
                    {isTypingHere && (
                      <span
                        aria-hidden="true"
                        className="ml-0.5 inline-block h-4 w-[2px] animate-pulse bg-[#f5cf73] align-middle"
                      />
                    )}
                  </p>
                );
              })}
            </motion.div>
          )}
        </AnimatePresence>
      </div>

      <div className="flex shrink-0 flex-col gap-2.5 border-t border-white/12 pt-3.5 sm:flex-row sm:items-center sm:justify-between">
        <span className="text-center text-xs font-medium text-[#c8c4d8] sm:text-left">
          {showCelebration
            ? 'Menyalakan kembang api pembuka...'
            : !typingDone
            ? `Menulis surat tahun baru... ${typedPct}% (gulir bebas)`
            : !readCompleted
            ? 'Surat selesai diketik — gulir sampai bawah untuk mengirim pesan ↓'
            : `Selamat Tahun Baru ${TARGET_YEAR} · Terima kasih sudah membaca sampai akhir`}
        </span>
        {canSendWhatsApp && (
          <motion.button
            initial={{ opacity: 0, scale: 0.94, y: 6 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            transition={{ duration: 0.3, ease: SILK_EASE }}
            type="button"
            onClick={() => setPreviewOpen(true)}
            whileHover={{ scale: 1.03, y: -1 }}
            whileTap={{ scale: 0.965, y: 0 }}
            className="inline-flex min-h-[44px] w-full max-w-full items-center justify-center gap-2 rounded-full border border-[#fff2c2]/60 bg-gradient-to-r from-[#d49b2f] via-[#f2c968] to-[#e88ca8] px-5 sm:px-6 py-2.5 text-xs sm:text-sm font-bold text-[#111831] shadow-[0_10px_28px_rgba(245,207,115,0.3)] transition hover:brightness-105 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#f5cf73] text-center leading-tight sm:w-auto sm:whitespace-nowrap"
          >
            <Send className="h-4 w-4 shrink-0" />
            <span>Kirim Jawaban ke WhatsApp</span>
          </motion.button>
        )}
      </div>

      {/* WhatsApp Preview Modal (portaled above foreground fireworks canvas) */}
      {typeof document !== 'undefined' &&
        createPortal(
          <AnimatePresence>
            {previewOpen && (
              <motion.div
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
                transition={{ duration: 0.2 }}
                className="fixed inset-0 z-50 flex items-center justify-center bg-[#060918]/80 p-4"
              >
                <motion.div
                  initial={{ opacity: 0, scale: 0.94, y: 12 }}
                  animate={{ opacity: 1, scale: 1, y: 0 }}
                  exit={{ opacity: 0, scale: 0.95, y: 10 }}
                  transition={{ duration: 0.26, ease: SILK_EASE }}
                  role="dialog"
                  aria-modal="true"
                  aria-labelledby="wa-modal-title"
                  className="w-full max-w-md rounded-3xl border border-[#f5cf73]/40 bg-[#121936] p-5 shadow-2xl"
                >
                  <div className="flex items-center justify-between border-b border-white/12 pb-3">
                    <h3 id="wa-modal-title" className="font-display text-xl font-bold text-[#f5cf73]">
                      Kirim Harapan 2027 ke Tomy
                    </h3>
                    <button
                      type="button"
                      onClick={() => setPreviewOpen(false)}
                      aria-label="Tutup pratinjau WhatsApp"
                      className="flex h-10 w-10 items-center justify-center rounded-full bg-white/10 text-[#f8f4ea] hover:bg-white/20"
                    >
                      <X className="h-4 w-4" />
                    </button>
                  </div>
                  <pre className="subtle-scroll my-4 max-h-60 overflow-y-auto whitespace-pre-wrap rounded-2xl border border-[#f5cf73]/28 bg-[#0b1026] p-3.5 font-body text-xs leading-relaxed text-[#e6e1d6]">
                    {summaryText}
                  </pre>
                  <div className="flex flex-wrap items-center justify-end gap-2.5">
                    <button
                      type="button"
                      onClick={() => setPreviewOpen(false)}
                      className="min-h-[42px] rounded-full border border-white/20 bg-white/10 px-4 py-2 text-xs font-semibold text-[#f8f4ea] hover:bg-white/18"
                    >
                      Cek Lagi
                    </button>
                    <a
                      href={whatsappUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex min-h-[44px] items-center gap-2 rounded-full bg-gradient-to-r from-[#d49b2f] via-[#f2c968] to-[#e88ca8] px-5 py-2 text-sm font-bold text-[#111831] shadow-md hover:brightness-105"
                    >
                      <Send className="h-4 w-4" />
                      <span>Buka WhatsApp</span>
                    </a>
                  </div>
                </motion.div>
              </motion.div>
            )}
          </AnimatePresence>,
          document.body
        )}
    </motion.div>
  );
}
