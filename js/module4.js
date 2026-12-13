/**
 * js/module4.js
 * Module 4: BOSS RUSH Capstone (unlocks after earning the first 3 badges)
 * Tabs: LEARN (Strategy Guide + Interactive Classifier + Worked Example),
 *       TRY IT, PLAY (Timed Boss Rush vs Baron Variance), MASTERY QUIZ
 */
(function (root) {
  'use strict';

  root.PQ = root.PQ || {};
  var M = root.PQ.Math;

  function renderLearn(container, onGoTab) {
    var scenarios = [
      {
        text: 'You draw 2 socks from a dark drawer of 6 black and 4 white socks without putting the first back.',
        tool: 'dep',
        why: 'Dependent Events! No replacement changes the sample space from 10 to 9.'
      },
      {
        text: 'A factory alarm beeps on a part. You know the defect rate and the alarm accuracy—find P(Defective | Beep).',
        tool: 'bayes',
        why: 'Bayes\' Theorem! You are updating your prior defect probability with alarm evidence.'
      },
      {
        text: 'A raffle ticket costs $4, with a 1/50 chance to win $150. Should you buy it?',
        tool: 'ev',
        why: 'Expected Value! E(X) = (1/50)×150 − 4 = −$1.00 (disadvantageous).'
      }
    ];
    var scIdx = 0;
    var scFeedback = null;
    var exStep = 1;

    var workedSteps = [
      '<strong>Step 1 — Read the Question Goal:</strong> "A bag has 3 Gold and 7 Silver coins. You pay $2 to draw 2 coins without replacement. If both are Gold, you win $25. Is this game advantageous?"',
      '<strong>Step 2 — Use Module 1 (Dependent Events) to find P(Win):</strong><br>P(2 Gold without replacement) = (3/10) × (2/9) = 6/90 = <strong>1/15</strong>.',
      '<strong>Step 3 — Use Module 3 (Expected Value) to judge the game:</strong><br>Expected gross payout = (1/15) × $25 = $1.67. Subtract the $2 ticket: E(X) = $1.67 − $2.00 = <strong>−$0.33</strong>.',
      '<strong>Step 4 — Final Verdict:</strong> Since E(X) < 0, the game is <strong>disadvantageous</strong>! Combining tools solves multi-step problems effortlessly.'
    ];

    function render() {
      var cur = scenarios[scIdx];
      container.innerHTML = '' +
        '<div class="panel">' +
          '<h2>Grand Synthesis: Choosing the Right Probability Tool</h2>' +
          '<div class="lesson-grid" style="margin-bottom:0;">' +
            '<div class="formula-box"><strong>1. Sequence of Events?</strong><div class="formula-math">P(A)×P(B) or P(A)×P(B|A)</div><small>Ask: Does the first outcome change the second?</small></div>' +
            '<div class="formula-box pink"><strong>2. Revising Belief from Evidence?</strong><div class="formula-math">P(A|B) = P(B|A)P(A) / P(B)</div><small>Ask: Am I flipping "given" direction (Prior → Posterior)?</small></div>' +
            '<div class="formula-box amber"><strong>3. Judging Payoffs & Fairness?</strong><div class="formula-math">E(X) = Σ x · P(X = x)</div><small>Ask: What is the long-run average net gain?</small></div>' +
            '<div class="formula-box" style="border-left-color:var(--neon-green);"><strong>4. Boss Rush Tip</strong><div class="formula-math">Speed + Precision</div><small>Streak hits deal critical damage to Baron Variance!</small></div>' +
          '</div>' +
        '</div>' +

        '<div class="panel">' +
          '<h3>Interactive Strategy Classifier (' + (scIdx + 1) + '/' + scenarios.length + ')</h3>' +
          '<p style="font-size:1.05rem;">' + cur.text + '</p>' +
          '<div class="answer-row">' +
            '<button type="button" class="btn btn-primary btn-sm" data-tool="dep">Dependent Events (Mod 1)</button>' +
            '<button type="button" class="btn btn-accent btn-sm" data-tool="bayes">Bayes\' Theorem (Mod 2)</button>' +
            '<button type="button" class="btn btn-warning btn-sm" data-tool="ev">Expected Value (Mod 3)</button>' +
          '</div>' +
          (scFeedback ? '<div class="feedback-box ' + (scFeedback.ok ? 'correct' : 'wrong') + '">' + scFeedback.msg + '</div>' : '') +
          '<div class="answer-row" style="margin-top:10px;">' +
            '<button type="button" class="btn btn-secondary btn-sm" id="m4-next-sc">Next Scenario →</button>' +
          '</div>' +
        '</div>' +

        '<div class="panel">' +
          '<h2>Multi-Module Worked Example</h2>' +
          '<div class="worked-steps">' +
            workedSteps.slice(0, exStep).map(function (st, i) {
              return '<div class="worked-step ' + (i === exStep - 1 ? 'active-step' : '') + '">' + st + '</div>';
            }).join('') +
          '</div>' +
          '<div class="answer-row">' +
            '<button type="button" class="btn btn-primary btn-sm" id="m4-ex-next" ' + (exStep >= workedSteps.length ? 'disabled' : '') + '>Next step →</button>' +
            '<button type="button" class="btn btn-secondary btn-sm" id="m4-ex-reset">Reset Steps</button>' +
            '<button type="button" class="btn btn-success btn-sm" id="m4-lesson-done">✓ Mark Ready (+20 XP)</button>' +
            '<button type="button" class="btn btn-accent btn-sm" id="m4-go-play">Enter Boss Rush →</button>' +
          '</div>' +
        '</div>';

      container.querySelectorAll('[data-tool]').forEach(function (btn) {
        btn.addEventListener('click', function () {
          var chosen = btn.getAttribute('data-tool');
          var ok = chosen === cur.tool;
          if (ok) root.PQ.Sound.correct(); else root.PQ.Sound.wrong();
          scFeedback = { ok: ok, msg: (ok ? 'Exact match! ' : 'Not quite! ') + cur.why };
          render();
        });
      });

      container.querySelector('#m4-next-sc').addEventListener('click', function () {
        scIdx = (scIdx + 1) % scenarios.length;
        scFeedback = null;
        render();
      });

      container.querySelector('#m4-ex-next').addEventListener('click', function () {
        if (exStep < workedSteps.length) exStep++;
        if (exStep === workedSteps.length) root.PQ.State.markLearnDone(4);
        render();
      });
      container.querySelector('#m4-ex-reset').addEventListener('click', function () { exStep = 1; render(); });
      container.querySelector('#m4-lesson-done').addEventListener('click', function () {
        root.PQ.State.markLearnDone(4);
        root.PQ.Sound.correct();
        onGoTab('try');
      });
      container.querySelector('#m4-go-play').addEventListener('click', function () {
        root.PQ.State.markLearnDone(4);
        onGoTab('play');
      });
    }

    render();
  }

  /* ========================================================================
     PLAY TAB: "BOSS RUSH: Baron Variance's Gauntlet"
     ======================================================================== */
  function renderGame(container) {
    var bossMaxHp = 100;
    var state = {
      phase: 'intro', // 'intro' | 'battle' | 'victory' | 'defeat'
      bossHp: bossMaxHp,
      shields: 3,
      timeLeft: 120,
      timerId: null,
      streak: 0,
      score: 0,
      question: null,
      lastLog: '',
      bossHitAnim: false
    };

    function clearTimer() {
      if (state.timerId) {
        clearInterval(state.timerId);
        state.timerId = null;
      }
    }

    function nextQuestion() {
      state.question = root.PQ.Questions.generateSet(4, 1)[0];
    }

    function startBattle() {
      clearTimer();
      state.phase = 'battle';
      state.bossHp = bossMaxHp;
      state.shields = 3;
      state.timeLeft = 120;
      state.streak = 0;
      state.score = 0;
      state.lastLog = 'Baron Variance challenges you! Answer accurately to drain his 100 HP!';
      nextQuestion();
      state.timerId = setInterval(function () {
        if (!document.body.contains(container)) {
          clearTimer();
          return;
        }
        state.timeLeft--;
        var tEl = container.querySelector('#boss-timer');
        if (tEl) tEl.textContent = state.timeLeft + 's';
        if (state.timeLeft <= 0) {
          clearTimer();
          state.phase = 'defeat';
          state.lastLog = 'Time expired before Baron Variance was defeated!';
          root.PQ.State.recordGame(4, state.score);
          render();
        }
      }, 1000);
      render();
    }

    function resolveAnswer(isCorrect) {
      if (isCorrect) {
        state.streak++;
        var dmg = state.streak >= 2 ? 25 : 20;
        state.bossHp = Math.max(0, state.bossHp - dmg);
        state.score += dmg * 10;
        state.bossHitAnim = true;
        root.PQ.Sound.bossHit();
        root.PQ.State.addXP(25, true);
        state.lastLog = '💥 Direct hit for ' + dmg + ' damage!' + (state.streak >= 2 ? ' (CRITICAL STREAK!)' : '');
        if (state.bossHp <= 0) {
          clearTimer();
          state.phase = 'victory';
          root.PQ.State.recordGame(4, state.score + state.timeLeft * 5);
          root.PQ.State.addXP(50, false);
          root.PQ.Confetti.launch(140);
          root.PQ.Sound.levelUp();
          render();
          return;
        }
      } else {
        state.streak = 0;
        state.shields--;
        state.bossHitAnim = false;
        root.PQ.Sound.wrong();
        root.PQ.State.resetStreak();
        var ansText = state.question.displayAnswer || state.question.options[state.question.correctIndex];
        state.lastLog = '🛡️ Baron Variance struck your shield! Correct answer was: ' + ansText;
        if (state.shields <= 0) {
          clearTimer();
          state.phase = 'defeat';
          root.PQ.State.recordGame(4, state.score);
          render();
          return;
        }
      }
      nextQuestion();
      render();
    }

    function bossSvg(hp) {
      var angry = hp > 40;
      return '' +
        '<svg viewBox="0 0 140 140" width="140" height="140" class="' + (state.bossHitAnim ? 'boss-shake' : '') + '" role="img" aria-label="Baron Variance Boss Character">' +
          '<rect x="18" y="24" width="104" height="96" rx="22" fill="#2e1065" stroke="#f472b6" stroke-width="4" />' +
          '<polygon points="34,26 48,6 60,26" fill="#fbbf24" />' +
          '<polygon points="80,26 92,6 106,26" fill="#fbbf24" />' +
          '<circle cx="52" cy="64" r="10" fill="#fb7185" />' +
          '<circle cx="88" cy="64" r="10" fill="#fb7185" />' +
          '<circle cx="52" cy="64" r="4" fill="#0f172a" />' +
          '<circle cx="88" cy="64" r="4" fill="#0f172a" />' +
          (angry
            ? '<path d="M46,96 Q70,84 94,96" stroke="#fbbf24" stroke-width="4" fill="none" />'
            : '<path d="M50,94 Q70,104 90,94" stroke="#22d3ee" stroke-width="4" fill="none" />') +
        '</svg>';
    }

    function render() {
      if (state.phase === 'intro') {
        container.innerHTML = '' +
          '<div class="panel" style="text-align:center;">' +
            '<h2>⚔️ BOSS RUSH: Baron Variance\'s Gauntlet</h2>' +
            '<p>Face a timed mix of questions from Modules 1, 2, and 3! Every correct answer blasts Baron Variance for <strong>20 HP</strong> (or <strong>25 HP</strong> on a streak). Defeat all 100 HP within <strong>120 seconds</strong> before losing your 3 shields!</p>' +
            '<button type="button" class="btn btn-accent btn-lg" id="boss-start">⚔️ Challenge Baron Variance</button>' +
          '</div>';
        container.querySelector('#boss-start').addEventListener('click', startBattle);
        return;
      }

      if (state.phase === 'victory' || state.phase === 'defeat') {
        clearTimer();
        var won = state.phase === 'victory';
        container.innerHTML = '' +
          '<div class="panel" style="text-align:center;">' +
            '<h2>' + (won ? '🏆 VICTORY! Baron Variance Defeated!' : '🛡️ Shields Shattered!') + '</h2>' +
            '<p style="font-size:2rem; font-weight:900; color:var(--neon-amber);">Battle Score: ' + state.score + '</p>' +
            '<p>' + state.lastLog + '</p>' +
            '<p>' + (won ? 'You conquered the Boss Rush! Head to the <strong>Mastery Quiz</strong> tab to claim your Grandmaster Badge!' : 'Brush up with Try It and challenge Baron Variance again!') + '</p>' +
            '<button type="button" class="btn btn-primary" id="boss-replay">🔄 Rematch</button>' +
          '</div>';
        container.querySelector('#boss-replay').addEventListener('click', startBattle);
        return;
      }

      var q = state.question;
      var shieldsHtml = '🛡️'.repeat(state.shields) + '💔'.repeat(3 - state.shields);

      var qHtml = '';
      if (q.type === 'mc') {
        qHtml = '<div class="mc-options">' +
          q.options.map(function (opt, i) {
            return '<button type="button" class="mc-btn" data-boss-mc="' + i + '">' + String.fromCharCode(65 + i) + '. ' + opt + '</button>';
          }).join('') +
        '</div>';
      } else {
        qHtml = '<div class="answer-row">' +
          '<input id="boss-num-in" class="input-field" type="text" placeholder="Fraction, decimal, or %" />' +
          '<button type="button" class="btn btn-accent" id="boss-attack-btn">⚡ Attack!</button>' +
        '</div>';
      }

      container.innerHTML = '' +
        '<div class="game-hud">' +
          '<span class="hud-item">Shields: ' + shieldsHtml + '</span>' +
          '<span class="hud-item">Streak: <strong style="color:var(--neon-cyan);">' + state.streak + '</strong></span>' +
          '<span class="hud-item">Score: <strong style="color:var(--neon-amber);">' + state.score + '</strong></span>' +
          '<span class="hud-item">⏱️ <strong id="boss-timer">' + state.timeLeft + 's</strong></span>' +
        '</div>' +
        '<div class="boss-arena">' +
          '<div style="text-align:center;">' + bossSvg(state.bossHp) + '</div>' +
          '<div>' +
            '<div style="display:flex; justify-content:space-between; margin-bottom:6px;"><strong>👾 Baron Variance</strong><strong>' + state.bossHp + ' / ' + bossMaxHp + ' HP</strong></div>' +
            '<div class="boss-hp-track"><div class="boss-hp-fill" style="width:' + state.bossHp + '%;"></div></div>' +
            '<p style="margin:10px 0 0; color:var(--text-secondary); font-size:0.92rem;">' + state.lastLog + '</p>' +
          '</div>' +
        '</div>' +
        '<div class="question-card">' +
          '<span class="q-pill" style="display:inline-block; margin-bottom:10px;">Module ' + q.module + ' Challenge</span>' +
          '<p class="question-prompt">' + q.prompt + '</p>' +
          qHtml +
        '</div>';

      if (q.type === 'mc') {
        container.querySelectorAll('[data-boss-mc]').forEach(function (btn) {
          btn.addEventListener('click', function () {
            var chosen = parseInt(btn.getAttribute('data-boss-mc'), 10);
            resolveAnswer(chosen === q.correctIndex);
          });
        });
      } else {
        var attack = function () {
          var val = container.querySelector('#boss-num-in').value;
          var check = M.answersMatch(val, q.answer);
          if (check.reason === 'invalid') return;
          resolveAnswer(check.matched);
        };
        container.querySelector('#boss-attack-btn').addEventListener('click', attack);
        container.querySelector('#boss-num-in').addEventListener('keydown', function (e) {
          if (e.key === 'Enter') attack();
        });
      }
    }

    render();
  }

  root.PQ.Module4 = {
    id: 4,
    title: 'Boss Rush: Grand Capstone',
    icon: '⚔️',
    objective: 'Synthesize independent/dependent rules, conditional Bayes reasoning, and expected value under timed Boss Rush pressure.',
    gameTitle: 'Boss Rush: Baron Variance',
    renderLearn: renderLearn,
    renderGame: renderGame
  };
})(window);
