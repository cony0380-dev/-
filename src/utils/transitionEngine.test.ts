import assert from 'node:assert/strict';
import test from 'node:test';
import {
  calculateArcFee,
  calculateDeadline,
  calculateNhiProgress,
  filterSlang,
  formatEmergencySpeech,
} from './transitionEngine.ts';
import { SLANG_ITEMS } from '../data/transitionGuide.ts';

test('calculateDeadline computes exact due date, urgency, and overdue status', () => {
  const ok = calculateDeadline('2026-09-01', 30, '2026-09-10');
  assert.ok(ok);
  assert.equal(ok.dueDateIso, '2026-10-01');
  assert.equal(ok.daysRemaining, 21);
  assert.equal(ok.isOverdue, false);
  assert.equal(ok.isUrgent, false);

  const overdue = calculateDeadline('2026-09-01', 30, '2026-10-05');
  assert.ok(overdue);
  assert.equal(overdue.daysRemaining, -4);
  assert.equal(overdue.isOverdue, true);
});

test('calculateArcFee handles normal, visa-exempt conversion, and replacement fees', () => {
  assert.deepEqual(
    calculateArcFee({ years: 1, fromVisaExemptOrVisitor: false, isReplacement: false }),
    { baseFee: 1000, conversionFee: 0, replacementFee: 0, totalFee: 1000 }
  );
  assert.deepEqual(
    calculateArcFee({ years: 2, fromVisaExemptOrVisitor: true, isReplacement: false }),
    { baseFee: 2000, conversionFee: 2200, replacementFee: 0, totalFee: 4200 }
  );
  assert.deepEqual(
    calculateArcFee({ years: 3, fromVisaExemptOrVisitor: true, isReplacement: true }),
    { baseFee: 0, conversionFee: 0, replacementFee: 500, totalFee: 500 }
  );
});

test('calculateNhiProgress computes 6-month eligibility date and percentage', () => {
  const mid = calculateNhiProgress('2026-01-01', '2026-04-01');
  assert.ok(mid);
  assert.equal(mid.eligibleDateIso, '2026-07-01');
  assert.equal(mid.isEligible, false);
  assert.ok(mid.pct > 45 && mid.pct < 55);

  const done = calculateNhiProgress('2026-01-01', '2026-07-05');
  assert.ok(done);
  assert.equal(done.isEligible, true);
  assert.equal(done.pct, 100);
});

test('formatEmergencySpeech injects dorm address or falls back safely', () => {
  assert.match(
    formatEmergencySpeech('police', '良善宿舍 302 房'),
    /需要警察幫忙.*良善宿舍 302 房/
  );
  assert.match(
    formatEmergencySpeech('ambulance', '   '),
    /需要救護車.*中原大學/
  );
});

test('filterSlang filters by tag and Thai/Chinese query', () => {
  const lineOnly = filterSlang(SLANG_ITEMS, 'line', '');
  assert.ok(lineOnly.length >= 3);
  assert.ok(lineOnly.every((item) => item.usage_tag === 'line'));

  const thaiMatch = filterSlang(SLANG_ITEMS, 'all', 'สอบผ่าน');
  assert.equal(thaiMatch.length, 1);
  assert.equal(thaiMatch[0].term, '歐趴');
});
