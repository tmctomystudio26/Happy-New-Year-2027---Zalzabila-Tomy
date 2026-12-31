import { motion } from 'motion/react';
import { ChevronLeft, ChevronRight } from 'lucide-react';
import { SliderQuestion, TextPromptQuestion } from '../data/newYearContent';
import { getRangeMoodLabel } from '../utils/newYear';
import { KineticHeading, MorphingStickerOrb } from './KineticTypography';
import { BUTTON_SPRING, STAGE_CARD_MOTION } from './stageMotion';

interface SliderQuestionViewProps {
  question: SliderQuestion;
  value: number;
  stepNumber: number;
  totalQuestions: number;
  onChange: (val: number) => void;
  onNext: () => void;
  onBack: () => void;
}

export function SliderQuestionView({
  question,
  value,
  stepNumber,
  totalQuestions,
  onChange,
  onNext,
  onBack,
}: SliderQuestionViewProps) {
  const mood = getRangeMoodLabel(value);
  return (
    <motion.div
      {...STAGE_CARD_MOTION}
      className="stage-card-surface mx-auto w-full max-w-lg rounded-3xl border border-[#f5cf73]/30 p-5 sm:p-8 text-center shadow-[0_24px_60px_rgba(0,0,0,0.48)]"
    >
      <MorphingStickerOrb
        src={question.stickerUrl}
        fallbackEmoji={question.fallbackEmoji}
        alt={`Stiker pertanyaan tahun baru ${stepNumber}`}
      />
      <p className="mt-4 text-xs font-semibold text-[#f5cf73]">
        Pertanyaan Tahun Baru {stepNumber} dari {totalQuestions}
      </p>
      <KineticHeading
        text={`${question.questionPrefix}${question.questionHighlight}${question.questionSuffix}`}
        highlightWords={question.questionHighlight.split(' ')}
        className="font-display mt-2 text-2xl sm:text-[28px] font-bold leading-snug text-[#f8f4ea]"
      />

      <div className="mt-6 rounded-2xl border border-[#f5cf73]/28 bg-gradient-to-br from-[#211c14]/70 via-[#151d3f]/75 to-[#2b1930]/70 p-4 sm:p-5">
        <div className="mb-3 flex items-baseline justify-between gap-3">
          <span className="text-xs font-medium text-[#c8c4d8]">Geser sepuas hatimu</span>
          <motion.span
            key={value}
            initial={{ scale: 0.86, opacity: 0.6 }}
            animate={{ scale: 1, opacity: 1 }}
            transition={{ duration: 0.18 }}
            className="font-mono-num text-2xl font-bold text-[#f5cf73]"
          >
            {value}%
          </motion.span>
        </div>
        <input
          type="range"
          min={0}
          max={100}
          step={10}
          value={value}
          aria-label={`${question.questionPrefix}${question.questionHighlight}${question.questionSuffix}`}
          onChange={(e) => onChange(Number(e.target.value))}
          style={{ '--range-pct': `${value}%` } as React.CSSProperties}
          className="love-range"
        />
        <motion.p
          key={mood}
          initial={{ opacity: 0, y: 4 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.22 }}
          className="mt-3 text-xs sm:text-sm font-semibold text-[#f8f4ea]"
        >
          “{mood}”
        </motion.p>
      </div>

      <div className="mt-6 flex flex-col-reverse gap-2.5 sm:flex-row sm:items-center sm:justify-between sm:gap-3">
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
          onClick={onNext}
          {...BUTTON_SPRING}
          className="inline-flex min-h-[44px] w-full sm:w-auto max-w-full items-center justify-center gap-2 rounded-full border border-[#fff2c2]/60 bg-gradient-to-r from-[#d49b2f] via-[#f2c968] to-[#e88ca8] px-5 sm:px-6 py-2.5 text-sm font-bold text-[#111831] shadow-[0_10px_24px_rgba(245,207,115,0.28)] transition hover:brightness-105 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#f5cf73] sm:whitespace-nowrap"
        >
          <span>Lanjut</span>
          <ChevronRight className="h-4 w-4 shrink-0" />
        </motion.button>
      </div>
    </motion.div>
  );
}

interface TextQuestionViewProps {
  question: TextPromptQuestion;
  value: string;
  stepNumber: number;
  totalQuestions: number;
  isLastQuestion: boolean;
  onChange: (val: string) => void;
  onNext: () => void;
  onBack: () => void;
}

export function TextQuestionView({
  question,
  value,
  stepNumber,
  totalQuestions,
  isLastQuestion,
  onChange,
  onNext,
  onBack,
}: TextQuestionViewProps) {
  return (
    <motion.div
      {...STAGE_CARD_MOTION}
      className="stage-card-surface mx-auto w-full max-w-lg rounded-3xl border border-[#f5cf73]/30 p-5 sm:p-8 text-center shadow-[0_24px_60px_rgba(0,0,0,0.48)]"
    >
      <MorphingStickerOrb
        src={question.stickerUrl}
        fallbackEmoji={question.fallbackEmoji}
        alt={`Stiker catatan tahun baru ${stepNumber}`}
      />
      <p className="mt-4 text-xs font-semibold text-[#f5cf73]">
        Catatan Harapan {stepNumber} dari {totalQuestions}
      </p>
      <KineticHeading
        text={`${question.questionPrefix}${question.questionHighlight}${question.questionSuffix}`}
        highlightWords={question.questionHighlight.split(' ')}
        className="font-display mt-2 text-2xl sm:text-[26px] font-bold leading-snug text-[#f8f4ea]"
      />

      <div className="mt-5 text-left">
        {question.multiline ? (
          <textarea
            rows={4}
            value={value}
            onChange={(e) => onChange(e.target.value)}
            placeholder={question.placeholder}
            aria-label={`${question.questionPrefix}${question.questionHighlight}${question.questionSuffix}`}
            className="w-full rounded-2xl border border-[#f5cf73]/35 bg-[#0e1530]/85 px-4 py-3 text-sm sm:text-[15px] text-[#f8f4ea] placeholder-[#9c9ab4] transition focus:border-[#f5cf73] focus:outline-none focus:ring-2 focus:ring-[#f5cf73]/30"
          />
        ) : (
          <input
            type="text"
            value={value}
            onChange={(e) => onChange(e.target.value)}
            placeholder={question.placeholder}
            aria-label={`${question.questionPrefix}${question.questionHighlight}${question.questionSuffix}`}
            className="min-h-[48px] w-full rounded-2xl border border-[#f5cf73]/35 bg-[#0e1530]/85 px-4 py-3 text-sm sm:text-[15px] text-[#f8f4ea] placeholder-[#9c9ab4] transition focus:border-[#f5cf73] focus:outline-none focus:ring-2 focus:ring-[#f5cf73]/30"
          />
        )}
        <p className="mt-2 text-[11px] font-medium text-[#c8c4d8]">
          Tulis langsung dari isi hatimu untuk tahun 2027 nanti ya sayang.
        </p>
      </div>

      <div className="mt-6 flex flex-col-reverse gap-2.5 sm:flex-row sm:items-center sm:justify-between sm:gap-3">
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
          onClick={onNext}
          {...BUTTON_SPRING}
          className="inline-flex min-h-[44px] w-full sm:w-auto max-w-full items-center justify-center gap-2 rounded-full border border-[#fff2c2]/60 bg-gradient-to-r from-[#d49b2f] via-[#f2c968] to-[#e88ca8] px-5 sm:px-6 py-2.5 text-xs sm:text-sm font-bold text-[#111831] shadow-[0_10px_24px_rgba(245,207,115,0.28)] transition hover:brightness-105 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#f5cf73] text-center leading-tight sm:whitespace-nowrap"
        >
          <span>{isLastQuestion ? 'Main 5 Game Tahun Baru' : 'Lanjut'}</span>
          <ChevronRight className="h-4 w-4 shrink-0" />
        </motion.button>
      </div>
    </motion.div>
  );
}
