/**
 * js/module1.js
 * Module 1: Independent & Dependent Events
 * Tabs: LEARN (interactive marbles/cards + worked example), TRY IT, PLAY (The Marble Vault Heist), MASTERY QUIZ
 */
(function (root) {
  'use strict';

  root.PQ = root.PQ || {};
  var M = root.PQ.Math;

  function renderLearn(container, onGoTab) {
    var mode = 'with'; // 'with' | 'without'
    var itemType = 'marbles'; // 'marbles' | 'cards'
    var drawStep = 0; // 0 = ready, 1 = drew 1st, 2 = drew 2nd
    var exStep = 1; // 1..4 for worked example

    var workedSteps = [
      '<strong>Step 1 — Identify the events:</strong> You draw 2 marbles <em>without replacement</em> from a bag of 4 Red and 6 Blue marbles (10 total). You want P(1st is Red AND 2nd is Blue).',
      '<strong>Step 2 — Check Independence:</strong> Because you do NOT put the first marble back, the bag changes! So these are <strong>dependent events</strong>: use P(A and B) = P(A) × P(B | A).',
      '<strong>Step 3 — Find each probability:</strong><br>• P(1st is Red) = 4 / 10.<br>• After removing 1 Red marble, 9 marbles remain and all 6 Blue are still inside → P(2nd Blue | 1st Red) = 6 / 9.',
      '<strong>Step 4 — Multiply and simplify:</strong><br>P(Red then Blue) = (4/10) × (6/9) = 24/90 = <strong>4/15</strong> (≈ 26.7%).'
    ];

    function render() {
      var isWith = mode === 'with';
      var isMarbles = itemType === 'marbles';

      // Interactive visual data
      var totalBefore = isMarbles ? 6 : 52; // 3 Red, 3 Blue for clean visual, or 4 Aces in 52 cards
      var favBefore = isMarbles ? 3 : 4;
      var totalAfter = isWith ? totalBefore : totalBefore - 1;
      var favAfter = isWith ? favBefore : favBefore - 1;

      var p1Text = favBefore + '/' + totalBefore;
      var p2Text = favAfter + '/' + totalAfter;
      var pBothSimp = M.simplifyFraction(favBefore * favAfter, totalBefore * totalAfter);

      var visualStage = '';
      if (isMarbles) {
        var marbles = [
          { color: 'red', label: 'R' },
          { color: 'red', label: 'R' },
          { color: 'red', label: 'R' },
          { color: 'blue', label: 'B' },
          { color: 'blue', label: 'B' },
          { color: 'blue', label: 'B' }
        ];
        visualStage = '<div class="marble-bag" aria-label="Interactive marble bag">';
        marbles.forEach(function (mb, idx) {
          var cls = 'marble ' + mb.color;
          if (!isWith && drawStep >= 1 && idx === 0) cls += ' removed';
          else if (drawStep >= 1 && isWith && idx === 0) cls += ' drawn';
          if (!isWith && drawStep >= 2 && idx === 1) cls += ' removed';
          else if (drawStep >= 2 && isWith && idx === 1) cls += ' drawn';
          visualStage += '<span class="' + cls + '" title="' + mb.color + ' marble">' + mb.label + '</span>';
        });
        visualStage += '</div>';
      } else {
        visualStage = '<div class="marble-bag" aria-label="Interactive Ace card showcase">' +
          '<span class="playing-card">A♠</span>' +
          '<span class="playing-card red-suit">A♥</span>' +
          '<span class="playing-card red-suit">A♦</span>' +
          '<span class="playing-card">A♣</span>' +
          '<span style="color:var(--text-muted); font-size:0.88rem; margin-left:8px;">+ ' + (drawStep >= 1 && !isWith ? '47' : '48') + ' other cards</span>' +
          '</div>';
      }

      container.innerHTML = '' +
        '<div class="lesson-grid">' +
          '<div class="panel">' +
            '<h2>1. Sample Space & Equally Likely Outcomes</h2>' +
            '<p>A <strong>sample space</strong> is the list of every possible outcome of an experiment (like rolling 1, 2, 3, 4, 5, or 6 on a fair die). When every outcome has the same chance:</p>' +
            '<div class="formula-box"><div class="formula-math">P(E) = Favorable Outcomes / Total Outcomes</div><small>Always between 0 (impossible) and 1 (certain).</small></div>' +
          '</div>' +
          '<div class="panel">' +
            '<h2>2. Independent vs. Dependent Events</h2>' +
            '<div class="formula-box"><div class="formula-math">Independent: P(A and B) = P(A) × P(B)</div><small>Outcome A does NOT change the odds of B (e.g., coin flips, drawing <strong>with replacement</strong>).</small></div>' +
            '<div class="formula-box pink"><div class="formula-math">Dependent: P(A and B) = P(A) × P(B | A)</div><small>Outcome A CHANGES the odds of B (e.g., drawing <strong>without replacement</strong>).</small></div>' +
          '</div>' +
        '</div>' +

        '<div class="panel">' +
          '<h2>Interactive Lab: With vs. Without Replacement</h2>' +
          '<p>Goal: Draw <strong>2 ' + (isMarbles ? 'Red marbles' : 'Aces') + '</strong> in a row. Toggle replacement and step through the draws to watch the sample space change!</p>' +
          '<div class="answer-row">' +
            '<button type="button" class="btn btn-sm ' + (isWith ? 'btn-primary' : 'btn-secondary') + '" id="m1-mode-with">With Replacement (Independent)</button>' +
            '<button type="button" class="btn btn-sm ' + (!isWith ? 'btn-accent' : 'btn-secondary') + '" id="m1-mode-without">Without Replacement (Dependent)</button>' +
            '<button type="button" class="btn btn-sm ' + (isMarbles ? 'btn-primary' : 'btn-secondary') + '" id="m1-type-marbles">🔴 Marbles (6)</button>' +
            '<button type="button" class="btn btn-sm ' + (!isMarbles ? 'btn-primary' : 'btn-secondary') + '" id="m1-type-cards">🃏 Deck (52)</button>' +
          '</div>' +
          visualStage +
          '<div class="answer-row" style="margin-top:14px;">' +
            '<button type="button" class="btn btn-primary btn-sm" id="m1-draw-btn">' +
              (drawStep === 0 ? 'Step 1: Draw 1st ' + (isMarbles ? 'Marble' : 'Card') : drawStep === 1 ? 'Step 2: Draw 2nd ' + (isMarbles ? 'Marble' : 'Card') : '🔄 Reset Draws') +
            '</button>' +
            '<span style="font-family:var(--font-mono); font-size:0.95rem;">' +
              'P(1st) = <strong>' + p1Text + '</strong>' +
              (drawStep >= 1 ? ' → P(2nd' + (isWith ? '' : ' | 1st') + ') = <strong>' + p2Text + '</strong>' : '') +
              (drawStep >= 2 ? ' → P(Both) = <strong>' + M.formatFraction(pBothSimp.num, pBothSimp.den) + '</strong> (' + M.formatPercent(pBothSimp.num / pBothSimp.den, 2) + ')' : '') +
            '</span>' +
          '</div>' +
        '</div>' +

        '<div class="lesson-grid">' +
          '<div class="panel">' +
            '<h3>Quick Visual Comparison</h3>' +
            '<table class="data-table">' +
              '<thead><tr><th>Feature</th><th>Independent</th><th>Dependent</th></tr></thead>' +
              '<tbody>' +
                '<tr><td>Replacement?</td><td>Put back (or separate items)</td><td>Kept out (not replaced)</td></tr>' +
                '<tr><td>2nd denominator</td><td>Stays the same (N)</td><td>Shrinks by 1 (N − 1)</td></tr>' +
                '<tr><td>Formula</td><td>P(A) × P(B)</td><td>P(A) × P(B | A)</td></tr>' +
                '<tr><td>Examples</td><td>Die + coin, spinner twice</td><td>Dealing 2 cards, raffle tickets</td></tr>' +
              '</tbody>' +
            '</table>' +
          '</div>' +
          '<div class="panel">' +
            '<div class="mistake-box" style="margin-top:0;">' +
              '<h4>⚠️ Common Mistakes to Avoid</h4>' +
              '<ul>' +
                '<li><strong>Forgetting N − 1:</strong> When drawing without replacement, the total drops by 1 on the second draw!</li>' +
                '<li><strong>Gambler\'s Fallacy:</strong> Getting 5 Heads in a row does NOT make Tails "due". Coin flips are independent—still 1/2!</li>' +
                '<li><strong>Confusing colors:</strong> If you draw Red first (without replacement) and want Blue second, the count of Blue stays the same, only the total drops!</li>' +
              '</ul>' +
            '</div>' +
          '</div>' +
        '</div>' +

        '<div class="panel">' +
          '<h2>Worked Example (Step by Step)</h2>' +
          '<div class="worked-steps">' +
            workedSteps.slice(0, exStep).map(function (st, i) {
              return '<div class="worked-step ' + (i === exStep - 1 ? 'active-step' : '') + '">' + st + '</div>';
            }).join('') +
          '</div>' +
          '<div class="answer-row">' +
            '<button type="button" class="btn btn-primary btn-sm" id="m1-ex-next" ' + (exStep >= workedSteps.length ? 'disabled' : '') + '>Next step →</button>' +
            '<button type="button" class="btn btn-secondary btn-sm" id="m1-ex-reset">Reset Steps</button>' +
            '<button type="button" class="btn btn-success btn-sm" id="m1-lesson-done">✓ Mark Lesson Complete (+20 XP)</button>' +
            '<button type="button" class="btn btn-accent btn-sm" id="m1-go-try">Go to Try It →</button>' +
          '</div>' +
        '</div>';

      container.querySelector('#m1-mode-with').addEventListener('click', function () { mode = 'with'; drawStep = 0; render(); });
      container.querySelector('#m1-mode-without').addEventListener('click', function () { mode = 'without'; drawStep = 0; render(); });
      container.querySelector('#m1-type-marbles').addEventListener('click', function () { itemType = 'marbles'; drawStep = 0; render(); });
      container.querySelector('#m1-type-cards').addEventListener('click', function () { itemType = 'cards'; drawStep = 0; render(); });
      container.querySelector('#m1-draw-btn').addEventListener('click', function () {
        root.PQ.Sound.click();
        drawStep = (drawStep + 1) % 3;
        render();
      });
      container.querySelector('#m1-ex-next').addEventListener('click', function () {
        root.PQ.Sound.click();
        if (exStep < workedSteps.length) exStep++;
        if (exStep === workedSteps.length) root.PQ.State.markLearnDone(1);
        render();
      });
      container.querySelector('#m1-ex-reset').addEventListener('click', function () { exStep = 1; render(); });
      container.querySelector('#m1-lesson-done').addEventListener('click', function () {
        root.PQ.State.markLearnDone(1);
        root.PQ.Sound.correct();
        onGoTab('try');
      });
      container.querySelector('#m1-go-try').addEventListener('click', function () {
        root.PQ.State.markLearnDone(1);
        onGoTab('try');
      });
    }

    render();
  }

  /* ========================================================================
     PLAY TAB: "The Marble Vault Heist"
     ======================================================================== */
  function renderGame(container) {
    var totalRounds = 10;
    var state = {
      phase: 'intro', // 'intro' | 'classify' | 'calc' | 'animate' | 'gameover' | 'victory'
      round: 1,
      lives: 3,
      score: 0,
      combo: 0,
      timeLeft: 45,
      timerId: null,
      scenario: null,
      lastFeedback: null
    };

    function clearTimer() {
      if (state.timerId) {
        clearInterval(state.timerId);
        state.timerId = null;
      }
    }

    function buildScenario(round) {
      // Progressive difficulty across 10 rounds
      if (round <= 3) {
        // Level 1: Simple With Replacement or Die + Coin
        if (round === 2) {
          var coin = M.pickRandom(['Heads', 'Tails']);
          var minRoll = M.pickRandom([4, 5]);
          var fav = 7 - minRoll;
          var simp = M.simplifyFraction(fav, 12);
          return {
            level: 1,
            kind: 'die-coin',
            isIndependent: true,
            title: 'Roll a fair 6-sided die, then flip a fair coin.',
            target: 'Probability of rolling ' + minRoll + ' or higher AND flipping ' + coin,
            answer: simp,
            bag: [],
            drawLabels: ['Die ≥' + minRoll, coin],
            explain: 'Die and coin are independent: (' + fav + '/6) × (1/2) = ' + M.formatFraction(simp.num, simp.den) + '.'
          };
        }
        var r1 = M.randInt(2, 4);
        var b1 = M.randInt(2, 4);
        var tot1 = r1 + b1;
        var same1 = round === 1;
        var num1 = same1 ? r1 * r1 : r1 * b1;
        var den1 = tot1 * tot1;
        var s1 = M.simplifyFraction(num1, den1);
        return {
          level: 1,
          kind: 'marbles',
          isIndependent: true,
          title: 'Bag has ' + r1 + ' Red and ' + b1 + ' Blue marbles. Draw 2 marbles WITH replacement.',
          target: same1 ? 'Both marbles are Red' : '1st is Red and 2nd is Blue',
          answer: s1,
          bag: { red: r1, blue: b1, green: 0 },
          drawLabels: same1 ? ['Red', 'Red'] : ['Red', 'Blue'],
          explain: 'With replacement = independent: (' + r1 + '/' + tot1 + ') × (' + (same1 ? r1 : b1) + '/' + tot1 + ') = ' + M.formatFraction(s1.num, s1.den) + '.'
        };
      }

      if (round <= 6) {
        // Level 2: Without replacement (marbles or cards)
        if (round === 5) {
          var s5 = M.simplifyFraction(4 * 3, 52 * 51);
          return {
            level: 2,
            kind: 'cards',
            isIndependent: false,
            title: 'Standard 52-card deck. Draw 2 cards WITHOUT replacement.',
            target: 'Both cards are Aces',
            answer: s5,
            bag: null,
            drawLabels: ['A♠', 'A♥'],
            explain: 'Without replacement = dependent: (4/52) × (3/51) = 12/2652 = ' + M.formatFraction(s5.num, s5.den) + '.'
          };
        }
        var r2 = M.randInt(3, 5);
        var b2 = M.randInt(2, 5);
        var tot2 = r2 + b2;
        var same2 = round % 2 === 0;
        var num2 = same2 ? r2 * (r2 - 1) : r2 * b2;
        var den2 = tot2 * (tot2 - 1);
        var s2 = M.simplifyFraction(num2, den2);
        return {
          level: 2,
          kind: 'marbles',
          isIndependent: false,
          title: 'Vault bag has ' + r2 + ' Red and ' + b2 + ' Blue marbles. Draw 2 WITHOUT replacement.',
          target: same2 ? 'Both marbles are Red' : '1st is Red and 2nd is Blue',
          answer: s2,
          bag: { red: r2, blue: b2, green: 0 },
          drawLabels: same2 ? ['Red', 'Red'] : ['Red', 'Blue'],
          explain: 'Dependent: (' + r2 + '/' + tot2 + ') × (' + (same2 ? r2 - 1 : b2) + '/' + (tot2 - 1) + ') = ' + M.formatFraction(s2.num, s2.den) + '.'
        };
      }

      // Level 3 (Rounds 7-10): 3 colors without replacement or cards/spinner
      if (round === 8) {
        var s8 = M.simplifyFraction(13 * 12, 52 * 51);
        return {
          level: 3,
          kind: 'cards',
          isIndependent: false,
          title: '52-card deck. Draw 2 cards WITHOUT replacement.',
          target: 'Both cards are Hearts',
          answer: s8,
          bag: null,
          drawLabels: ['K♥', '9♥'],
          explain: 'Dependent: (13/52) × (12/51) = 156/2652 = ' + M.formatFraction(s8.num, s8.den) + '.'
        };
      }
      if (round === 9) {
        var s9 = M.simplifyFraction(1 * 1, 4 * 6);
        return {
          level: 3,
          kind: 'die-coin',
          isIndependent: true,
          title: 'Spin a 4-color wheel (1 Gold slice) AND roll a fair 6-sided die.',
          target: 'Wheel lands on Gold AND die shows a 6',
          answer: s9,
          bag: null,
          drawLabels: ['Gold', 'Die: 6'],
          explain: 'Independent: (1/4) × (1/6) = 1/24.'
        };
      }
      var r3 = M.randInt(2, 4);
      var b3 = M.randInt(2, 4);
      var g3 = M.randInt(2, 3);
      var tot3 = r3 + b3 + g3;
      if (round === 10) {
        var nonGreen = r3 + b3;
        var num10 = nonGreen * (nonGreen - 1);
        var den10 = tot3 * (tot3 - 1);
        var s10 = M.simplifyFraction(num10, den10);
        return {
          level: 3,
          kind: 'marbles',
          isIndependent: false,
          title: 'Final Vault Bag has ' + r3 + ' Red, ' + b3 + ' Blue, and ' + g3 + ' Green marbles. Draw 2 WITHOUT replacement.',
          target: 'NEITHER marble is Green (both are Red or Blue)',
          answer: s10,
          bag: { red: r3, blue: b3, green: g3 },
          drawLabels: ['Not Green', 'Not Green'],
          explain: 'Non-green marbles = ' + nonGreen + ' of ' + tot3 + '. Dependent: (' + nonGreen + '/' + tot3 + ') × (' + (nonGreen - 1) + '/' + (tot3 - 1) + ') = ' + M.formatFraction(s10.num, s10.den) + '.'
        };
      }
      var num3 = g3 * r3;
      var den3 = tot3 * (tot3 - 1);
      var s3 = M.simplifyFraction(num3, den3);
      return {
        level: 3,
        kind: 'marbles',
        isIndependent: false,
        title: 'Vault bag has ' + r3 + ' Red, ' + b3 + ' Blue, and ' + g3 + ' Green marbles. Draw 2 WITHOUT replacement.',
        target: '1st is Green and 2nd is Red',
        answer: s3,
        bag: { red: r3, blue: b3, green: g3 },
        drawLabels: ['Green', 'Red'],
        explain: 'Dependent: (' + g3 + '/' + tot3 + ') × (' + r3 + '/' + (tot3 - 1) + ') = ' + M.formatFraction(s3.num, s3.den) + '.'
      };
    }

    function startTimer() {
      clearTimer();
      state.timeLeft = Math.max(30, 50 - state.scenario.level * 5);
      state.timerId = setInterval(function () {
        if (!document.body.contains(container)) {
          clearTimer();
          return;
        }
        state.timeLeft--;
        var tEl = container.querySelector('#vault-timer');
        if (tEl) tEl.textContent = state.timeLeft + 's';
        if (state.timeLeft <= 0) {
          clearTimer();
          handleMistake('Time ran out! The vault alarm tripped.');
        }
      }, 1000);
    }

    function nextRound() {
      if (state.round > totalRounds) {
        clearTimer();
        state.phase = 'victory';
        root.PQ.State.recordGame(1, state.score);
        root.PQ.Confetti.launch(120);
        root.PQ.Sound.levelUp();
        render();
        return;
      }
      state.scenario = buildScenario(state.round);
      state.phase = 'classify';
      state.lastFeedback = null;
      startTimer();
      render();
    }

    function handleMistake(reason) {
      clearTimer();
      state.lives--;
      state.combo = 0;
      root.PQ.Sound.wrong();
      root.PQ.State.resetStreak();
      state.lastFeedback = {
        ok: false,
        msg: reason + ' Answer: ' + M.formatFraction(state.scenario.answer.num, state.scenario.answer.den) + '. ' + state.scenario.explain
      };
      if (state.lives <= 0) {
        state.phase = 'gameover';
        root.PQ.State.recordGame(1, state.score);
      } else {
        state.phase = 'animate';
      }
      render();
    }

    function renderBagVisual(sc, highlightDrawn) {
      if (sc.kind === 'marbles' && sc.bag) {
        var html = '<div class="marble-bag">';
        var colors = [
          { key: 'red', cls: 'red', lbl: 'R' },
          { key: 'blue', cls: 'blue', lbl: 'B' },
          { key: 'green', cls: 'green', lbl: 'G' }
        ];
        colors.forEach(function (c) {
          for (var i = 0; i < sc.bag[c.key]; i++) {
            var extra = highlightDrawn && i === 0 ? ' drawn' : '';
            html += '<span class="marble ' + c.cls + extra + '">' + c.lbl + '</span>';
          }
        });
        html += '</div>';
        return html;
      }
      if (sc.kind === 'cards') {
        return '<div class="marble-bag">' +
          '<span class="playing-card">A♠</span>' +
          '<span class="playing-card red-suit">K♥</span>' +
          '<span class="playing-card red-suit">Q♦</span>' +
          '<span class="playing-card">J♣</span>' +
          '<span style="color:var(--text-muted);">52-card standard deck</span></div>';
      }
      return '<div class="marble-bag"><span style="font-size:1.4rem;">🎲 + 🪙 / 🎡</span> <span>Two separate randomizers!</span></div>';
    }

    function render() {
      var hearts = '❤️'.repeat(Math.max(0, state.lives)) + '🖤'.repeat(Math.max(0, 3 - state.lives));
      var mult = Math.min(4, 1 + Math.floor(state.combo / 2));

      if (state.phase === 'intro') {
        container.innerHTML = '' +
          '<div class="panel" style="text-align:center;">' +
            '<h2>🔐 The Marble Vault Heist</h2>' +
            '<p>Crack all <strong>10 vault tumblers</strong>! Each round:<br>' +
            '<strong>(1)</strong> Classify the scenario as <strong>Independent</strong> or <strong>Dependent</strong>.<br>' +
            '<strong>(2)</strong> Enter the exact probability as a fraction.<br>' +
            '<strong>(3)</strong> Watch the draw animation crack the lock!</p>' +
            '<p style="color:var(--text-muted);">You have 3 lives, a round timer, and a combo multiplier for streaks.</p>' +
            '<button type="button" class="btn btn-primary btn-lg" id="vault-start">🚀 Start Heist</button>' +
          '</div>';
        container.querySelector('#vault-start').addEventListener('click', function () {
          root.PQ.Sound.click();
          state.round = 1;
          state.lives = 3;
          state.score = 0;
          state.combo = 0;
          nextRound();
        });
        return;
      }

      if (state.phase === 'gameover' || state.phase === 'victory') {
        clearTimer();
        var won = state.phase === 'victory';
        container.innerHTML = '' +
          '<div class="panel" style="text-align:center;">' +
            '<h2>' + (won ? '🏆 Vault Cracked! Master Thief!' : '🚨 Alarm Tripped — Heist Ended!') + '</h2>' +
            '<p style="font-size:2rem; font-weight:900; color:var(--neon-amber);">Score: ' + state.score + '</p>' +
            '<p>' + (won ? 'You cracked all 10 tumblers with ' + state.lives + ' lives remaining!' : 'You made it to Round ' + state.round + ' of 10. Try again to crack the whole vault!') + '</p>' +
            (state.lastFeedback && !won ? '<div class="feedback-box wrong" style="text-align:left;">' + state.lastFeedback.msg + '</div>' : '') +
            '<div class="answer-row" style="justify-content:center; margin-top:16px;">' +
              '<button type="button" class="btn btn-primary" id="vault-replay">🔄 Play Again</button>' +
            '</div>' +
          '</div>';
        container.querySelector('#vault-replay').addEventListener('click', function () {
          state.round = 1;
          state.lives = 3;
          state.score = 0;
          state.combo = 0;
          nextRound();
        });
        return;
      }

      var sc = state.scenario;
      var hud = '' +
        '<div class="game-hud">' +
          '<span class="hud-item">🔐 Tumbler: <strong>' + state.round + '/' + totalRounds + '</strong> (Lv ' + sc.level + ')</span>' +
          '<span class="hud-item">Lives: <span aria-label="' + state.lives + ' lives">' + hearts + '</span></span>' +
          '<span class="hud-item">Combo: <strong style="color:var(--neon-pink);">×' + mult + '</strong></span>' +
          '<span class="hud-item">Score: <strong style="color:var(--neon-amber);">' + state.score + '</strong></span>' +
          '<span class="hud-item">⏱️ <strong id="vault-timer">' + state.timeLeft + 's</strong></span>' +
        '</div>';

      var body = '<div class="panel">' +
        '<p class="q-pill" style="display:inline-block; margin-bottom:10px;">Scenario</p>' +
        '<h3 style="margin-top:0;">' + sc.title + '</h3>' +
        '<p style="font-size:1.05rem;"><strong>Target:</strong> ' + sc.target + '</p>' +
        renderBagVisual(sc, state.phase === 'animate');

      if (state.phase === 'classify') {
        body += '<div style="margin-top:18px;">' +
          '<p><strong>Step A:</strong> Are these two events Independent or Dependent?</p>' +
          '<div class="answer-row">' +
            '<button type="button" class="btn btn-primary" id="vault-btn-ind">Independent</button>' +
            '<button type="button" class="btn btn-accent" id="vault-btn-dep">Dependent</button>' +
          '</div>' +
        '</div>';
      } else if (state.phase === 'calc') {
        body += '<div style="margin-top:18px;">' +
          '<div class="feedback-box correct" style="margin-bottom:14px;">✓ Classification correct: <strong>' + (sc.isIndependent ? 'Independent' : 'Dependent') + '</strong>!</div>' +
          '<p><strong>Step B:</strong> Enter the probability as a fraction (e.g., 3/10):</p>' +
          '<div class="answer-row">' +
            '<div class="fraction-input-group">' +
              '<label for="vault-num" class="sr-only">Numerator</label>' +
              '<input id="vault-num" class="frac-box" type="number" placeholder="Num" />' +
              '<span style="font-size:1.3rem; font-weight:900;">/</span>' +
              '<label for="vault-den" class="sr-only">Denominator</label>' +
              '<input id="vault-den" class="frac-box" type="number" placeholder="Den" />' +
            '</div>' +
            '<button type="button" class="btn btn-success" id="vault-unlock-btn">🔓 Crack Tumbler</button>' +
          '</div>' +
        '</div>';
      } else if (state.phase === 'animate') {
        var fb = state.lastFeedback;
        body += '<div style="margin-top:18px;">' +
          '<div class="marble-bag" style="justify-content:center; border-color:var(--neon-amber);">' +
            '<span class="q-pill">Draw 1: ' + sc.drawLabels[0] + '</span>' +
            '<span style="font-size:1.3rem;">→</span>' +
            '<span class="q-pill">Draw 2: ' + sc.drawLabels[1] + '</span>' +
            '<span style="font-size:1.3rem;">→</span>' +
            '<span style="font-size:1.4rem;">' + (fb.ok ? '🔓 CLICK!' : '🚨 BUZZ!') + '</span>' +
          '</div>' +
          '<div class="feedback-box ' + (fb.ok ? 'correct' : 'wrong') + '">' + fb.msg + '</div>' +
          '<div class="answer-row" style="margin-top:14px;">' +
            '<button type="button" class="btn btn-primary" id="vault-next-round">' + (state.round >= totalRounds ? 'Open Final Vault →' : 'Next Tumbler →') + '</button>' +
          '</div>' +
        '</div>';
      }

      body += '</div>';
      container.innerHTML = hud + body;

      if (state.phase === 'classify') {
        container.querySelector('#vault-btn-ind').addEventListener('click', function () {
          if (sc.isIndependent) {
            root.PQ.Sound.click();
            state.phase = 'calc';
            render();
          } else {
            handleMistake('Not quite — the 1st outcome changes the 2nd draw, so it is Dependent!');
          }
        });
        container.querySelector('#vault-btn-dep').addEventListener('click', function () {
          if (!sc.isIndependent) {
            root.PQ.Sound.click();
            state.phase = 'calc';
            render();
          } else {
            handleMistake('Actually, the 1st outcome does NOT affect the 2nd here — it is Independent!');
          }
        });
      } else if (state.phase === 'calc') {
        var submitFrac = function () {
          var nVal = parseInt(container.querySelector('#vault-num').value, 10);
          var dVal = parseInt(container.querySelector('#vault-den').value, 10);
          if (!Number.isFinite(nVal) || !Number.isFinite(dVal) || dVal === 0) return;
          clearTimer();
          var userSimp = M.simplifyFraction(nVal, dVal);
          var ok = userSimp.num === sc.answer.num && userSimp.den === sc.answer.den;
          if (ok) {
            state.combo++;
            var pts = 100 * Math.min(4, 1 + Math.floor((state.combo - 1) / 2));
            state.score += pts;
            root.PQ.Sound.vault();
            root.PQ.State.addXP(25, true);
            state.lastFeedback = { ok: true, msg: 'Tumbler cracked! +' + pts + ' points (+25 XP). ' + sc.explain };
            state.phase = 'animate';
            render();
          } else {
            handleMistake('The lock rejected ' + nVal + '/' + dVal + '.');
          }
        };
        container.querySelector('#vault-unlock-btn').addEventListener('click', submitFrac);
        container.querySelector('#vault-den').addEventListener('keydown', function (e) {
          if (e.key === 'Enter') submitFrac();
        });
      } else if (state.phase === 'animate') {
        container.querySelector('#vault-next-round').addEventListener('click', function () {
          state.round++;
          nextRound();
        });
      }
    }

    render();
  }

  root.PQ.Module1 = {
    id: 1,
    title: 'Independent & Dependent Events',
    icon: '🔐',
    objective: 'Distinguish and apply the rules for independent and dependent events, calculating probabilities from a finite sample space of equally likely outcomes.',
    gameTitle: 'The Marble Vault Heist',
    renderLearn: renderLearn,
    renderGame: renderGame
  };
})(window);
