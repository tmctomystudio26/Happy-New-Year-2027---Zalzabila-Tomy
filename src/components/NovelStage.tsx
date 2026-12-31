import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { motion } from 'motion/react';
import { BookOpen, ChevronRight } from 'lucide-react';
import { NOVEL_CHAPTERS } from '../data/newYearContent';
import { canAdvanceReading, isScrolledToBottom } from '../utils/newYear';
import { KineticHeading, MorphingStickerOrb } from './KineticTypography';
import { SILK_EASE, STAGE_CARD_MOTION } from './stageMotion';

interface NovelStageProps {
  onComplete: () => void;
}

interface ChapterRange {
  id: string;
  tag: string;
  title: string;
  start: number;
  paragraphs: Array<{ text: string; start: number; end: number }>;
  quote?: { text: string; start: number; end: number };
}

export function NovelStage({ onComplete }: NovelStageProps) {
  const { chaptersWithRanges, totalChars } = useMemo(() => {
    let cursor = 0;
    const mapped: ChapterRange[] = NOVEL_CHAPTERS.map((ch) => {
      const start = cursor;
      const paragraphs = ch.paragraphs.map((p) => {
        const pStart = cursor;
        cursor += p.length;
        return { text: p, start: pStart, end: cursor };
      });
      const quote = ch.quote
        ? (() => {
            const qStart = cursor;
            cursor += ch.quote.length;
            return { text: ch.quote, start: qStart, end: cursor };
          })()
        : undefined;
      return { id: ch.id, tag: ch.tag, title: ch.title, start, paragraphs, quote };
    });
    return { chaptersWithRanges: mapped, totalChars: cursor };
  }, []);

  const msPerChar =
    typeof window !== 'undefined' &&
    new URLSearchParams(window.location.search).get('fast') === '1'
      ? 1
      : 14;

  const [typedChars, setTypedChars] = useState(0);
  const [readCompleted, setReadCompleted] = useState(false);
  const scrollRef = useRef<HTMLDivElement | null>(null);
  const typingDone = typedChars >= totalChars;

  useEffect(() => {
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
  }, [msPerChar, totalChars]);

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

  const canContinue = canAdvanceReading(typingDone, readCompleted);
  const visibleChapterCount = chaptersWithRanges.filter((ch) => typedChars >= ch.start).length;

  return (
    <motion.div
      {...STAGE_CARD_MOTION}
      className="stage-card-surface mx-auto flex h-[calc(100dvh-4.5rem)] max-h-[700px] min-h-[360px] w-full max-w-2xl flex-col rounded-3xl border border-[#f5cf73]/30 p-4 sm:p-7 shadow-[0_24px_60px_rgba(0,0,0,0.42)]"
    >
      <div className="flex shrink-0 flex-col items-center gap-2.5 border-b border-white/12 pb-3.5 text-center sm:flex-row sm:items-center sm:gap-4 sm:text-left">
        <MorphingStickerOrb fallbackEmoji="📖" alt="Buku Kisah Tahun Baru 2027" size="sm" />
        <div className="min-w-0 flex-1">
          <p className="text-[11px] sm:text-xs font-semibold tracking-wide text-[#f5cf73]">
            Edisi Malam Tahun Baru · 2026 Menuju 2027
          </p>
          <KineticHeading
            text="Dari Langit 2026 Menuju Cahaya 2027"
            highlightWords={['Cahaya', '2027']}
            className="font-display mt-0.5 text-2xl sm:text-3xl font-bold text-[#f8f4ea] leading-tight"
          />
        </div>
      </div>

      <div
        ref={scrollRef}
        onScroll={checkBottom}
        data-testid="novel-scroll-box"
        className="subtle-scroll my-3.5 min-h-0 flex-1 space-y-5 overflow-y-auto pr-2"
      >
        {chaptersWithRanges.map((chapter) => {
          if (typedChars < chapter.start) return null;
          return (
            <article
              key={chapter.id}
              className="border-b border-white/10 pb-4 last:border-none last:pb-0"
            >
              <div className="mb-1 flex items-center gap-2 text-xs font-semibold text-[#93c5fd]">
                <BookOpen className="h-3.5 w-3.5 shrink-0" />
                <span>{chapter.tag}</span>
              </div>
              <h2 className="font-display mb-2 text-lg sm:text-xl font-bold text-[#f29cb8]">
                {chapter.title}
              </h2>
              <div className="space-y-2.5 text-sm sm:text-[15px] leading-relaxed text-[#f5f1e6]">
                {chapter.paragraphs.map((p, i) => {
                  if (typedChars <= p.start) return null;
                  const count = Math.min(p.text.length, typedChars - p.start);
                  const isTypingHere = !typingDone && typedChars >= p.start && typedChars < p.end;
                  return (
                    <p key={i}>
                      {p.text.slice(0, count)}
                      {isTypingHere && (
                        <span
                          aria-hidden="true"
                          className="ml-0.5 inline-block h-4 w-[2px] animate-pulse bg-[#f5cf73] align-middle"
                        />
                      )}
                    </p>
                  );
                })}
              </div>
              {chapter.quote && typedChars > chapter.quote.start && (
                <blockquote className="mt-3 rounded-2xl border border-[#f5cf73]/35 bg-gradient-to-br from-[#282012]/70 via-[#1b2242]/70 to-[#2f1c32]/70 px-4 py-3 font-display text-base italic font-medium text-[#fff5d6]">
                  “
                  {chapter.quote.text.slice(
                    0,
                    Math.min(chapter.quote.text.length, typedChars - chapter.quote.start)
                  )}
                  {!typingDone &&
                    typedChars >= chapter.quote.start &&
                    typedChars < chapter.quote.end && (
                      <span
                        aria-hidden="true"
                        className="ml-0.5 inline-block h-4 w-[2px] animate-pulse bg-[#f5cf73] align-middle"
                      />
                    )}
                  ”
                </blockquote>
              )}
            </article>
          );
        })}
      </div>

      <div className="flex shrink-0 flex-col gap-2.5 border-t border-white/12 pt-3.5 sm:flex-row sm:items-center sm:justify-between">
        <span className="text-center text-xs font-medium text-[#c8c4d8] sm:text-left">
          {!typingDone
            ? `Menulis Bab ${Math.max(1, visibleChapterCount)} dari ${NOVEL_CHAPTERS.length}... (gulir untuk membaca)`
            : !readCompleted
            ? 'Semua bab selesai diketik — gulir sampai bawah untuk lanjut ↓'
            : `Semua ${NOVEL_CHAPTERS.length} bab selesai dibaca · Zalzabila & Tomy`}
        </span>
        {canContinue && (
          <motion.button
            initial={{ opacity: 0, scale: 0.94, y: 6 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            transition={{ duration: 0.3, ease: SILK_EASE }}
            type="button"
            onClick={onComplete}
            whileHover={{ scale: 1.03, y: -1 }}
            whileTap={{ scale: 0.965, y: 0 }}
            className="inline-flex min-h-[44px] w-full max-w-full items-center justify-center gap-2 rounded-full border border-[#fff2c2]/60 bg-gradient-to-r from-[#d49b2f] via-[#f2c968] to-[#e88ca8] px-5 sm:px-6 py-2.5 text-xs sm:text-sm font-bold text-[#111831] shadow-[0_10px_28px_rgba(245,207,115,0.3)] transition hover:brightness-105 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#f5cf73] text-center leading-tight sm:w-auto sm:whitespace-nowrap"
          >
            <span>Lanjutkan Menuju 2027</span>
            <ChevronRight className="h-4 w-4 shrink-0" />
          </motion.button>
        )}
      </div>
    </motion.div>
  );
}
