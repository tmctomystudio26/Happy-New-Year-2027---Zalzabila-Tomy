import { useState } from 'react';
import { motion } from 'motion/react';
import { BookOpen, Sparkles } from 'lucide-react';
import { SILK_EASE } from './stageMotion';

interface KineticHeadingProps {
  text: string;
  className?: string;
  highlightWords?: string[];
  delay?: number;
}

export function KineticHeading({
  text,
  className = '',
  highlightWords = [],
  delay = 0.08,
}: KineticHeadingProps) {
  const words = text.split(' ');
  return (
    <h1 className={`text-balance ${className}`}>
      {words.map((word, index) => {
        const clean = word.replace(/[.,!?;:—·]/g, '').toLowerCase();
        const isHighlighted = highlightWords.some((h) => clean.includes(h.toLowerCase()));
        return (
          <span
            key={`${word}-${index}`}
            className="inline-block align-bottom mr-[0.26em] pb-[0.04em]"
          >
            <motion.span
              className={`inline-block ${isHighlighted ? 'text-[#f5cf73] italic' : ''}`}
              initial={{ y: 5, opacity: 0 }}
              animate={{ y: 0, opacity: 1 }}
              transition={{
                duration: 0.58,
                delay: delay + index * 0.025,
                ease: SILK_EASE,
              }}
            >
              {word}
            </motion.span>
          </span>
        );
      })}
    </h1>
  );
}

interface KineticParagraphProps {
  text: string;
  className?: string;
  delay?: number;
}

export function KineticParagraph({ text, className = '', delay = 0.14 }: KineticParagraphProps) {
  return (
    <motion.p
      className={className}
      initial={{ opacity: 0, y: 6 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{
        duration: 0.62,
        delay,
        ease: SILK_EASE,
      }}
    >
      {text}
    </motion.p>
  );
}

interface MorphingStickerOrbProps {
  src?: string;
  fallbackEmoji: string;
  alt: string;
  size?: 'sm' | 'md' | 'lg';
}

export function MorphingStickerOrb({
  src,
  fallbackEmoji,
  alt,
  size = 'md',
}: MorphingStickerOrbProps) {
  const [failed, setFailed] = useState(false);

  const dims =
    size === 'lg'
      ? 'h-20 w-20 sm:h-24 sm:w-24'
      : size === 'sm'
      ? 'h-14 w-14 sm:h-16 sm:w-16'
      : 'h-16 w-16 sm:h-20 sm:w-20';

  const iconSize = size === 'lg' ? 'h-9 w-9 sm:h-10 sm:w-10' : 'h-6 w-6 sm:h-7 sm:w-7';

  return (
    <motion.div
      className="relative mx-auto flex items-center justify-center shrink-0"
      initial={{ scale: 0.88, opacity: 0 }}
      animate={{ scale: 1, opacity: 1 }}
      transition={{ duration: 0.42, ease: SILK_EASE }}
    >
      <motion.div
        aria-hidden="true"
        className={`absolute ${dims} rounded-full bg-gradient-to-tr from-[#d49b2f]/40 via-[#f5cf73]/30 to-[#e88ca8]/35 blur-md`}
        animate={{ scale: [1, 1.12, 1], opacity: [0.65, 0.92, 0.65] }}
        transition={{ duration: 3.4, repeat: Infinity, ease: 'easeInOut' }}
      />
      <motion.div
        className={`relative flex ${dims} items-center justify-center overflow-hidden rounded-full border-2 border-[#f5cf73]/75 bg-gradient-to-br from-[#1f2952] via-[#171f40] to-[#2e1a36] shadow-[0_10px_28px_rgba(0,0,0,0.45)]`}
        animate={{ y: [0, -3, 0] }}
        transition={{ duration: 3.8, repeat: Infinity, ease: 'easeInOut' }}
      >
        {src && !failed ? (
          <img
            src={src}
            alt={alt}
            referrerPolicy="no-referrer"
            onError={() => setFailed(true)}
            className="h-full w-full rounded-full object-cover"
          />
        ) : fallbackEmoji === '📖' ? (
          <BookOpen className={`${iconSize} text-[#f29cb8]`} aria-label={alt} />
        ) : (
          <Sparkles className={`${iconSize} text-[#f5cf73]`} aria-label={alt} />
        )}
      </motion.div>
    </motion.div>
  );
}
