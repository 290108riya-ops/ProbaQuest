// Verify redesigned Home + Practice flow in JavaScriptCore
var window = this;
var globalThis = this;

var noop = function () {};
function makeEl(tag) {
  return {
    tagName: tag || 'DIV',
    innerHTML: '',
    textContent: '',
    value: '',
    style: {},
    classList: { toggle: noop, add: noop, remove: noop },
    setAttribute: noop,
    addEventListener: noop,
    querySelector: function () { return makeEl('DIV'); },
    querySelectorAll: function () { return []; }
  };
}

var mainEl = makeEl('MAIN');
var document = {
  documentElement: { setAttribute: noop },
  body: { contains: function () { return true; } },
  getElementById: function (id) { return id === 'main-content' ? mainEl : makeEl(); },
  addEventListener: noop
};
var localStorage = {
  _d: {},
  getItem: function (k) { return this._d[k] || null; },
  setItem: function (k, v) { this._d[k] = v; }
};
var scrollTo = noop;

load('js/math-utils.js');
load('js/audio-confetti.js');
load('js/state.js');
load('js/question-bank.js');
load('js/app.js');

function assert(cond, msg) {
  if (!cond) throw new Error('E2E ASSERTION FAILED: ' + msg);
}

window.PQ.App.navigate('home');
assert(mainEl.innerHTML.indexOf('Spot it: Independent or Dependent?') !== -1, 'Objective 1 shown');
assert(mainEl.innerHTML.indexOf('Pick the right formula.') !== -1, 'Objective 2 shown');
assert(mainEl.innerHTML.indexOf('Calculate the answer as a fraction.') !== -1, 'Objective 3 shown');
assert(mainEl.innerHTML.indexOf('WITH replacement = Independent.') !== -1, 'Lesson 1 shown');
assert(mainEl.innerHTML.indexOf('WITHOUT replacement = Dependent.') !== -1, 'Lesson 2 shown');
assert(mainEl.innerHTML.indexOf('Separate things (die + coin) = Independent.') !== -1, 'Lesson 3 shown');

window.PQ.App.navigate('practice');
assert(mainEl.innerHTML.indexOf('Step A') !== -1, 'Practice Step A shown');
assert(mainEl.innerHTML.indexOf('Independent') !== -1 && mainEl.innerHTML.indexOf('Dependent') !== -1, 'Step A buttons shown');

print('ALL REDESIGNED UI FLOW CHECKS PASSED!');
