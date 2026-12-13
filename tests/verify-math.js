const assert = require('assert');
const M = require('../js/math-utils.js');
const Q = require('../js/question-bank.js');

// 1. Verify fraction simplification and flexible answer parsing
assert.deepStrictEqual(M.simplifyFraction(12, 18), { num: 2, den: 3 });
assert.deepStrictEqual(M.simplifyFraction(-6, 9), { num: -2, den: 3 });
assert.strictEqual(M.formatFraction(4, 1), '4');
assert.strictEqual(M.formatFraction(15, 40), '3/8');

assert.strictEqual(M.answersMatch('3/8', { num: 3, den: 8 }).matched, true);
assert.strictEqual(M.answersMatch('6/16', { num: 3, den: 8 }).matched, true);
assert.strictEqual(M.answersMatch('0.375', { num: 3, den: 8 }).matched, true);
assert.strictEqual(M.answersMatch('37.5%', { num: 3, den: 8 }).matched, true);
assert.strictEqual(M.answersMatch('33.3%', { num: 1, den: 3 }).matched, true);
assert.strictEqual(M.answersMatch('0.33', { num: 1, den: 3 }).matched, true);
assert.strictEqual(M.answersMatch('-$0.50', { num: -1, den: 2, value: -0.5 }).matched, true);
assert.strictEqual(M.answersMatch('-1/2', { num: -1, den: 2, value: -0.5 }).matched, true);
assert.strictEqual(M.answersMatch('bad-text', { num: 1, den: 2 }).reason, 'invalid');
assert.strictEqual(M.answersMatch('1/0', { num: 1, den: 2 }).reason, 'invalid');
assert.strictEqual(M.answersMatch('0.99', { num: 1, den: 2 }).matched, false);

// 2. Verify 200 randomized question generations per module (800 total)
for (let i = 0; i < 200; i++) {
  [1, 2, 3, 4].forEach((modId) => {
    const qs = Q.generateSet(modId, 5);
    assert.strictEqual(qs.length, 5);
    qs.forEach((q) => {
      Q.verifyQuestion(q);
      if (q.type === 'numeric') {
        const str = q.answer.num !== undefined ? `${q.answer.num}/${q.answer.den}` : String(q.answer.value);
        assert.strictEqual(M.answersMatch(str, q.answer).matched, true, `Self-check failed for ${q.id} with ${str}`);
        const pctStr = `${(q.answer.value * 100).toFixed(2)}%`;
        assert.strictEqual(M.answersMatch(pctStr, q.answer).matched, true, `Percent check failed for ${q.id} with ${pctStr}`);
      }
    });
  });
}

console.log('ALL MATH & QUESTION GENERATOR CHECKS PASSED (800 randomized sets verified)!');
