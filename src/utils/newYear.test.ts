import test from 'node:test';
import assert from 'node:assert/strict';
import {
  calculateNewYearClock,
  calculateFireworkBurstPoints,
  evaluateClockTap,
  toggleLanternReleased,
  appendResolutionWord,
  isFireworkGameComplete,
  isClockGameComplete,
  isLanternGameComplete,
  isCrackerGameComplete,
  isResolutionGameComplete,
  getRangeMoodLabel,
  getStageCameraPose,
  isScrolledToBottom,
  canAdvanceReading,
  formatWhatsAppSummary,
  buildWhatsAppUrl,
  TARGET_YEAR,
} from './newYear';

test('calculateNewYearClock returns countdown before 2027 and elapsed after 2027', () => {
  const before = new Date('2026-12-31T22:59:30');
  const cd = calculateNewYearClock('2027-01-01T00:00:00', before);
  assert.equal(cd.mode, 'countdown');
  assert.equal(cd.days, 0);
  assert.equal(cd.hours, 1);
  assert.equal(cd.minutes, 0);
  assert.equal(cd.seconds, 30);

  const after = new Date('2027-01-02T03:04:05');
  const el = calculateNewYearClock('2027-01-01T00:00:00', after);
  assert.equal(el.mode, 'elapsed');
  assert.equal(el.days, 1);
  assert.equal(el.hours, 3);
  assert.equal(el.minutes, 4);
  assert.equal(el.seconds, 5);
});

test('calculateFireworkBurstPoints scales score by combo multiplier and heart bonus', () => {
  const first = calculateFireworkBurstPoints(false, 0);
  assert.equal(first.points, 10);
  assert.equal(first.multiplier, 1);
  assert.equal(first.nextCombo, 1);

  const combo4 = calculateFireworkBurstPoints(false, 3);
  assert.equal(combo4.multiplier, 2);
  assert.equal(combo4.points, 20);

  const specialHigh = calculateFireworkBurstPoints(true, 7);
  assert.equal(specialHigh.multiplier, 3);
  assert.equal(specialHigh.points, 75);
});

test('evaluateClockTap validates chime sequence step-by-step and catches mistakes', () => {
  const seq = [0, 2, 1];
  const bad = evaluateClockTap(seq, [], 3);
  assert.equal(bad.status, 'mistake');
  assert.deepEqual(bad.nextInput, []);

  const ok1 = evaluateClockTap(seq, [], 0);
  assert.equal(ok1.status, 'continue');
  assert.deepEqual(ok1.nextInput, [0]);

  const ok2 = evaluateClockTap(seq, ok1.nextInput, 2);
  assert.equal(ok2.status, 'continue');

  const ok3 = evaluateClockTap(seq, ok2.nextInput, 1);
  assert.equal(ok3.status, 'round-clear');
  assert.deepEqual(ok3.nextInput, [0, 2, 1]);
});

test('toggleLanternReleased prevents duplicates and tracks released count', () => {
  let released: string[] = [];
  released = toggleLanternReleased(released, 'sehat');
  released = toggleLanternReleased(released, 'sehat');
  released = toggleLanternReleased(released, 'rezeki');
  assert.deepEqual(released, ['sehat', 'rezeki']);
});

test('appendResolutionWord trims empty input and honors max limit', () => {
  let words: string[] = [];
  words = appendResolutionWord(words, '   ', 2);
  assert.deepEqual(words, []);
  words = appendResolutionWord(words, 'Di 2027', 2);
  words = appendResolutionWord(words, 'Halal', 2);
  words = appendResolutionWord(words, 'Selamanya', 2);
  assert.deepEqual(words, ['Di 2027', 'Halal']);
});

test('all 5 game completion gate helpers strictly enforce required progress', () => {
  assert.equal(isFireworkGameComplete(50, false), false);
  assert.equal(isFireworkGameComplete(20, true), false);
  assert.equal(isFireworkGameComplete(30, true), true);

  assert.equal(isClockGameComplete(2), false);
  assert.equal(isClockGameComplete(3), true);

  assert.equal(isLanternGameComplete(3), false);
  assert.equal(isLanternGameComplete(4), true);

  assert.equal(isCrackerGameComplete(4, ''), false);
  assert.equal(isCrackerGameComplete(3, 'Aamiin'), false);
  assert.equal(isCrackerGameComplete(4, 'Aamiin'), true);

  assert.equal(isResolutionGameComplete(4), false);
  assert.equal(isResolutionGameComplete(5), true);
});

test('getStageCameraPose returns smooth bounded parallax transforms', () => {
  const startPose = getStageCameraPose(0, 16);
  const endPose = getStageCameraPose(15, 16);
  assert.ok(startPose.scale >= 1.0 && startPose.scale <= 1.2);
  assert.equal(endPose.glowShift, 100);
});

test('getRangeMoodLabel maps percentage tiers to New Year 2027 phrases', () => {
  assert.match(getRangeMoodLabel(100), /2027/);
  assert.match(getRangeMoodLabel(80), /kembang api/i);
  assert.match(getRangeMoodLabel(20), /malu/i);
});

test('isScrolledToBottom and canAdvanceReading enforce scroll gate cleanly', () => {
  assert.equal(isScrolledToBottom(0, 400, 410, 24), true);
  assert.equal(isScrolledToBottom(0, 400, 900, 24), false);
  assert.equal(isScrolledToBottom(480, 400, 900, 24), true);
  assert.equal(canAdvanceReading(true, false), false);
  assert.equal(canAdvanceReading(false, true), false);
  assert.equal(canAdvanceReading(true, true), true);
});

test('formatWhatsAppSummary includes New Year 2027 theme and all 5 game stats without 15-month copy', () => {
  const summary = formatWhatsAppSummary({
    sliders: {
      gratitude2026: 100,
      distanceFaith2027: 100,
      countdownLonging: 100,
      readyFuture2027: 100,
    },
    memory2026: 'Video call sambil ketawa sampai pagi',
    datePlan2027: 'Nonton kembang api di pantai bareng',
    resolution2027: 'Semoga kita selalu sehat dan segera halal di 2027',
    games: {
      fireworkScore: 180,
      fireworkBestCombo: 6,
      fireworkPlayed: true,
      clockCompletedRounds: 3,
      lanternsReleased: 4,
      crackersOpened: 4,
      crackerMood: 'Aamiin paling kencang 🤲',
      resolutionTheme: 'champagne',
      customResolution: 'Di 2027 Aku Memilih Tomy Selamanya 🎆',
    },
  });

  assert.ok(summary.includes(`Tahun Baru ${TARGET_YEAR}`));
  assert.ok(!/15\s*month/i.test(summary));
  assert.ok(!/15\s*bulan/i.test(summary));
  assert.ok(summary.includes('180 Poin Kilau'));
  assert.ok(summary.includes('3/3 Ronde Selesai'));
  assert.ok(summary.includes('4/4 Lentera Mengudara'));
  assert.ok(summary.includes('Di 2027 Aku Memilih Tomy Selamanya'));

  const url = buildWhatsAppUrl(summary);
  assert.ok(url.startsWith('https://api.whatsapp.com/send?phone=6285122936027&text='));
});
