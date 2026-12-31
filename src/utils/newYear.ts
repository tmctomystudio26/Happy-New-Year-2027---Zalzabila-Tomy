export interface NewYearClock {
  mode: 'countdown' | 'elapsed';
  days: number;
  hours: number;
  minutes: number;
  seconds: number;
}

export interface CameraPose {
  x: number;
  y: number;
  scale: number;
  rotate: number;
  glowShift: number;
}

export interface NewYearFormState {
  sliders: Record<string, number>;
  memory2026: string;
  datePlan2027: string;
  resolution2027: string;
  games: {
    fireworkScore: number;
    fireworkBestCombo: number;
    fireworkPlayed: boolean;
    clockCompletedRounds: number;
    lanternsReleased: number;
    crackersOpened: number;
    crackerMood: string;
    resolutionTheme: string;
    customResolution: string;
  };
}

export const NEW_YEAR_TARGET_ISO = '2027-01-01T00:00:00';
export const TARGET_YEAR = 2027;
export const NEW_YEAR_DATE_LABEL = 'Malam Tahun Baru · 1 Januari 2027';
export const WHATSAPP_PHONE = '6285122936027';

/**
 * Computes either the live countdown until Jan 1, 2027 00:00:00 local time,
 * or elapsed celebration time once 2027 has arrived.
 */
export function calculateNewYearClock(
  targetIso: string = NEW_YEAR_TARGET_ISO,
  now: Date = new Date()
): NewYearClock {
  const targetMs = new Date(targetIso).getTime();
  const nowMs = now.getTime();
  const diffMs = targetMs - nowMs;
  const mode: 'countdown' | 'elapsed' = diffMs >= 0 ? 'countdown' : 'elapsed';
  const totalSeconds = Math.floor(Math.abs(diffMs) / 1000);

  const days = Math.floor(totalSeconds / 86400);
  const hours = Math.floor((totalSeconds % 86400) / 3600);
  const minutes = Math.floor((totalSeconds % 3600) / 60);
  const seconds = totalSeconds % 60;

  return { mode, days, hours, minutes, seconds };
}

export function getRangeMoodLabel(value: number): string {
  if (value >= 100) return 'Tak terhingga, selamanya milikmu di 2027';
  if (value >= 80) return 'Bersinar terang seperti kembang api malam ini';
  if (value >= 60) return 'Hangat, penuh harap, dan terus bertumbuh';
  if (value >= 40) return 'Pelan tapi pasti makin yakin bersama';
  return 'Masih malu-malu nih ngakuinnya';
}

export function getStageCameraPose(stageIndex: number, totalStages: number): CameraPose {
  const safeTotal = Math.max(1, totalStages - 1);
  const progress = Math.min(1, Math.max(0, stageIndex / safeTotal));
  const wave = Math.sin(progress * Math.PI * 2.1);
  const arc = Math.cos(progress * Math.PI * 1.4);

  return {
    x: Number((wave * 7).toFixed(2)),
    y: Number((arc * -5).toFixed(2)),
    scale: Number((1.025 + Math.sin(progress * Math.PI) * 0.015).toFixed(3)),
    rotate: Number((wave * 0.25).toFixed(2)),
    glowShift: Number((progress * 100).toFixed(1)),
  };
}

/**
 * Pure logic for Game 1: Firework Sky Tapper combo multiplier & scoring.
 */
export function calculateFireworkBurstPoints(
  isHeartSpecial: boolean,
  currentCombo: number
): { points: number; nextCombo: number; multiplier: number } {
  const nextCombo = Math.min(99, Math.max(1, currentCombo + 1));
  const multiplier = nextCombo >= 8 ? 3 : nextCombo >= 4 ? 2 : 1;
  const base = isHeartSpecial ? 25 : 10;
  return {
    points: base * multiplier,
    nextCombo,
    multiplier,
  };
}

/**
 * Pure logic for Game 2: Midnight Chime Match sequence generator & validator.
 */
export const CLOCK_ROUND_SEQUENCES: number[][] = [
  [0, 2, 1],
  [3, 0, 2, 1],
  [1, 3, 0, 2, 3],
];

export function evaluateClockTap(
  sequence: number[],
  currentInput: number[],
  tappedPad: number
): {
  status: 'continue' | 'round-clear' | 'mistake';
  nextInput: number[];
} {
  const expected = sequence[currentInput.length];
  if (tappedPad !== expected) {
    return { status: 'mistake', nextInput: [] };
  }
  const nextInput = [...currentInput, tappedPad];
  if (nextInput.length >= sequence.length) {
    return { status: 'round-clear', nextInput };
  }
  return { status: 'continue', nextInput };
}

/**
 * Pure logic for Game 3: Wish Lanterns release tracking.
 */
export function toggleLanternReleased(releasedIds: string[], lanternId: string): string[] {
  if (releasedIds.includes(lanternId)) return releasedIds;
  return [...releasedIds, lanternId];
}

/**
 * Pure logic for Game 5: Golden Resolution word builder.
 */
export function appendResolutionWord(
  currentWords: string[],
  word: string,
  maxWords = 12
): string[] {
  const trimmed = word.trim();
  if (!trimmed || currentWords.length >= maxWords) return currentWords;
  return [...currentWords, trimmed];
}

export const GAME_TARGETS = {
  fireworkMinScore: 30,
  clockRequiredRounds: 3,
  lanternsRequired: 4,
  crackersRequired: 4,
  resolutionMinWords: 5,
} as const;

export function isFireworkGameComplete(score: number, playedOnce: boolean): boolean {
  return playedOnce && score >= GAME_TARGETS.fireworkMinScore;
}

export function isClockGameComplete(completedRounds: number): boolean {
  return completedRounds >= GAME_TARGETS.clockRequiredRounds;
}

export function isLanternGameComplete(releasedCount: number): boolean {
  return releasedCount >= GAME_TARGETS.lanternsRequired;
}

export function isCrackerGameComplete(openedCount: number, mood: string): boolean {
  return openedCount >= GAME_TARGETS.crackersRequired && mood.trim().length > 0;
}

export function isResolutionGameComplete(wordsCount: number): boolean {
  return wordsCount >= GAME_TARGETS.resolutionMinWords;
}

export function isScrolledToBottom(
  scrollTop: number,
  clientHeight: number,
  scrollHeight: number,
  threshold = 24
): boolean {
  if (scrollHeight <= clientHeight + threshold) return true;
  return scrollTop + clientHeight >= scrollHeight - threshold;
}

export function canAdvanceReading(typingDone: boolean, scrolledToBottom: boolean): boolean {
  return typingDone && scrolledToBottom;
}

export function formatWhatsAppSummary(state: NewYearFormState): string {
  const sliderLabels: Array<{ key: string; label: string }> = [
    { key: 'gratitude2026', label: 'Bahagia & bersyukur menutup 2026 bareng' },
    { key: 'distanceFaith2027', label: 'Yakin kalahkan jarak Jawa–Sulawesi di 2027' },
    { key: 'countdownLonging', label: 'Rindu nonton kembang api tepat di sampingmu' },
    { key: 'readyFuture2027', label: 'Siap melangkah lebih serius menuju halal 2027' },
  ];

  const lines: string[] = [
    `Selamat Tahun Baru ${TARGET_YEAR} Sayangku, Ini Jawaban & Harapanku Untuk Kita Berdua 🎆💗`,
    '',
  ];

  for (const item of sliderLabels) {
    const val = state.sliders[item.key] ?? 90;
    lines.push(`• ${item.label}: ${val}%`);
  }

  lines.push('');
  lines.push(`• Kenangan terbaik 2026: ${state.memory2026.trim() || '(Belum diisi)'}`);
  lines.push(`• Rencana kencan pertama 2027: ${state.datePlan2027.trim() || '(Belum diisi)'}`);
  lines.push(`• Doa & resolusi 2027: ${state.resolution2027.trim() || '(Belum diisi)'}`);
  lines.push('');
  lines.push(`🎆 *Hasil 5 Game Tahun Baru ${TARGET_YEAR}:*`);
  lines.push(
    `1. Pecahkan Kembang Api 2027: ${state.games.fireworkScore} Poin Kilau (Combo terbaik x${Math.max(1, state.games.fireworkBestCombo)})`
  );
  lines.push(
    `2. Hitung Mundur Jam Tengah Malam: ${state.games.clockCompletedRounds}/3 Ronde Selesai`
  );
  lines.push(
    `3. Terbangkan Lentera Harapan: ${state.games.lanternsReleased}/4 Lentera Mengudara`
  );
  lines.push(
    `4. Kejutan Amplop Emas 2027: ${state.games.crackersOpened}/4 Terbuka (${state.games.crackerMood || 'Siap menyambut 2027'})`
  );
  lines.push(
    `5. Resolusi Emas Billa: "${state.games.customResolution.trim() || 'Di 2027 Aku Memilih Tomy Selamanya 🎆'}"`
  );

  return lines.join('\n');
}

export function buildWhatsAppUrl(summaryText: string): string {
  return `https://api.whatsapp.com/send?phone=${WHATSAPP_PHONE}&text=${encodeURIComponent(summaryText)}`;
}
