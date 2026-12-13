/**
 * js/question-bank.js
 * Randomized, mathematically verified question generators for Modules 1-4,
 * plus the shared interactive Try It & Mastery Quiz UI runner.
 */
(function (root) {
  'use strict';

  var M = (typeof module !== 'undefined' && module.exports)
    ? require('./math-utils.js')
    : root.PQ.Math;

  function verifyQuestion(q) {
    if (!q || !q.prompt || !q.explanation || !q.hint) {
      throw new Error('Question missing required fields');
    }
    if (q.type === 'mc') {
      if (!Array.isArray(q.options) || q.options.length < 2 || q.correctIndex < 0 || q.correctIndex >= q.options.length) {
        throw new Error('Invalid MC question: ' + q.id);
      }
    } else if (q.type === 'numeric') {
      if (!q.answer || typeof q.answer.value !== 'number' || !Number.isFinite(q.answer.value)) {
        throw new Error('Invalid numeric answer: ' + q.id);
      }
      if (q.isProbability && (q.answer.value < 0 || q.answer.value > 1)) {
        throw new Error('Probability out of [0,1]: ' + q.id + ' -> ' + q.answer.value);
      }
    }
    return q;
  }

  /* ========================================================================
     MODULE 1 GENERATORS: Independent & Dependent Events
     ======================================================================== */
  function genM1WithReplacement() {
    var r = M.randInt(2, 5);
    var b = M.randInt(2, 5);
    var total = r + b;
    var same = M.randInt(0, 1) === 0;
    var num, den, targetDesc, step2;
    if (same) {
      num = r * r;
      den = total * total;
      targetDesc = 'both marbles are Red';
      step2 = 'P(Red) × P(Red) = (' + r + '/' + total + ') × (' + r + '/' + total + ') = ' + num + '/' + den;
    } else {
      num = r * b;
      den = total * total;
      targetDesc = 'the 1st marble is Red and the 2nd marble is Blue';
      step2 = 'P(Red) × P(Blue) = (' + r + '/' + total + ') × (' + b + '/' + total + ') = ' + num + '/' + den;
    }
    var simp = M.simplifyFraction(num, den);
    var d1 = M.simplifyFraction(same ? r * (r - 1) : r * b, total * (total - 1));
    var d2 = M.simplifyFraction(r, total);
    var d3 = M.simplifyFraction(den - num, den);
    return verifyQuestion({
      id: 'm1-wr-' + r + '-' + b + '-' + (same ? 's' : 'd'),
      module: 1,
      type: 'numeric',
      isProbability: true,
      prompt: 'A bag holds ' + r + ' Red and ' + b + ' Blue marbles (' + total + ' total). You draw 1 marble, PUT IT BACK, and draw a 2nd marble. What is the probability that ' + targetDesc + '?',
      answer: { num: simp.num, den: simp.den, value: simp.num / simp.den },
      distractors: [
        { num: d1.num, den: d1.den, value: d1.num / d1.den },
        { num: d2.num, den: d2.den, value: d2.num / d2.den },
        { num: d3.num, den: d3.den, value: d3.num / d3.den }
      ],
      displayAnswer: M.formatFraction(simp.num, simp.den) + ' (' + M.formatPercent(simp.num / simp.den, 1) + ')',
      hint: 'Because you put the first marble back (with replacement), the events are independent and the total stays ' + total + '.',
      explanation: [
        '1. Since you replace the marble, the two draws are <strong>independent</strong>.',
        '2. Total marbles = ' + r + ' + ' + b + ' = ' + total + '.',
        '3. ' + step2 + '.',
        '4. Simplified: <strong>' + M.formatFraction(simp.num, simp.den) + '</strong> (≈ ' + M.formatPercent(simp.num / simp.den, 1) + ').'
      ].join('<br>')
    });
  }

  function genM1WithoutReplacement() {
    var r = M.randInt(3, 6);
    var b = M.randInt(2, 5);
    var total = r + b;
    var sameRed = M.randInt(0, 1) === 0;
    var num, den, targetDesc, p2Text;
    if (sameRed) {
      num = r * (r - 1);
      den = total * (total - 1);
      targetDesc = 'both marbles are Red';
      p2Text = 'After taking 1 Red, ' + (r - 1) + ' Red remain out of ' + (total - 1) + ' marbles: P(2nd Red | 1st Red) = ' + (r - 1) + '/' + (total - 1);
    } else {
      num = r * b;
      den = total * (total - 1);
      targetDesc = 'the 1st is Red and the 2nd is Blue';
      p2Text = 'After taking 1 Red, all ' + b + ' Blue remain out of ' + (total - 1) + ' marbles: P(2nd Blue | 1st Red) = ' + b + '/' + (total - 1);
    }
    var simp = M.simplifyFraction(num, den);
    var d1 = M.simplifyFraction(sameRed ? r * r : r * b, total * total);
    var d2 = M.simplifyFraction(r, total);
    var d3 = M.simplifyFraction(sameRed ? (r - 1) : b, total - 1);
    return verifyQuestion({
      id: 'm1-wor-' + r + '-' + b,
      module: 1,
      type: 'numeric',
      isProbability: true,
      prompt: 'A jar has ' + r + ' Red and ' + b + ' Blue marbles. You draw 2 marbles WITHOUT replacement. What is the probability that ' + targetDesc + '?',
      answer: { num: simp.num, den: simp.den, value: simp.num / simp.den },
      distractors: [
        { num: d1.num, den: d1.den, value: d1.num / d1.den },
        { num: d2.num, den: d2.den, value: d2.num / d2.den },
        { num: d3.num, den: d3.den, value: d3.num / d3.den }
      ],
      displayAnswer: M.formatFraction(simp.num, simp.den) + ' (' + M.formatPercent(simp.num / simp.den, 1) + ')',
      hint: 'Without replacement means the events are dependent! The denominator drops from ' + total + ' to ' + (total - 1) + ' on the 2nd draw.',
      explanation: [
        '1. Without replacement = <strong>dependent events</strong>: P(A and B) = P(A) × P(B|A).',
        '2. P(1st Red) = ' + r + '/' + total + '.',
        '3. ' + p2Text + '.',
        '4. Multiply: (' + r + '/' + total + ') × (' + (sameRed ? (r - 1) : b) + '/' + (total - 1) + ') = ' + num + '/' + den + ' = <strong>' + M.formatFraction(simp.num, simp.den) + '</strong>.'
      ].join('<br>')
    });
  }

  function genM1DieAndCoin() {
    var threshold = M.pickRandom([3, 4, 5]);
    var favDie = 7 - threshold; // outcomes >= threshold on 6-sided die
    var coinSide = M.pickRandom(['Heads', 'Tails']);
    var num = favDie * 1;
    var den = 6 * 2;
    var simp = M.simplifyFraction(num, den);
    var d1 = M.simplifyFraction(favDie, 6);
    var d2 = M.simplifyFraction(1, 12);
    var d3 = M.simplifyFraction(6 - favDie, 12);
    return verifyQuestion({
      id: 'm1-dc-' + threshold,
      module: 1,
      type: 'numeric',
      isProbability: true,
      prompt: 'You roll a fair 6-sided die and flip a fair coin. What is the probability of rolling ' + threshold + ' or higher AND getting ' + coinSide + '?',
      answer: { num: simp.num, den: simp.den, value: simp.num / simp.den },
      distractors: [
        { num: d1.num, den: d1.den, value: d1.num / d1.den },
        { num: d2.num, den: d2.den, value: d2.num / d2.den },
        { num: d3.num, den: d3.den, value: d3.num / d3.den }
      ],
      displayAnswer: M.formatFraction(simp.num, simp.den) + ' (' + M.formatPercent(simp.num / simp.den, 1) + ')',
      hint: 'A die roll and a coin flip do not affect each other—multiply P(die ≥ ' + threshold + ') by P(' + coinSide + ').',
      explanation: [
        '1. Rolling a die and flipping a coin are <strong>independent</strong>.',
        '2. Numbers ≥ ' + threshold + ' on a 6-sided die: ' + favDie + ' outcomes out of 6 → P(die ≥ ' + threshold + ') = ' + favDie + '/6.',
        '3. P(' + coinSide + ') = 1/2.',
        '4. P(both) = (' + favDie + '/6) × (1/2) = ' + num + '/' + den + ' = <strong>' + M.formatFraction(simp.num, simp.den) + '</strong>.'
      ].join('<br>')
    });
  }

  function genM1Cards() {
    var scenarios = [
      {
        desc: 'both cards are Aces',
        num: 4 * 3,
        den: 52 * 51,
        step: 'P(1st Ace) = 4/52, then 3 Aces remain in 51 cards → P(2nd Ace | 1st Ace) = 3/51.'
      },
      {
        desc: 'both cards are Hearts',
        num: 13 * 12,
        den: 52 * 51,
        step: 'P(1st Heart) = 13/52, then 12 Hearts remain in 51 cards → P(2nd Heart | 1st Heart) = 12/51.'
      },
      {
        desc: 'the 1st card is a King and the 2nd card is a Queen',
        num: 4 * 4,
        den: 52 * 51,
        step: 'P(1st King) = 4/52, then all 4 Queens remain in 51 cards → P(2nd Queen | 1st King) = 4/51.'
      }
    ];
    var sc = M.pickRandom(scenarios);
    var simp = M.simplifyFraction(sc.num, sc.den);
    var d1 = M.simplifyFraction(sc.num === 156 ? 169 : 16, 52 * 52);
    var d2 = M.simplifyFraction(sc.num === 156 ? 13 : 4, 52);
    var d3 = M.simplifyFraction(sc.num === 156 ? 12 : 3, 51);
    return verifyQuestion({
      id: 'm1-card-' + sc.num,
      module: 1,
      type: 'numeric',
      isProbability: true,
      prompt: 'Two cards are dealt from a standard 52-card deck WITHOUT replacement. What is the probability that ' + sc.desc + '?',
      answer: { num: simp.num, den: simp.den, value: simp.num / simp.den },
      distractors: [
        { num: d1.num, den: d1.den, value: d1.num / d1.den },
        { num: d2.num, den: d2.den, value: d2.num / d2.den },
        { num: d3.num, den: d3.den, value: d3.num / d3.den }
      ],
      displayAnswer: M.formatFraction(simp.num, simp.den) + ' (' + M.formatPercent(simp.num / simp.den, 2) + ')',
      hint: 'Dealing without replacement means the deck shrinks from 52 cards to 51 cards for the 2nd card.',
      explanation: [
        '1. Standard deck = 52 cards (4 of each rank, 13 of each suit).',
        '2. ' + sc.step,
        '3. Multiply and simplify: ' + sc.num + '/' + sc.den + ' = <strong>' + M.formatFraction(simp.num, simp.den) + '</strong> (≈ ' + M.formatPercent(simp.num / simp.den, 2) + ').'
      ].join('<br>')
    });
  }

  function genM1ConceptMC() {
    var bank = [
      {
        prompt: 'Which pair of events is DEPENDENT?',
        options: [
          'Flipping Heads on a coin, then rolling a 4 on a die',
          'Drawing a Red marble, keeping it out, and drawing a second marble',
          'Spinning a prize wheel twice in a row',
          'Drawing a card, putting it back, shuffling, and drawing again'
        ],
        correctIndex: 1,
        hint: 'Ask: Does the first outcome change the probabilities for the second outcome?',
        explanation: 'Keeping the first marble out changes both the number of marbles left and the color counts, so the second draw depends on the first.'
      },
      {
        prompt: 'You flip a fair coin 4 times and get Heads every time. What is the probability of Heads on the 5th flip?',
        options: ['1/32', '1/2', '5/6', '0'],
        correctIndex: 1,
        hint: 'Coins have no memory! Each flip is independent.',
        explanation: 'Coin flips are independent. Past outcomes do not affect future flips, so P(Heads on 5th flip) = 1/2.'
      },
      {
        prompt: 'When two events A and B are DEPENDENT, which formula gives P(A and B)?',
        options: [
          'P(A) + P(B)',
          'P(A) × P(B)',
          'P(A) × P(B | A)',
          'P(A) / P(B)'
        ],
        correctIndex: 2,
        hint: 'You must update the probability of B given that A already happened.',
        explanation: 'For dependent events, P(A and B) = P(A) × P(B | A), where P(B | A) is the probability of B given A occurred.'
      }
    ];
    var pick = M.pickRandom(bank);
    return verifyQuestion(Object.assign({ id: 'm1-mc-' + pick.correctIndex, module: 1, type: 'mc' }, pick));
  }

  /* ========================================================================
     MODULE 2 GENERATORS: Conditional Probability & Bayes' Theorem
     ======================================================================== */
  function genM2TableConditional() {
    var aAndB = M.randInt(8, 24);
    var notAAndB = M.randInt(6, 20);
    var aAndNotB = M.randInt(5, 18);
    var totalB = aAndB + notAAndB;
    var simp = M.simplifyFraction(aAndB, totalB);
    var d1 = M.simplifyFraction(aAndB, aAndB + aAndNotB);
    var d2 = M.simplifyFraction(aAndB, aAndB + notAAndB + aAndNotB);
    var d3 = M.simplifyFraction(notAAndB, totalB);
    return verifyQuestion({
      id: 'm2-tbl-' + aAndB + '-' + notAAndB,
      module: 2,
      type: 'numeric',
      isProbability: true,
      prompt: 'In a school club of students: ' + aAndB + ' play Robotics AND Chess, ' + notAAndB + ' play Chess ONLY, and ' + aAndNotB + ' play Robotics ONLY. Given that a randomly chosen student plays Chess, what is the probability they also play Robotics?',
      answer: { num: simp.num, den: simp.den, value: simp.num / simp.den },
      distractors: [
        { num: d1.num, den: d1.den, value: d1.num / d1.den },
        { num: d2.num, den: d2.den, value: d2.num / d2.den },
        { num: d3.num, den: d3.den, value: d3.num / d3.den }
      ],
      displayAnswer: M.formatFraction(simp.num, simp.den) + ' (' + M.formatPercent(simp.num / simp.den, 1) + ')',
      hint: '"Given that they play Chess" shrinks our universe to ONLY the students who play Chess (' + aAndB + ' + ' + notAAndB + ').',
      explanation: [
        '1. Use conditional probability: P(Robotics | Chess) = n(Robotics and Chess) / n(Chess).',
        '2. Total Chess players = ' + aAndB + ' + ' + notAAndB + ' = ' + totalB + '.',
        '3. Students in both = ' + aAndB + '.',
        '4. P(Robotics | Chess) = ' + aAndB + '/' + totalB + ' = <strong>' + M.formatFraction(simp.num, simp.den) + '</strong>.'
      ].join('<br>')
    });
  }

  function genM2BayesFactory() {
    // Two machines produce 1000 items (clean integer counts!)
    var shareA = M.pickRandom([40, 50, 60, 70]);
    var shareB = 100 - shareA;
    var defA = M.pickRandom([2, 4, 5]);
    var defB = M.pickRandom([5, 6, 8, 10]);
    if (defA === defB) defB += 3;

    // Out of 10,000 items:
    var countDefA = shareA * defA; // (shareA/100)*(defA/100)*10000
    var countDefB = shareB * defB;
    var totalDef = countDefA + countDefB;
    var simp = M.simplifyFraction(countDefA, totalDef);
    var d1 = M.simplifyFraction(shareA, 100);
    var d2 = M.simplifyFraction(defA, 100);
    var d3 = M.simplifyFraction(countDefB, totalDef);

    return verifyQuestion({
      id: 'm2-fac-' + shareA + '-' + defA + '-' + defB,
      module: 2,
      type: 'numeric',
      isProbability: true,
      prompt: 'A factory uses two machines: Machine A makes ' + shareA + '% of all bolts (' + defA + '% defective) and Machine B makes ' + shareB + '% (' + defB + '% defective). You pick a random bolt and it is DEFECTIVE. What is the probability it came from Machine A?',
      answer: { num: simp.num, den: simp.den, value: simp.num / simp.den },
      distractors: [
        { num: d1.num, den: d1.den, value: d1.num / d1.den },
        { num: d2.num, den: d2.den, value: d2.num / d2.den },
        { num: d3.num, den: d3.den, value: d3.num / d3.den }
      ],
      displayAnswer: M.formatFraction(simp.num, simp.den) + ' (' + M.formatPercent(simp.num / simp.den, 1) + ')',
      hint: 'Imagine 10,000 bolts (or multiply prior × defect rate for each machine), then divide Machine A\'s defectives by ALL defectives.',
      explanation: [
        '1. Let\'s use 10,000 bolts as natural frequencies:',
        '   • Machine A makes ' + (shareA * 100) + ' bolts → ' + defA + '% defective = <strong>' + countDefA + '</strong> defective bolts.',
        '   • Machine B makes ' + (shareB * 100) + ' bolts → ' + defB + '% defective = <strong>' + countDefB + '</strong> defective bolts.',
        '2. Total defective bolts = ' + countDefA + ' + ' + countDefB + ' = ' + totalDef + '.',
        '3. P(A | Defective) = ' + countDefA + '/' + totalDef + ' = <strong>' + M.formatFraction(simp.num, simp.den) + '</strong> (' + M.formatPercent(simp.num / simp.den, 1) + ').'
      ].join('<br>')
    });
  }

  function genM2BayesMedical() {
    var prevPct = M.pickRandom([1, 2, 5]);
    var sensPct = M.pickRandom([80, 90, 95]);
    var fprPct = M.pickRandom([5, 10]);

    // Natural frequency out of 1000 people:
    var sick = prevPct * 10;
    var healthy = 1000 - sick;
    var tp = (sick * sensPct) / 100;
    var fp = (healthy * fprPct) / 100;
    // Ensure integers by scaling to 10,000 if needed:
    var scale = (Number.isInteger(tp) && Number.isInteger(fp)) ? 1 : 10;
    var tpInt = Math.round(tp * scale);
    var fpInt = Math.round(fp * scale);
    var totPos = tpInt + fpInt;
    var simp = M.simplifyFraction(tpInt, totPos);
    var d1 = M.simplifyFraction(sensPct, 100);
    var d2 = M.simplifyFraction(prevPct, 100);
    var d3 = M.simplifyFraction(fpInt, totPos);

    return verifyQuestion({
      id: 'm2-med-' + prevPct + '-' + sensPct + '-' + fprPct,
      module: 2,
      type: 'numeric',
      isProbability: true,
      prompt: 'A rare virus affects ' + prevPct + '% of a population. A test has ' + sensPct + '% sensitivity (true positive rate) and a ' + fprPct + '% false-positive rate. If a person tests POSITIVE, what is the probability they actually have the virus?',
      answer: { num: simp.num, den: simp.den, value: simp.num / simp.den },
      distractors: [
        { num: d1.num, den: d1.den, value: d1.num / d1.den },
        { num: d2.num, den: d2.den, value: d2.num / d2.den },
        { num: d3.num, den: d3.den, value: d3.num / d3.den }
      ],
      displayAnswer: M.formatFraction(simp.num, simp.den) + ' (' + M.formatPercent(simp.num / simp.den, 1) + ')',
      hint: 'Even with high sensitivity, most positive tests can be false positives when the disease is rare! Compute P(Virus ∩ +) / [P(Virus ∩ +) + P(Healthy ∩ +)].',
      explanation: [
        '1. Use ' + (1000 * scale).toLocaleString() + ' people:',
        '   • Infected: ' + (sick * scale) + ' people → ' + sensPct + '% test positive = <strong>' + tpInt + '</strong> True Positives.',
        '   • Healthy: ' + (healthy * scale) + ' people → ' + fprPct + '% test positive = <strong>' + fpInt + '</strong> False Positives.',
        '2. Total positive tests = ' + tpInt + ' + ' + fpInt + ' = ' + totPos + '.',
        '3. P(Virus | +) = ' + tpInt + '/' + totPos + ' = <strong>' + M.formatFraction(simp.num, simp.den) + '</strong> (' + M.formatPercent(simp.num / simp.den, 1) + ').'
      ].join('<br>')
    });
  }

  function genM2BayesConceptMC() {
    var bank = [
      {
        prompt: 'In Bayes\' Theorem, what do we call P(Hypothesis) BEFORE observing any new evidence?',
        options: ['Posterior probability', 'Prior probability', 'False positive rate', 'Sample space'],
        correctIndex: 1,
        hint: 'Think of the word meaning "before".',
        explanation: 'The <strong>prior probability</strong> is your initial belief before new evidence arrives. After updating with evidence, it becomes the <strong>posterior probability</strong>.'
      },
      {
        prompt: 'Why can a 95%-accurate test for a 1%-rare condition still mean a positive result is under 20% likely to be true?',
        options: [
          'Because 95% + 1% is less than 100%',
          'Because the healthy group is huge (99%), generating many false positives',
          'Because sensitivity and specificity are independent',
          'Because Bayes\' theorem only works for coins'
        ],
        correctIndex: 1,
        hint: 'Compare the size of the healthy group (990 out of 1000) to the sick group (10 out of 1000).',
        explanation: 'This is the <strong>base-rate effect</strong>: even a small false-positive rate applied to the massive 99% healthy population creates many false alarms compared to true positives.'
      }
    ];
    var pick = M.pickRandom(bank);
    return verifyQuestion(Object.assign({ id: 'm2-mc-' + pick.correctIndex, module: 2, type: 'mc' }, pick));
  }

  /* ========================================================================
     MODULE 3 GENERATORS: Expected Value & Fair Games
     ======================================================================== */
  function genM3DieGame() {
    var cost = M.pickRandom([2, 3, 4]);
    var winSideCount = M.pickRandom([1, 2]); // e.g., roll a 6 (1/6) or roll 5 or 6 (2/6)
    var prize = M.pickRandom([6, 9, 12, 15]);
    // E(net) = (winSideCount / 6) * prize - cost
    var num = winSideCount * prize - cost * 6;
    var den = 6;
    var simp = M.simplifyFraction(num, den);
    var grossSimp = M.simplifyFraction(winSideCount * prize, 6);
    var d2Simp = M.simplifyFraction(winSideCount * prize + cost * 6, 6);
    var d3Simp = M.simplifyFraction(-num === 0 ? 6 : -num, den);
    var condText = winSideCount === 1 ? 'a 6' : 'a 5 or 6';
    return verifyQuestion({
      id: 'm3-die-' + cost + '-' + prize + '-' + winSideCount,
      module: 3,
      type: 'numeric',
      isProbability: false,
      isDollar: true,
      prompt: 'You pay $' + cost + ' to roll a fair 6-sided die. If you roll ' + condText + ', you receive $' + prize + ' (gross payout); otherwise you receive $0. What is your expected NET value E(X) per play in dollars?',
      answer: { num: simp.num, den: simp.den, value: simp.num / simp.den, tolerance: 0.02 },
      distractors: [
        { num: grossSimp.num, den: grossSimp.den, value: grossSimp.num / grossSimp.den },
        { num: d2Simp.num, den: d2Simp.den, value: d2Simp.num / d2Simp.den },
        { num: d3Simp.num, den: d3Simp.den, value: d3Simp.num / d3Simp.den }
      ],
      displayAnswer: '$' + (simp.num / simp.den).toFixed(2) + ' (' + M.formatFraction(simp.num, simp.den) + ')',
      hint: 'Don\'t forget to subtract the $' + cost + ' ticket cost! Either subtract it from each outcome or compute E(payout) − cost.',
      explanation: [
        '1. Expected gross payout = (' + winSideCount + '/6) × $' + prize + ' = $' + ((winSideCount * prize) / 6).toFixed(2) + '.',
        '2. Subtract ticket cost: E(net) = $' + ((winSideCount * prize) / 6).toFixed(2) + ' − $' + cost + ' = <strong>$' + (simp.num / simp.den).toFixed(2) + '</strong> (' + M.formatFraction(simp.num, simp.den) + ').',
        '3. Since E(X) ' + (simp.num > 0 ? '> 0, this game is advantageous!' : simp.num === 0 ? '= 0, this game is fair!' : '< 0, this game favors the house!')
      ].join('<br>')
    });
  }

  function genM3FairTicket() {
    var den = M.pickRandom([4, 5, 8, 10]);
    var num = M.randInt(1, Math.min(3, den - 1));
    var prize = den * M.randInt(2, 4);
    var fairCostNum = num * prize;
    var fairCost = fairCostNum / den; // guaranteed integer!
    return verifyQuestion({
      id: 'm3-fair-' + num + '-' + den + '-' + prize,
      module: 3,
      type: 'numeric',
      isProbability: false,
      isDollar: true,
      prompt: 'A carnival wheel has ' + den + ' equal sections. ' + num + ' of them pay a $' + prize + ' prize, and the rest pay $0. What ticket price (in dollars) makes this a FAIR game (E = 0)?',
      answer: { num: fairCost, den: 1, value: fairCost, tolerance: 0.01 },
      distractors: [
        { num: prize / den, den: 1, value: prize / den },
        { num: fairCost + 2, den: 1, value: fairCost + 2 },
        { num: Math.max(1, fairCost - 1), den: 1, value: Math.max(1, fairCost - 1) }
      ],
      displayAnswer: '$' + fairCost,
      hint: 'A game is fair when Ticket Cost = Expected Gross Payout = P(win) × Prize.',
      explanation: [
        '1. Fair game means E(net) = E(payout) − Cost = 0, so Cost = E(payout).',
        '2. E(payout) = (' + num + '/' + den + ') × $' + prize + ' = $' + fairCost + '.',
        '3. So a ticket price of <strong>$' + fairCost + '</strong> makes the game fair.'
      ].join('<br>')
    });
  }

  function genM3TwoCoinNet() {
    var win = M.pickRandom([6, 8, 10, 12]);
    var lose = M.pickRandom([2, 3, 4]);
    // 2 fair coins: P(HH) = 1/4, P(not HH) = 3/4
    var num = 1 * win - 3 * lose;
    var den = 4;
    var simp = M.simplifyFraction(num, den);
    var d1 = M.simplifyFraction(win - lose, 2);
    var d2 = M.simplifyFraction(win, 4);
    var d3 = M.simplifyFraction(3 * win - lose, 4);
    return verifyQuestion({
      id: 'm3-coin-' + win + '-' + lose,
      module: 3,
      type: 'numeric',
      isProbability: false,
      isDollar: true,
      prompt: 'You flip 2 fair coins. If BOTH land on Heads, you win $' + win + '. Otherwise, you lose $' + lose + '. What is the expected value E(X) of one round in dollars?',
      answer: { num: simp.num, den: simp.den, value: simp.num / simp.den, tolerance: 0.02 },
      distractors: [
        { num: d1.num, den: d1.den, value: d1.num / d1.den },
        { num: d2.num, den: d2.den, value: d2.num / d2.den },
        { num: d3.num, den: d3.den, value: d3.num / d3.den }
      ],
      displayAnswer: '$' + (simp.num / simp.den).toFixed(2) + ' (' + M.formatFraction(simp.num, simp.den) + ')',
      hint: 'The 4 equally likely outcomes of 2 coins are HH, HT, TH, TT. So P(HH) = 1/4 and P(not HH) = 3/4.',
      explanation: [
        '1. P(both Heads) = 1/4 → gain +$' + win + '.',
        '2. P(not both Heads) = 3/4 → lose −$' + lose + '.',
        '3. E(X) = (1/4)(+' + win + ') + (3/4)(−' + lose + ') = (' + win + ' − ' + (3 * lose) + ')/4 = <strong>' + M.formatFraction(simp.num, simp.den) + '</strong> ($' + (simp.num / simp.den).toFixed(2) + ').'
      ].join('<br>')
    });
  }

  function genM3ConceptMC() {
    var bank = [
      {
        prompt: 'A carnival game has an expected net value of E(X) = −$0.40 per $2 ticket. What does this tell you?',
        options: [
          'You will lose exactly $0.40 every single time you play',
          'It is a fair game',
          'Over many plays, you lose $0.40 per game on average (disadvantageous)',
          'You are guaranteed to win after 5 plays'
        ],
        correctIndex: 2,
        hint: 'Expected value is the long-run average per play, not the result of one single play.',
        explanation: 'E(X) < 0 means the game is <strong>disadvantageous</strong>: in the long run (Law of Large Numbers), your average net result converges to −$0.40 per play.'
      },
      {
        prompt: 'What happens as you increase the number of simulated rounds from 10 to 1,000 in a game of chance?',
        options: [
          'The running average converges closer to the theoretical expected value E(X)',
          'The running average always climbs above E(X)',
          'Each round becomes dependent on the previous round',
          'The expected value changes to 0'
        ],
        correctIndex: 0,
        hint: 'This is the Law of Large Numbers!',
        explanation: 'By the <strong>Law of Large Numbers</strong>, random fluctuations cancel out over many independent trials so the sample average approaches E(X).'
      }
    ];
    var pick = M.pickRandom(bank);
    return verifyQuestion(Object.assign({ id: 'm3-mc-' + pick.correctIndex, module: 3, type: 'mc' }, pick));
  }

  /* ========================================================================
     MODULE 4 GENERATORS: Capstone Synthesis & Boss Rush
     ======================================================================== */
  function genM4SynthesisMC() {
    var bank = [
      {
        prompt: 'You want to know the probability a patient actually has a disease AFTER getting a positive lab test. Which tool should you reach for?',
        options: [
          'Independent multiplication: P(A) × P(B)',
          'Bayes\' Theorem to update prior prevalence to posterior probability',
          'Expected value E(X) = Σ x·P(x)',
          'Equally likely sample space division'
        ],
        correctIndex: 1,
        hint: 'You are reversing a conditional probability: turning P(+ | Disease) into P(Disease | +).',
        explanation: '<strong>Bayes\' Theorem</strong> revises a prior probability in light of new evidence (like a positive test result).'
      },
      {
        prompt: 'A raffle sells 100 tickets at $5 each for a single $300 prize. Is buying a ticket fair, advantageous, or disadvantageous?',
        options: [
          'Advantageous (E > 0)',
          'Fair (E = 0)',
          'Disadvantageous (E = −$2.00)',
          'Cannot be determined'
        ],
        correctIndex: 2,
        hint: 'Compute E(X) = (1/100)×$300 − $5.',
        explanation: 'Expected payout is (1/100)×$300 = $3. Minus the $5 ticket gives E(X) = −$2.00 < 0, which is <strong>disadvantageous</strong>.'
      }
    ];
    var pick = M.pickRandom(bank);
    return verifyQuestion(Object.assign({ id: 'm4-mc-' + pick.correctIndex, module: 4, type: 'mc' }, pick));
  }

  function formatChoiceText(item, q) {
    if (q.isDollar) {
      var val = item.value;
      var sign = val < 0 ? '−$' : '$';
      var absStr = Math.abs(val).toFixed(2);
      if (item.den && item.den !== 1) {
        return sign + absStr + ' (' + M.formatFraction(item.num, item.den) + ')';
      }
      return sign + absStr;
    }
    var fracStr = (item.num !== undefined && item.den !== undefined)
      ? M.formatFraction(item.num, item.den)
      : item.value.toFixed(3);
    var pctDecimals = (item.value > 0 && item.value < 0.02) ? 2 : 1;
    return fracStr + ' (' + M.formatPercent(item.value, pctDecimals) + ')';
  }

  function toMcqQuestion(q) {
    if (q.type === 'mc') return q;

    var correctItem = Object.assign({ isCorrect: true }, q.answer);
    var pool = [correctItem];
    var candidates = (q.distractors || []).slice();

    if (q.isProbability) {
      candidates.push(
        { num: 1, den: 2, value: 0.5 },
        { num: 1, den: 3, value: 1 / 3 },
        { num: 1, den: 4, value: 0.25 },
        { num: 1, den: 5, value: 0.2 },
        { num: 2, den: 5, value: 0.4 },
        { num: 3, den: 10, value: 0.3 }
      );
    } else {
      candidates.push(
        { num: 0, den: 1, value: 0 },
        { num: 1, den: 1, value: 1 },
        { num: -1, den: 1, value: -1 },
        { num: 3, den: 1, value: 3 },
        { num: 5, den: 1, value: 5 }
      );
    }

    for (var i = 0; i < candidates.length && pool.length < 4; i++) {
      var c = candidates[i];
      if (q.isProbability && (c.value < 0 || c.value > 1)) continue;
      var dup = pool.some(function (existing) {
        return Math.abs(existing.value - c.value) < 0.0002;
      });
      if (!dup) pool.push(Object.assign({ isCorrect: false }, c));
    }

    var shuffled = M.shuffle(pool);
    var correctIdx = 0;
    var options = shuffled.map(function (item, idx) {
      if (item.isCorrect) correctIdx = idx;
      return formatChoiceText(item, q);
    });

    return verifyQuestion(Object.assign({}, q, {
      type: 'mc',
      options: options,
      correctIndex: correctIdx
    }));
  }

  function generateSet(modId, count, opts) {
    var forceMc = Boolean(opts && opts.forceMc);
    var generators;
    if (modId === 1) {
      generators = [genM1WithReplacement, genM1WithoutReplacement, genM1DieAndCoin, genM1Cards, genM1ConceptMC];
    } else if (modId === 2) {
      generators = [genM2TableConditional, genM2BayesFactory, genM2BayesMedical, genM2BayesConceptMC, genM2TableConditional];
    } else if (modId === 3) {
      generators = [genM3DieGame, genM3FairTicket, genM3TwoCoinNet, genM3ConceptMC, genM3DieGame];
    } else {
      generators = [genM1WithoutReplacement, genM2BayesFactory, genM3DieGame, genM4SynthesisMC, genM2BayesMedical, genM1Cards, genM3TwoCoinNet];
    }

    var list = [];
    for (var i = 0; i < count; i++) {
      var fn = generators[i % generators.length];
      var q = fn();
      list.push(forceMc ? toMcqQuestion(q) : q);
    }
    return M.shuffle(list);
  }

  /* ========================================================================
     SHARED INTERACTIVE PRACTICE & QUIZ RUNNER (TRY IT & MASTERY QUIZ)
     ======================================================================== */
  var ENCOURAGEMENTS = [
    "Almost! Probability rewards careful checking — peek at the steps below!",
    "Nice try! Every mistake sharpens your intuition. Check how the numbers break down:",
    "Good effort! Let's walk through the steps together so the next one clicks:"
  ];

  function renderRunner(container, opts) {
    // opts: { modId, mode: 'try' | 'quiz', count: 5, title, subtitle }
    var genOpts = { forceMc: opts.mode === 'try' };
    var questions = generateSet(opts.modId, opts.count || 5, genOpts);
    var idx = 0;
    var results = questions.map(function () { return null; });
    var hintShown = questions.map(function () { return false; });
    var expShown = questions.map(function () { return false; });

    function draw() {
      if (idx >= questions.length) {
        drawSummary();
        return;
      }

      var q = questions[idx];
      var answered = results[idx] !== null;
      var correctCount = results.filter(function (r) { return r === true; }).length;

      var html = '' +
        '<div class="question-card">' +
          '<div class="question-header">' +
            '<span class="q-pill">' + (opts.mode === 'quiz' ? 'Mastery Quiz' : 'Practice') + ' · Question ' + (idx + 1) + ' of ' + questions.length + '</span>' +
            '<span class="q-pill">Score so far: ' + correctCount + '/' + questions.length + '</span>' +
          '</div>' +
          '<p class="question-prompt">' + q.prompt + '</p>';

      if (q.type === 'mc') {
        html += '<div class="mc-options" role="radiogroup" aria-label="Answer choices">';
        q.options.forEach(function (opt, oIdx) {
          var cls = 'mc-btn';
          if (answered) {
            if (oIdx === q.correctIndex) cls += ' correct';
            else if (q.userChoice === oIdx && oIdx !== q.correctIndex) cls += ' wrong';
          }
          html += '<button type="button" class="' + cls + '" data-mc-idx="' + oIdx + '" ' + (answered ? 'disabled' : '') + '>' +
            String.fromCharCode(65 + oIdx) + '. ' + opt +
            '</button>';
        });
        html += '</div>';
      } else {
        html += '' +
          '<div class="answer-row">' +
            '<label for="q-num-input" class="sr-only">Your answer</label>' +
            '<input id="q-num-input" class="input-field" type="text" placeholder="e.g. 3/8, 0.375, or 37.5%" value="' + (q.userInput || '') + '" ' + (answered ? 'disabled' : '') + ' />' +
            (!answered ? '<button type="button" class="btn btn-primary" id="btn-submit-num">Check Answer</button>' : '') +
          '</div>';
      }

      html += '<div class="answer-row">' +
        (!hintShown[idx] && !answered
          ? '<button type="button" class="btn btn-secondary btn-sm" id="btn-hint">💡 Hint (−5 XP)</button>'
          : '') +
        (!expShown[idx]
          ? '<button type="button" class="btn btn-secondary btn-sm" id="btn-explain">📖 Show Explanation</button>'
          : '') +
        '</div>';

      if (hintShown[idx]) {
        html += '<div class="hint-box"><strong>💡 Hint:</strong> ' + q.hint + '</div>';
      }

      if (answered) {
        if (results[idx]) {
          html += '<div class="feedback-box correct"><strong>Spot on! 🎉</strong> +20 XP earned.' +
            (q.displayAnswer ? ' Answer: <strong>' + q.displayAnswer + '</strong>' : '') + '</div>';
        } else {
          var msg = ENCOURAGEMENTS[idx % ENCOURAGEMENTS.length];
          html += '<div class="feedback-box wrong"><strong>Not quite!</strong> ' + msg +
            (q.displayAnswer ? '<br>Correct answer: <strong>' + q.displayAnswer + '</strong>' : '') + '</div>';
        }
      }

      if (expShown[idx] || (answered && !results[idx])) {
        html += '<div class="explanation-box"><strong>Step-by-step explanation:</strong><br>' + q.explanation + '</div>';
      }

      html += '<div class="answer-row" style="margin-top:18px; justify-content:space-between;">' +
        '<button type="button" class="btn btn-secondary btn-sm" id="btn-new-set">🔄 Fresh Numbers</button>' +
        (answered
          ? '<button type="button" class="btn btn-accent" id="btn-next-q">' + (idx === questions.length - 1 ? 'See Results →' : 'Next Question →') + '</button>'
          : '') +
        '</div>';

      html += '</div>';
      container.innerHTML = html;

      // Bind handlers
      if (q.type === 'mc' && !answered) {
        container.querySelectorAll('[data-mc-idx]').forEach(function (btn) {
          btn.addEventListener('click', function () {
            var chosen = parseInt(btn.getAttribute('data-mc-idx'), 10);
            q.userChoice = chosen;
            handleAnswer(chosen === q.correctIndex);
          });
        });
      }

      var submitBtn = container.querySelector('#btn-submit-num');
      var inputEl = container.querySelector('#q-num-input');
      if (submitBtn && inputEl) {
        var submitFn = function () {
          var val = inputEl.value;
          q.userInput = val;
          var check = M.answersMatch(val, q.answer);
          if (check.reason === 'invalid') {
            inputEl.focus();
            var warn = container.querySelector('.hint-box.invalid-warn');
            if (!warn) {
              var div = document.createElement('div');
              div.className = 'hint-box invalid-warn';
              div.textContent = 'Please enter a valid fraction (like 3/8), decimal (0.375), or percentage (37.5%).';
              inputEl.parentElement.after(div);
            }
            return;
          }
          handleAnswer(check.matched);
        };
        submitBtn.addEventListener('click', submitFn);
        inputEl.addEventListener('keydown', function (e) {
          if (e.key === 'Enter') submitFn();
        });
      }

      var hintBtn = container.querySelector('#btn-hint');
      if (hintBtn) {
        hintBtn.addEventListener('click', function () {
          root.PQ.State.spendHintXP(5);
          root.PQ.Sound.click();
          hintShown[idx] = true;
          draw();
        });
      }

      var expBtn = container.querySelector('#btn-explain');
      if (expBtn) {
        expBtn.addEventListener('click', function () {
          root.PQ.Sound.click();
          expShown[idx] = true;
          draw();
        });
      }

      var nextBtn = container.querySelector('#btn-next-q');
      if (nextBtn) {
        nextBtn.addEventListener('click', function () {
          root.PQ.Sound.click();
          idx++;
          draw();
        });
      }

      var newBtn = container.querySelector('#btn-new-set');
      if (newBtn) {
        newBtn.addEventListener('click', function () {
          root.PQ.Sound.click();
          questions = generateSet(opts.modId, opts.count || 5, genOpts);
          idx = 0;
          results = questions.map(function () { return null; });
          hintShown = questions.map(function () { return false; });
          expShown = questions.map(function () { return false; });
          draw();
        });
      }
    }

    function handleAnswer(isCorrect) {
      results[idx] = isCorrect;
      if (isCorrect) {
        root.PQ.Sound.correct();
        root.PQ.State.addXP(20, true);
      } else {
        root.PQ.Sound.wrong();
        root.PQ.State.resetStreak();
      }
      draw();
    }

    function drawSummary() {
      var correctCount = results.filter(function (r) { return r === true; }).length;
      var pct = Math.round((correctCount / questions.length) * 100);
      var msg = '';

      if (opts.mode === 'try') {
        root.PQ.State.recordTryIt(opts.modId, pct);
        msg = pct >= 80
          ? 'Awesome warm-up! You are ready to jump into the <strong>PLAY</strong> game!'
          : 'Great practice! You can retry with fresh numbers anytime or check the lesson again.';
      } else {
        var res = root.PQ.State.recordQuiz(opts.modId, pct);
        if (res.passed) {
          root.PQ.Confetti.launch(110);
          root.PQ.Sound.levelUp();
          var badge = root.PQ.State.BADGES['m' + opts.modId];
          msg = res.newlyEarned
            ? '🏆 <strong>BADGE UNLOCKED: ' + badge.icon + ' ' + badge.name + '!</strong> (+60 Bonus XP)'
            : '🏅 Mastery confirmed! You scored ' + pct + '% and kept your ' + badge.name + ' badge!';
        } else {
          msg = 'You scored <strong>' + pct + '%</strong>. Score <strong>80% or higher</strong> (4/5) to earn the module badge—give it another shot!';
        }
      }

      var actionObj = typeof opts.onCompleteAction === 'function'
        ? opts.onCompleteAction()
        : opts.onCompleteAction;

      container.innerHTML = '' +
        '<div class="panel" style="text-align:center;">' +
          '<h2>' + (opts.mode === 'quiz' ? 'Mastery Quiz Results' : 'Practice Complete!') + '</h2>' +
          '<p style="font-size:2.4rem; font-weight:900; margin:8px 0; color:var(--neon-cyan);">' + correctCount + ' / ' + questions.length + ' (' + pct + '%)</p>' +
          '<p>' + msg + '</p>' +
          '<div class="answer-row" style="justify-content:center; margin-top:18px;">' +
            '<button type="button" class="btn btn-primary" id="btn-retry-quiz">🔄 Try New Questions</button>' +
            (actionObj
              ? '<button type="button" class="btn btn-accent" id="btn-after-quiz">' + actionObj.label + '</button>'
              : '') +
          '</div>' +
        '</div>';

      container.querySelector('#btn-retry-quiz').addEventListener('click', function () {
        questions = generateSet(opts.modId, opts.count || 5, genOpts);
        idx = 0;
        results = questions.map(function () { return null; });
        hintShown = questions.map(function () { return false; });
        expShown = questions.map(function () { return false; });
        draw();
      });

      var afterBtn = container.querySelector('#btn-after-quiz');
      if (afterBtn && actionObj) {
        afterBtn.addEventListener('click', actionObj.fn);
      }
    }

    draw();
  }

  /* ========================================================================
     SNAPPY 2-STEP VISUAL PRACTICE SESSION (5-6 QUESTIONS)
     ======================================================================== */
  function genSnappyMarbleWith() {
    var r = M.randInt(2, 4);
    var b = M.randInt(2, 4);
    var total = r + b;
    var same = M.randInt(0, 1) === 0;
    var secondNum = same ? r : b;
    var simp = M.simplifyFraction(r * secondNum, total * total);
    var frac = M.formatFraction(simp.num, simp.den);
    return {
      id: 'snap-mwr-' + r + '-' + b + '-' + (same ? 's' : 'd'),
      isIndependent: true,
      visual: { kind: 'marbles', red: r, blue: b, replace: true },
      prompt: r + ' Red, ' + b + ' Blue marbles. Draw 2 WITH replacement. Find P(' + (same ? 'Red then Red' : 'Red then Blue') + ').',
      answer: { num: simp.num, den: simp.den, value: simp.num / simp.den },
      hint: 'Bag resets! Keep the same denominator on both draws.',
      stepAWrong: 'Almost! Putting the marble back keeps the bag identical.',
      shortExplain: 'Marble went back in! (' + r + '/' + total + ') × (' + secondNum + '/' + total + ') = ' + frac + '.'
    };
  }

  function genSnappyMarbleWithout() {
    var r = M.randInt(2, 5);
    var b = M.randInt(2, 4);
    var total = r + b;
    var same = M.randInt(0, 1) === 0;
    var secondNum = same ? (r - 1) : b;
    var simp = M.simplifyFraction(r * secondNum, total * (total - 1));
    var frac = M.formatFraction(simp.num, simp.den);
    return {
      id: 'snap-mwor-' + r + '-' + b + '-' + (same ? 's' : 'd'),
      isIndependent: false,
      visual: { kind: 'marbles', red: r, blue: b, replace: false },
      prompt: r + ' Red, ' + b + ' Blue marbles. Draw 2 WITHOUT replacement. Find P(' + (same ? 'Red then Red' : 'Red then Blue') + ').',
      answer: { num: simp.num, den: simp.den, value: simp.num / simp.den },
      hint: 'No putting back! Subtract 1 from the denominator.',
      stepAWrong: 'Oops, the marble didn\'t go back in the bag!',
      shortExplain: 'Bag shrank by 1! (' + r + '/' + total + ') × (' + secondNum + '/' + (total - 1) + ') = ' + frac + '.'
    };
  }

  function genSnappyDieCoin() {
    var threshold = M.pickRandom([3, 4, 5]);
    var fav = 7 - threshold;
    var side = M.pickRandom(['Heads', 'Tails']);
    var simp = M.simplifyFraction(fav, 12);
    var frac = M.formatFraction(simp.num, simp.den);
    return {
      id: 'snap-dc-' + threshold,
      isIndependent: true,
      visual: { kind: 'die-coin', threshold: threshold, side: side },
      prompt: 'Roll a fair die and flip a coin. Find P(roll ≥ ' + threshold + ' AND ' + side + ').',
      answer: { num: simp.num, den: simp.den, value: simp.num / simp.den },
      hint: 'Die and coin never affect each other. Multiply both.',
      stepAWrong: 'Almost! A die roll never changes a coin flip.',
      shortExplain: 'Separate toys, zero interference! (' + fav + '/6) × (1/2) = ' + frac + '.'
    };
  }

  function genSnappyCardsWithout() {
    var isAces = M.randInt(0, 1) === 0;
    var n1 = isAces ? 4 : 13;
    var n2 = isAces ? 3 : 12;
    var label = isAces ? 'two Aces' : 'two Hearts';
    var simp = M.simplifyFraction(n1 * n2, 52 * 51);
    var frac = M.formatFraction(simp.num, simp.den);
    return {
      id: 'snap-cwor-' + (isAces ? 'a' : 'h'),
      isIndependent: false,
      visual: { kind: 'cards', replace: false, label: isAces ? 'A♠ A♥' : 'K♥ 7♥' },
      prompt: '52-card deck. Draw 2 cards WITHOUT replacement. Find P(' + label + ').',
      answer: { num: simp.num, den: simp.den, value: simp.num / simp.den },
      hint: 'Deck shrinks from 52 to 51 on card two.',
      stepAWrong: 'Oops, that first card stayed out of the deck!',
      shortExplain: 'Card stayed out! (' + n1 + '/52) × (' + n2 + '/51) = ' + frac + '.'
    };
  }

  function genSnappyCardsWith() {
    var n1 = 13;
    var simp = M.simplifyFraction(n1 * n1, 52 * 52);
    var frac = M.formatFraction(simp.num, simp.den);
    return {
      id: 'snap-cwr',
      isIndependent: true,
      visual: { kind: 'cards', replace: true, label: 'Q♠ 4♠' },
      prompt: '52-card deck. Draw 2 Spades WITH replacement. Find P(both Spades).',
      answer: { num: simp.num, den: simp.den, value: simp.num / simp.den },
      hint: 'Card returns to the deck, so both stay /52.',
      stepAWrong: 'Almost! Putting the card back resets all 52 cards.',
      shortExplain: 'Card went right back! (13/52) × (13/52) = ' + frac + '.'
    };
  }

  function generateSnappySession(count) {
    var pool = [
      genSnappyMarbleWith,
      genSnappyMarbleWithout,
      genSnappyDieCoin,
      genSnappyCardsWithout,
      genSnappyMarbleWithout,
      genSnappyCardsWith
    ];
    var total = count || 5;
    var list = [];
    for (var i = 0; i < total; i++) {
      list.push(pool[i % pool.length]());
    }
    return M.shuffle(list);
  }

  var api = {
    generateSet: generateSet,
    generateSnappySession: generateSnappySession,
    verifyQuestion: verifyQuestion,
    renderRunner: renderRunner,
    generators: {
      genM1WithReplacement: genM1WithReplacement,
      genM1WithoutReplacement: genM1WithoutReplacement,
      genM1DieAndCoin: genM1DieAndCoin,
      genM1Cards: genM1Cards,
      genM1ConceptMC: genM1ConceptMC,
      genM2TableConditional: genM2TableConditional,
      genM2BayesFactory: genM2BayesFactory,
      genM2BayesMedical: genM2BayesMedical,
      genM2BayesConceptMC: genM2BayesConceptMC,
      genM3DieGame: genM3DieGame,
      genM3FairTicket: genM3FairTicket,
      genM3TwoCoinNet: genM3TwoCoinNet,
      genM3ConceptMC: genM3ConceptMC,
      genM4SynthesisMC: genM4SynthesisMC
    }
  };

  if (typeof module !== 'undefined' && module.exports) {
    module.exports = api;
  } else {
    root.PQ = root.PQ || {};
    root.PQ.Questions = api;
  }
})(typeof window !== 'undefined' ? window : globalThis);
