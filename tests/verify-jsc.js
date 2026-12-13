// Verification script runnable with macOS JavaScriptCore (`jsc`)
var window = this;
var globalThis = this;

load('js/math-utils.js');
load('js/question-bank.js');

function assert(cond, msg) {
  if (!cond) throw new Error('ASSERTION FAILED: ' + msg);
}

var M = window.PQ.Math;
var Q = window.PQ.Questions;

// 1. Fraction & flexible parser tests
var f1 = M.simplifyFraction(12, 18);
assert(f1.num === 2 && f1.den === 3, 'simplifyFraction 12/18');
var f2 = M.simplifyFraction(-6, 9);
assert(f2.num === -2 && f2.den === 3, 'simplifyFraction -6/9');
assert(M.formatFraction(4, 1) === '4', 'formatFraction 4/1');
assert(M.formatFraction(15, 40) === '3/8', 'formatFraction 15/40');

assert(M.answersMatch('3/8', { num: 3, den: 8 }).matched === true, 'match 3/8');
assert(M.answersMatch('6/16', { num: 3, den: 8 }).matched === true, 'match unsimplified 6/16');
assert(M.answersMatch('0.375', { num: 3, den: 8 }).matched === true, 'match 0.375');
assert(M.answersMatch('37.5%', { num: 3, den: 8 }).matched === true, 'match 37.5%');
assert(M.answersMatch('33.3%', { num: 1, den: 3 }).matched === true, 'match 33.3%');
assert(M.answersMatch('0.33', { num: 1, den: 3 }).matched === true, 'match 0.33');
assert(M.answersMatch('-$0.50', { num: -1, den: 2, value: -0.5 }).matched === true, 'match -$0.50');
assert(M.answersMatch('-1/2', { num: -1, den: 2, value: -0.5 }).matched === true, 'match -1/2');
assert(M.answersMatch('bad-text', { num: 1, den: 2 }).reason === 'invalid', 'reject invalid');
assert(M.answersMatch('1/0', { num: 1, den: 2 }).reason === 'invalid', 'reject div by 0');
assert(M.answersMatch('0.99', { num: 1, den: 2 }).matched === false, 'reject wrong');

// 2. Verify 200 randomized question sets per module (both Quiz and MCQ Practice modes)
for (var i = 0; i < 200; i++) {
  [1, 2, 3, 4].forEach(function (modId) {
    var qs = Q.generateSet(modId, 5);
    assert(qs.length === 5, 'generateSet length 5 for mod ' + modId);
    qs.forEach(function (q) {
      Q.verifyQuestion(q);
      if (q.type === 'numeric') {
        var str = q.answer.num !== undefined ? (q.answer.num + '/' + q.answer.den) : String(q.answer.value);
        assert(M.answersMatch(str, q.answer).matched === true, 'Self-check failed for ' + q.id + ' with ' + str);
        var pctStr = (q.answer.value * 100).toFixed(2) + '%';
        if (q.isProbability) {
          assert(M.answersMatch(pctStr, q.answer).matched === true, 'Percent check failed for ' + q.id + ' with ' + pctStr);
        }
      }
    });

    var mcqs = Q.generateSet(modId, 5, { forceMc: true });
    assert(mcqs.length === 5, 'generateSet forceMc length 5 for mod ' + modId);
    mcqs.forEach(function (mq) {
      Q.verifyQuestion(mq);
      assert(mq.type === 'mc', 'Expected MC type in try mode for ' + mq.id);
      assert(mq.options.length === 4, 'Expected 4 MCQ options for ' + mq.id);
      var unique = {};
      mq.options.forEach(function (opt) { unique[opt] = true; });
      assert(Object.keys(unique).length === 4, 'Duplicate MCQ option in ' + mq.id + ': ' + JSON.stringify(mq.options));
    });
  });

  // Verify snappy 5-question practice sessions & <= 15-word rule
  var snap = Q.generateSnappySession(5);
  assert(snap.length === 5, 'snappy session length 5');
  snap.forEach(function (sq) {
    var expWords = sq.shortExplain.trim().split(/\s+/).length;
    var hintWords = sq.hint.trim().split(/\s+/).length;
    var wrongWords = sq.stepAWrong.trim().split(/\s+/).length;
    assert(expWords <= 15, 'Explanation > 15 words (' + expWords + '): ' + sq.shortExplain);
    assert(hintWords <= 15, 'Hint > 15 words (' + hintWords + '): ' + sq.hint);
    assert(wrongWords <= 15, 'stepAWrong > 15 words (' + wrongWords + '): ' + sq.stepAWrong);
    var fracStr = M.formatFraction(sq.answer.num, sq.answer.den);
    assert(M.answersMatch(fracStr, sq.answer).matched === true, 'Snappy fraction self-check failed for ' + sq.id);
  });
}

// 3. Syntax check every JS file by loading them with minimal DOM stubs
var noop = function () {};
var fakeEl = {
  addEventListener: noop,
  classList: { toggle: noop, add: noop, remove: noop },
  setAttribute: noop,
  style: {},
  innerHTML: '',
  textContent: '',
  querySelector: function () { return null; },
  querySelectorAll: function () { return []; }
};
var document = {
  documentElement: { setAttribute: noop },
  getElementById: function () { return fakeEl; },
  addEventListener: noop
};
var localStorage = {
  _d: {},
  getItem: function (k) { return this._d[k] || null; },
  setItem: function (k, v) { this._d[k] = v; }
};

load('js/audio-confetti.js');
load('js/state.js');
load('js/glossary-cheatsheet.js');
load('js/module1.js');
load('js/module2.js');
load('js/module3.js');
load('js/module4.js');
load('js/app.js');

assert(window.PQ.Module1 && window.PQ.Module2 && window.PQ.Module3 && window.PQ.Module4, 'All 4 modules loaded');
assert(window.PQ.State.isModule4Unlocked() === false, 'Mod 4 initially locked');

print('ALL JSC VERIFICATION CHECKS PASSED (4,000 randomized questions + all 9 JS modules loaded cleanly)!');
