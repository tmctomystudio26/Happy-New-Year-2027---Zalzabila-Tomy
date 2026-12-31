import { useEffect, useState } from 'react';
import { motion } from 'motion/react';
import { ChevronRight } from 'lucide-react';
import {
  calculateNewYearClock,
  NEW_YEAR_DATE_LABEL,
  NEW_YEAR_TARGET_ISO,
  TARGET_YEAR,
} from '../utils/newYear';
import { KineticHeading, KineticParagraph, MorphingStickerOrb } from './KineticTypography';
import { BUTTON_SPRING, STAGE_CARD_MOTION } from './stageMotion';

interface IntroCountdownStageProps {
  onNext: () => void;
}

export function IntroCountdownStage({ onNext }: IntroCountdownStageProps) {
  const [clock, setClock] = useState(() => calculateNewYearClock(NEW_YEAR_TARGET_ISO));

  useEffect(() => {
    const id = window.setInterval(() => {
      setClock(calculateNewYearClock(NEW_YEAR_TARGET_ISO));
    }, 1000);
    return () => window.clearInterval(id);
  }, []);

  const units = [
    { label: 'Hari', value: String(clock.days).padStart(2, '0') },
    { label: 'Jam', value: String(clock.hours).padStart(2, '0') },
    { label: 'Menit', value: String(clock.minutes).padStart(2, '0') },
    { label: 'Detik', value: String(clock.seconds).padStart(2, '0') },
  ];

  const clockCaption =
    clock.mode === 'countdown'
      ? `Hitung Mundur Menuju 1 Januari ${TARGET_YEAR}`
      : `Waktu yang Telah Kita Rayakan Bersama di ${TARGET_YEAR}`;

  return (
    <motion.div
      {...STAGE_CARD_MOTION}
      className="stage-card-surface mx-auto w-full max-w-xl rounded-3xl border border-[#f5cf73]/30 p-5 sm:p-8 text-center shadow-[0_24px_60px_rgba(0,0,0,0.48)]"
    >
      <MorphingStickerOrb
        src="https://htmlku.com/0/panda/panah.gif"
        fallbackEmoji="🎆"
        alt="Stiker Perayaan Tahun Baru 2027"
        size="lg"
      />
      <p className="mt-4 text-xs font-semibold tracking-wide text-[#f5cf73]">
        {NEW_YEAR_DATE_LABEL}
      </p>
      <KineticHeading
        text="Happy New Year 2027, Zalzabila Sayangku"
        highlightWords={['2027,', 'Zalzabila', 'Sayangku']}
        className="font-display mt-2 text-3xl sm:text-4xl font-bold leading-tight text-[#f8f4ea]"
      />
      <KineticParagraph
        text="Di bawah langit kembang api malam pergantian tahun, mari kita tutup 2026 dengan syukur dan buka lembaran 2027 dengan cinta yang makin dewasa."
        className="mx-auto mt-3 max-w-md text-sm sm:text-[15px] leading-relaxed text-[#f0ece2]"
      />

      <div
        aria-label={clockCaption}
        className="mt-6 rounded-2xl border border-[#f5cf73]/30 bg-gradient-to-br from-[#231d14]/70 via-[#151d3f]/75 to-[#2c1932]/70 p-4 sm:p-5"
      >
        <p className="mb-3 text-xs font-semibold text-[#f29cb8]">{clockCaption}</p>
        <div className="grid grid-cols-4 gap-2 sm:gap-3">
          {units.map((u) => (
            <div
              key={u.label}
              className="flex flex-col items-center rounded-xl border border-[#f5cf73]/28 bg-[#0e1530]/85 py-2.5 px-1 shadow-inner"
            >
              <span className="font-mono-num text-xl sm:text-2xl font-bold text-[#f5cf73]">
                {u.value}
              </span>
              <span className="mt-1 text-[11px] font-medium text-[#c8c4d8]">{u.label}</span>
            </div>
          ))}
        </div>
      </div>

      <div className="mt-6 flex justify-center">
        <motion.button
          type="button"
          onClick={onNext}
          {...BUTTON_SPRING}
          className="inline-flex min-h-[46px] w-full sm:w-auto max-w-full items-center justify-center gap-2 rounded-full border border-[#fff2c2]/60 bg-gradient-to-r from-[#d49b2f] via-[#f2c968] to-[#e88ca8] px-5 sm:px-7 py-3 text-xs sm:text-sm font-bold text-[#111831] shadow-[0_10px_28px_rgba(245,207,115,0.3)] transition hover:brightness-105 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#f5cf73] text-center leading-tight sm:whitespace-nowrap"
        >
          <span>Mulai Refleksi &amp; Harapan 2027</span>
          <ChevronRight className="h-4 w-4 shrink-0" />
        </motion.button>
      </div>
    </motion.div>
  );
}
