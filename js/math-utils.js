/**
 * js/math-utils.js
 * Exact fraction arithmetic, flexible probability/number answer parsing,
 * and randomization helpers. Works in both browser (window.PQ.Math) and Node tests.
 */
(function (root) {
  'use strict';

  function gcd(a, b) {
    a = Math.abs(Math.round(a));
    b = Math.abs(Math.round(b));
    while (b !== 0) {
      var t = b;
      b = a % b;
      a = t;
    }
    return a || 1;
  }

  function simplifyFraction(num, den) {
    if (den === 0) return { num: NaN, den: NaN };
    if (num === 0) return { num: 0, den: 1 };
    var sign = (num < 0) !== (den < 0) ? -1 : 1;
    var a = Math.abs(num);
    var b = Math.abs(den);
    var g = gcd(a, b);
    return { num: sign * (a / g), den: b / g };
  }

  function formatFraction(num, den) {
    var s = simplifyFraction(num, den);
    if (s.den === 1) return String(s.num);
    return s.num + '/' + s.den;
  }

  function formatPercent(val, decimals) {
    var d = typeof decimals === 'number' ? decimals : 1;
    return (val * 100).toFixed(d).replace(/\.0+$/, '') + '%';
  }

  /**
   * Parses user answer strings such as:
   * - Fractions: "3/8", "-1/2", " 4 / 10 "
   * - Percentages: "37.5%", "25 %", "-10%"
   * - Decimals / Integers: "0.375", ".5", "-1.25", "$2.50", "-$0.5"
   */
  function parseNumericInput(raw) {
    if (raw === null || raw === undefined) {
      return { valid: false, value: NaN, isFraction: false };
    }
    var s = String(raw).trim().replace(/\$/g, '').replace(/,/g, '');
    if (!s) return { valid: false, value: NaN, isFraction: false };

    // Percentage
    if (s.endsWith('%')) {
      var inner = s.slice(0, -1).trim();
      if (!/^[+-]?(\d+(\.\d+)?|\.\d+)$/.test(inner)) {
        return { valid: false, value: NaN, isFraction: false };
      }
      var pctVal = parseFloat(inner) / 100;
      return { valid: Number.isFinite(pctVal), value: pctVal, isFraction: false, isPercent: true };
    }

    // Fraction
    if (s.indexOf('/') !== -1) {
      var parts = s.split('/');
      if (parts.length !== 2) return { valid: false, value: NaN, isFraction: false };
      var nStr = parts[0].trim();
      var dStr = parts[1].trim();
      if (!/^[+-]?\d+$/.test(nStr) || !/^[+-]?\d+$/.test(dStr)) {
        return { valid: false, value: NaN, isFraction: false };
      }
      var num = parseInt(nStr, 10);
      var den = parseInt(dStr, 10);
      if (den === 0) return { valid: false, value: NaN, isFraction: false };
      var simp = simplifyFraction(num, den);
      return {
        valid: true,
        value: simp.num / simp.den,
        isFraction: true,
        num: simp.num,
        den: simp.den
      };
    }

    // Decimal or integer
    if (!/^[+-]?(\d+(\.\d+)?|\.\d+)$/.test(s)) {
      return { valid: false, value: NaN, isFraction: false };
    }
    var val = parseFloat(s);
    return { valid: Number.isFinite(val), value: val, isFraction: false };
  }

  /**
   * Checks if user input matches expected numeric/fraction answer.
   * expected can be a number OR { num, den } OR { value, num?, den?, tolerance? }.
   */
  function answersMatch(rawInput, expected) {
    var parsed = parseNumericInput(rawInput);
    if (!parsed.valid) return { matched: false, parsed: parsed, reason: 'invalid' };

    var targetVal;
    var targetNum = null;
    var targetDen = null;
    var customTol = null;

    if (typeof expected === 'number') {
      targetVal = expected;
    } else if (expected && typeof expected === 'object') {
      if (typeof expected.num === 'number' && typeof expected.den === 'number') {
        var simp = simplifyFraction(expected.num, expected.den);
        targetNum = simp.num;
        targetDen = simp.den;
        targetVal = targetNum / targetDen;
      } else {
        targetVal = expected.value;
      }
      if (typeof expected.tolerance === 'number') {
        customTol = expected.tolerance;
      }
    } else {
      return { matched: false, parsed: parsed, reason: 'bad_expected' };
    }

    // Exact fraction match
    if (parsed.isFraction && targetNum !== null) {
      if (parsed.num === targetNum && parsed.den === targetDen) {
        return { matched: true, parsed: parsed };
      }
    }

    var diff = Math.abs(parsed.value - targetVal);
    var tol = customTol !== null
      ? customTol
      : (targetVal === 0
          ? 0.002
          : Math.min(0.006, Math.max(0.0006, Math.abs(targetVal) * 0.025)));

    // Allow 2-decimal rounded answers (e.g. 0.33 or 33% for 1/3, or 0.14 for 1/7)
    if (customTol === null && Math.abs(targetVal) >= 0.05 && Math.abs(targetVal) <= 1) {
      tol = Math.max(tol, 0.0055);
    }

    return { matched: diff <= tol, parsed: parsed };
  }

  function randInt(min, max) {
    return Math.floor(Math.random() * (max - min + 1)) + min;
  }

  function pickRandom(arr) {
    return arr[Math.floor(Math.random() * arr.length)];
  }

  function shuffle(arr) {
    var copy = arr.slice();
    for (var i = copy.length - 1; i > 0; i--) {
      var j = Math.floor(Math.random() * (i + 1));
      var tmp = copy[i];
      copy[i] = copy[j];
      copy[j] = tmp;
    }
    return copy;
  }

  var api = {
    gcd: gcd,
    simplifyFraction: simplifyFraction,
    formatFraction: formatFraction,
    formatPercent: formatPercent,
    parseNumericInput: parseNumericInput,
    answersMatch: answersMatch,
    randInt: randInt,
    pickRandom: pickRandom,
    shuffle: shuffle
  };

  if (typeof module !== 'undefined' && module.exports) {
    module.exports = api;
  } else {
    root.PQ = root.PQ || {};
    root.PQ.Math = api;
  }
})(typeof window !== 'undefined' ? window : globalThis);
