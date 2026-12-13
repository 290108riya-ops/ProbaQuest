/**
 * js/module3.js
 * Module 3: Expected Value & Fair Games
 * Tabs: LEARN (Payoff-table builder, Law of Large Numbers live chart, worked example),
 *       TRY IT, PLAY (Carnival Casino - 6 booths, 50 tokens, 500-play sim), MASTERY QUIZ
 */
(function (root) {
  'use strict';

  root.PQ = root.PQ || {};
  var M = root.PQ.Math;

  function drawLLNChart(canvas, history, expectedVal) {
    if (!canvas) return;
    var ctx = canvas.getContext('2d');
    if (!ctx) return;
    var w = canvas.width;
    var h = canvas.height;
    ctx.clearRect(0, 0, w, h);

    var padL = 46, padR = 16, padT = 18, padB = 28;
    var plotW = w - padL - padR;
    var plotH = h - padT - padB;

    // Determine Y bounds
    var minY = expectedVal - 2;
    var maxY = expectedVal + 2;
    history.forEach(function (v) {
      if (v < minY) minY = v - 0.5;
      if (v > maxY) maxY = v + 0.5;
    });
    if (maxY - minY < 1) { maxY += 1; minY -= 1; }

    function toY(val) {
      return padT + ((maxY - val) / (maxY - minY)) * plotH;
    }

    // Axes
    ctx.strokeStyle = 'rgba(148,163,184,0.35)';
    ctx.lineWidth = 1;
    ctx.beginPath();
    ctx.moveTo(padL, padT);
    ctx.lineTo(padL, h - padB);
    ctx.lineTo(w - padR, h - padB);
    ctx.stroke();

    // Expected value dashed line
    var ey = toY(expectedVal);
    ctx.save();
    ctx.setLineDash([6, 4]);
    ctx.strokeStyle = '#fbbf24';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(padL, ey);
    ctx.lineTo(w - padR, ey);
    ctx.stroke();
    ctx.restore();

    ctx.fillStyle = '#fbbf24';
    ctx.font = 'bold 11px sans-serif';
    ctx.fillText('E(X)=' + expectedVal.toFixed(2), padL + 6, Math.max(padT + 12, ey - 6));

    ctx.fillStyle = '#94a3b8';
    ctx.font = '11px sans-serif';
    ctx.fillText(maxY.toFixed(1), 4, padT + 10);
    ctx.fillText(minY.toFixed(1), 4, h - padB);

    if (history.length === 0) {
      ctx.fillStyle = '#94a3b8';
      ctx.font = '13px sans-serif';
      ctx.fillText('Click Play 1, 10, 100, or 1000 rounds to simulate!', padL + 24, padT + plotH / 2);
      return;
    }

    // Running average curve
    ctx.strokeStyle = '#22d3ee';
    ctx.lineWidth = 2.4;
    ctx.beginPath();
    for (var i = 0; i < history.length; i++) {
      var x = padL + (history.length === 1 ? plotW / 2 : (i / (history.length - 1)) * plotW);
      var y = toY(history[i]);
      if (i === 0) ctx.moveTo(x, y);
      else ctx.lineTo(x, y);
    }
    ctx.stroke();

    ctx.fillStyle = '#cbd5e1';
    ctx.fillText('Rounds: ' + history.length, w - 105, h - 8);
  }

  function renderLearn(container, onGoTab) {
    var rows = [
      { label: 'Win Jackpot', value: 8, prob: 0.25 },
      { label: 'Small Win', value: 1, prob: 0.25 },
      { label: 'Lose Ticket', value: -2, prob: 0.50 }
    ];
    var simHistory = [];
    var simTotalNet = 0;
    var exStep = 1;

    var workedSteps = [
      '<strong>Step 1 — List net outcomes & probabilities:</strong> Suppose a raffle ticket costs $5. There are 100 tickets: 1 wins $200, 4 win $25, and 95 win $0.',
      '<strong>Step 2 — Subtract ticket cost for NET payoffs:</strong><br>• Grand prize net = $200 − $5 = <strong>+$195</strong> (p = 0.01)<br>• Runner-up net = $25 − $5 = <strong>+$20</strong> (p = 0.04)<br>• Non-winner net = $0 − $5 = <strong>−$5</strong> (p = 0.95)',
      '<strong>Step 3 — Multiply each value by its probability and add:</strong><br>E(X) = (195 × 0.01) + (20 × 0.04) + (−5 × 0.95) = 1.95 + 0.80 − 4.75 = <strong>−$2.00</strong>.',
      '<strong>Step 4 — Interpret:</strong> Since E(X) = −$2.00 < 0, this raffle is <strong>disadvantageous</strong> to the player (on average, you lose $2 per ticket).'
    ];

    function calcEV() {
      var pSum = 0;
      var ev = 0;
      rows.forEach(function (r) {
        pSum += r.prob;
        ev += r.value * r.prob;
      });
      return { pSum: pSum, ev: ev };
    }

    function runSim(n) {
      var stats = calcEV();
      if (Math.abs(stats.pSum - 1) > 0.02) return;
      for (var i = 0; i < n; i++) {
        var u = Math.random();
        var cum = 0;
        var outcome = rows[rows.length - 1].value;
        for (var j = 0; j < rows.length; j++) {
          cum += rows[j].prob;
          if (u <= cum) {
            outcome = rows[j].value;
            break;
          }
        }
        simTotalNet += outcome;
        simHistory.push(simTotalNet / (simHistory.length + 1));
      }
    }

    function render() {
      var stats = calcEV();
      var validProbs = Math.abs(stats.pSum - 1) <= 0.02;
      var verdict = !validProbs
        ? 'Probabilities must sum to 1.00 (currently ' + stats.pSum.toFixed(2) + ')'
        : Math.abs(stats.ev) < 0.005
          ? 'Fair Game (E = 0)'
          : stats.ev > 0
            ? 'Advantageous (E > 0)'
            : 'Disadvantageous (E < 0)';

      var rowsHtml = rows.map(function (r, idx) {
        return '<tr>' +
          '<td><input type="text" class="input-field" style="min-width:110px; padding:6px;" data-row-lbl="' + idx + '" value="' + r.label + '" aria-label="Outcome label ' + (idx + 1) + '" /></td>' +
          '<td><input type="number" step="0.5" class="frac-box" data-row-val="' + idx + '" value="' + r.value + '" aria-label="Net value ' + (idx + 1) + '" /></td>' +
          '<td><input type="number" step="0.05" min="0" max="1" class="frac-box" data-row-prob="' + idx + '" value="' + r.prob + '" aria-label="Probability ' + (idx + 1) + '" /></td>' +
          '<td>' + (r.value * r.prob).toFixed(2) + '</td>' +
        '</tr>';
      }).join('');

      var curAvg = simHistory.length ? simHistory[simHistory.length - 1].toFixed(3) : '—';

      container.innerHTML = '' +
        '<div class="lesson-grid">' +
          '<div class="panel">' +
            '<h2>1. Expected Value E(X)</h2>' +
            '<p><strong>Expected value</strong> is the long-run average result if you play a game over and over. Multiply each net payoff by its probability, then sum:</p>' +
            '<div class="formula-box"><div class="formula-math">E(X) = Σ [ x · P(X = x) ]</div><small>Tip: Always use <strong>net</strong> payoff (Prize − Ticket Cost)!</small></div>' +
          '</div>' +
          '<div class="panel">' +
            '<h2>2. Judging Games of Chance</h2>' +
            '<div class="formula-box amber"><div class="formula-math">E(X) = 0 → Fair Game</div><small>Neither player nor house has an edge.</small></div>' +
            '<div class="formula-box" style="border-left-color:var(--neon-green);"><div class="formula-math" style="color:var(--neon-green);">E(X) &gt; 0 → Advantageous</div><small>Player wins in the long run!</small></div>' +
            '<div class="formula-box pink"><div class="formula-math">E(X) &lt; 0 → Disadvantageous</div><small>House edge—player loses on average.</small></div>' +
          '</div>' +
        '</div>' +

        '<div class="lesson-grid">' +
          '<div class="panel">' +
            '<h3>Payoff-Table Builder</h3>' +
            '<p style="font-size:0.9rem; color:var(--text-secondary);">Edit net values ($) and probabilities (must sum to 1):</p>' +
            '<table class="data-table">' +
              '<thead><tr><th>Outcome</th><th>Net ($)</th><th>Prob</th><th>x · P(x)</th></tr></thead>' +
              '<tbody>' + rowsHtml + '</tbody>' +
            '</table>' +
            '<div class="answer-row">' +
              '<button type="button" class="btn btn-secondary btn-sm" id="m3-add-row">+ Add Row</button>' +
              '<button type="button" class="btn btn-secondary btn-sm" id="m3-reset-tbl">Reset Table</button>' +
            '</div>' +
            '<div class="formula-box" style="margin-top:10px;">' +
              'Sum of P = <strong>' + stats.pSum.toFixed(2) + '</strong> · ' +
              'E(X) = <strong>' + (validProbs ? '$' + stats.ev.toFixed(2) : '—') + '</strong><br>' +
              'Verdict: <strong>' + verdict + '</strong>' +
            '</div>' +
          '</div>' +

          '<div class="panel">' +
            '<h3>Law of Large Numbers Simulator</h3>' +
            '<p style="font-size:0.9rem; color:var(--text-secondary);">Watch the running average converge to E(X) as rounds grow!</p>' +
            '<div class="answer-row">' +
              '<button type="button" class="btn btn-primary btn-sm" id="m3-sim-1" ' + (!validProbs ? 'disabled' : '') + '>Play 1</button>' +
              '<button type="button" class="btn btn-primary btn-sm" id="m3-sim-10" ' + (!validProbs ? 'disabled' : '') + '>Play 10</button>' +
              '<button type="button" class="btn btn-accent btn-sm" id="m3-sim-100" ' + (!validProbs ? 'disabled' : '') + '>Play 100</button>' +
              '<button type="button" class="btn btn-accent btn-sm" id="m3-sim-1000" ' + (!validProbs ? 'disabled' : '') + '>Play 1,000</button>' +
              '<button type="button" class="btn btn-secondary btn-sm" id="m3-sim-reset">Clear</button>' +
            '</div>' +
            '<canvas id="m3-lln-canvas" width="480" height="230" style="width:100%; background:var(--bg-input); border-radius:12px; border:1px solid var(--border-subtle);" aria-label="Law of Large Numbers convergence chart"></canvas>' +
            '<p style="font-size:0.88rem; margin-top:8px;">Rounds played: <strong>' + simHistory.length + '</strong> · Running average: <strong style="color:var(--neon-cyan);">' + curAvg + '</strong> · Theoretical E(X): <strong style="color:var(--neon-amber);">' + stats.ev.toFixed(2) + '</strong></p>' +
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
            '<button type="button" class="btn btn-primary btn-sm" id="m3-ex-next" ' + (exStep >= workedSteps.length ? 'disabled' : '') + '>Next step →</button>' +
            '<button type="button" class="btn btn-secondary btn-sm" id="m3-ex-reset">Reset Steps</button>' +
            '<button type="button" class="btn btn-success btn-sm" id="m3-lesson-done">✓ Mark Lesson Complete (+20 XP)</button>' +
            '<button type="button" class="btn btn-accent btn-sm" id="m3-go-try">Go to Try It →</button>' +
          '</div>' +
        '</div>';

      drawLLNChart(container.querySelector('#m3-lln-canvas'), simHistory, stats.ev);

      container.querySelectorAll('[data-row-lbl]').forEach(function (inp) {
        inp.addEventListener('change', function () {
          rows[parseInt(inp.getAttribute('data-row-lbl'), 10)].label = inp.value;
        });
      });
      container.querySelectorAll('[data-row-val]').forEach(function (inp) {
        inp.addEventListener('change', function () {
          rows[parseInt(inp.getAttribute('data-row-val'), 10)].value = parseFloat(inp.value) || 0;
          simHistory = []; simTotalNet = 0;
          render();
        });
      });
      container.querySelectorAll('[data-row-prob]').forEach(function (inp) {
        inp.addEventListener('change', function () {
          rows[parseInt(inp.getAttribute('data-row-prob'), 10)].prob = parseFloat(inp.value) || 0;
          simHistory = []; simTotalNet = 0;
          render();
        });
      });

      container.querySelector('#m3-add-row').addEventListener('click', function () {
        rows.push({ label: 'Outcome ' + (rows.length + 1), value: 0, prob: 0 });
        render();
      });
      container.querySelector('#m3-reset-tbl').addEventListener('click', function () {
        rows = [
          { label: 'Win Jackpot', value: 8, prob: 0.25 },
          { label: 'Small Win', value: 1, prob: 0.25 },
          { label: 'Lose Ticket', value: -2, prob: 0.50 }
        ];
        simHistory = []; simTotalNet = 0;
        render();
      });

      container.querySelector('#m3-sim-1').addEventListener('click', function () { runSim(1); render(); });
      container.querySelector('#m3-sim-10').addEventListener('click', function () { runSim(10); render(); });
      container.querySelector('#m3-sim-100').addEventListener('click', function () { runSim(100); render(); });
      container.querySelector('#m3-sim-1000').addEventListener('click', function () { runSim(1000); render(); });
      container.querySelector('#m3-sim-reset').addEventListener('click', function () { simHistory = []; simTotalNet = 0; render(); });

      container.querySelector('#m3-ex-next').addEventListener('click', function () {
        root.PQ.Sound.click();
        if (exStep < workedSteps.length) exStep++;
        if (exStep === workedSteps.length) root.PQ.State.markLearnDone(3);
        render();
      });
      container.querySelector('#m3-ex-reset').addEventListener('click', function () { exStep = 1; render(); });
      container.querySelector('#m3-lesson-done').addEventListener('click', function () {
        root.PQ.State.markLearnDone(3);
        root.PQ.Sound.correct();
        onGoTab('try');
      });
      container.querySelector('#m3-go-try').addEventListener('click', function () {
        root.PQ.State.markLearnDone(3);
        onGoTab('try');
      });
    }

    render();
  }

  /* ========================================================================
     PLAY TAB: "Carnival Casino" (6 Booths, 50 Tokens, 500-Play Sim)
     ======================================================================== */
  function renderGame(container) {
    var booths = [
      {
        id: 0,
        name: 'Spinning Wheel',
        icon: '🎡',
        cost: 2,
        rules: '8 equal slices: 5 slices pay 4 tokens, 3 slices pay 0 tokens. Ticket: 2 tokens.',
        ev: 0.5,
        evFrac: '1/2',
        label: 'advantageous',
        outcomes: [{ net: 2, p: 5 / 8 }, { net: -2, p: 3 / 8 }]
      },
      {
        id: 1,
        name: 'Dice Toss',
        icon: '🎲',
        cost: 2,
        rules: 'Roll 1 fair 6-sided die: Roll a 6 to win 9 tokens; 1–5 pay 0. Ticket: 2 tokens.',
        ev: -0.5,
        evFrac: '-1/2',
        label: 'unfair',
        outcomes: [{ net: 7, p: 1 / 6 }, { net: -2, p: 5 / 6 }]
      },
      {
        id: 2,
        name: 'Card Draw',
        icon: '🃏',
        cost: 2,
        rules: 'Draw 1 card from a 52-card deck: Hearts (1/4) pay 8 tokens; other suits pay 0. Ticket: 2 tokens.',
        ev: 0,
        evFrac: '0',
        label: 'fair',
        outcomes: [{ net: 6, p: 0.25 }, { net: -2, p: 0.75 }]
      },
      {
        id: 3,
        name: 'Ball-Drop',
        icon: '🟡',
        cost: 3,
        rules: 'Drop into a box of 10 balls (3 Gold, 7 Gray): Gold pays 8 tokens, Gray pays 0. Ticket: 3 tokens.',
        ev: -0.6,
        evFrac: '-3/5',
        label: 'unfair',
        outcomes: [{ net: 5, p: 0.3 }, { net: -3, p: 0.7 }]
      },
      {
        id: 4,
        name: 'Coin Game',
        icon: '🪙',
        cost: 2,
        rules: 'Flip 2 fair coins: Get at least 1 Head (3/4 chance) to win 4 tokens; TT pays 0. Ticket: 2 tokens.',
        ev: 1.0,
        evFrac: '1',
        label: 'advantageous',
        outcomes: [{ net: 2, p: 0.75 }, { net: -2, p: 0.25 }]
      },
      {
        id: 5,
        name: 'Mystery Box',
        icon: '🎁',
        cost: 4,
        rules: '5 mystery boxes: 1 hides 15 tokens, 4 are empty (0 tokens). Ticket: 4 tokens.',
        ev: -1.0,
        evFrac: '-1',
        label: 'unfair',
        outcomes: [{ net: 11, p: 0.2 }, { net: -4, p: 0.8 }]
      }
    ];

    var tokens = 50;
    var activeId = 0;
    var evaluated = {}; // id -> { evCorrect, labelCorrect, choice, deltaTokens, sim500History, sim500Avg }
    var showFinal = false;

    function sampleOutcome(booth) {
      var u = Math.random();
      var cum = 0;
      for (var i = 0; i < booth.outcomes.length; i++) {
        cum += booth.outcomes[i].p;
        if (u <= cum) return booth.outcomes[i].net;
      }
      return booth.outcomes[booth.outcomes.length - 1].net;
    }

    function runBatch(booth, n) {
      var hist = [];
      var sum = 0;
      for (var i = 0; i < n; i++) {
        sum += sampleOutcome(booth);
        hist.push(sum / (i + 1));
      }
      return { total: sum, avg: sum / n, hist: hist };
    }

    function render() {
      var doneCount = Object.keys(evaluated).length;

      if (showFinal) {
        root.PQ.State.recordGame(3, tokens);
        if (tokens > 50) root.PQ.Confetti.launch(100);
        var rows = booths.map(function (b) {
          var res = evaluated[b.id] || {};
          var statusTag = b.label === 'unfair'
            ? '<span class="status-pill status-locked">RIGGED (E &lt; 0)</span>'
            : b.label === 'fair'
              ? '<span class="status-pill" style="background:rgba(34,211,238,0.18); color:var(--neon-cyan);">FAIR (E = 0)</span>'
              : '<span class="status-pill status-unlocked">ADVANTAGEOUS (E &gt; 0)</span>';
          return '<tr>' +
            '<td>' + b.icon + ' <strong>' + b.name + '</strong></td>' +
            '<td>' + (b.ev >= 0 ? '+' : '') + b.ev.toFixed(2) + '</td>' +
            '<td>' + statusTag + '</td>' +
            '<td>' + (res.choice === 'play' ? 'Played (' + (res.deltaTokens >= 0 ? '+' : '') + res.deltaTokens + ')' : 'Walked Away') + '</td>' +
            '<td>' + (res.evCorrect && res.labelCorrect ? '✅ Nailed' : '📝 Review') + '</td>' +
          '</tr>';
        }).join('');

        container.innerHTML = '' +
          '<div class="panel">' +
            '<h2 style="text-align:center;">🎪 Carnival Report: Which Booths Were Rigged?</h2>' +
            '<p style="text-align:center; font-size:1.5rem; font-weight:900; color:var(--neon-amber);">Final Tokens: ' + tokens + ' (Started with 50)</p>' +
            '<p style="text-align:center;">' + (tokens > 50 ? '🎉 Profit! You spotted the positive-expected-value booths and avoided the rigged traps!' : 'Try skipping the negative-EV booths and playing only the advantageous ones next time!') + '</p>' +
            '<table class="data-table">' +
              '<thead><tr><th>Booth</th><th>True E(X)</th><th>Verdict</th><th>Your Action</th><th>Accuracy</th></tr></thead>' +
              '<tbody>' + rows + '</tbody>' +
            '</table>' +
            '<div class="answer-row" style="justify-content:center; margin-top:16px;">' +
              '<button type="button" class="btn btn-primary" id="cc-replay">🔄 New Carnival Run</button>' +
            '</div>' +
          '</div>';
        container.querySelector('#cc-replay').addEventListener('click', function () {
          tokens = 50; activeId = 0; evaluated = {}; showFinal = false; render();
        });
        return;
      }

      var b = booths[activeId];
      var evData = evaluated[b.id];

      var gridHtml = '<div class="booth-grid">';
      booths.forEach(function (bt) {
        var isDone = Boolean(evaluated[bt.id]);
        gridHtml += '<button type="button" class="booth-card ' + (bt.id === activeId ? 'active' : '') + (isDone ? ' completed' : '') + '" data-booth="' + bt.id + '">' +
          '<div style="display:flex; justify-content:space-between; align-items:center;">' +
            '<span style="font-size:1.5rem;">' + bt.icon + '</span>' +
            '<span class="q-pill">' + (isDone ? '✓ Done' : bt.cost + ' tokens') + '</span>' +
          '</div>' +
          '<strong style="display:block; margin-top:6px;">' + bt.name + '</strong>' +
          '<small style="color:var(--text-muted);">' + (isDone ? 'E(X) = ' + bt.ev.toFixed(2) : 'Tap to inspect') + '</small>' +
        '</button>';
      });
      gridHtml += '</div>';

      container.innerHTML = '' +
        '<div class="game-hud">' +
          '<span class="hud-item">🎪 Carnival Casino</span>' +
          '<span class="hud-item">Tokens: <strong style="color:var(--neon-amber);">🪙 ' + tokens + '</strong> (Goal: &gt; 50)</span>' +
          '<span class="hud-item">Booths Checked: <strong>' + doneCount + '/6</strong></span>' +
          (doneCount === 6 ? '<button type="button" class="btn btn-success btn-sm" id="cc-finish-btn">See Rigged Booths Report →</button>' : '') +
        '</div>' +
        gridHtml +
        '<div class="panel">' +
          '<h3>' + b.icon + ' ' + b.name + ' <span class="q-pill">Ticket: ' + b.cost + ' tokens</span></h3>' +
          '<p style="font-size:1.05rem;">' + b.rules + '</p>' +
          (!evData ? '' +
            '<div class="lesson-grid" style="margin-bottom:10px;">' +
              '<div>' +
                '<label for="cc-ev-in"><strong>1. Compute Net E(X) per play:</strong></label><br>' +
                '<input id="cc-ev-in" class="input-field" type="text" placeholder="e.g. 0.5, -1/2, 0" style="margin-top:6px;" />' +
              '</div>' +
              '<div>' +
                '<label for="cc-lbl-in"><strong>2. Label this game:</strong></label><br>' +
                '<select id="cc-lbl-in" class="input-field" style="margin-top:6px;">' +
                  '<option value="">-- Choose Verdict --</option>' +
                  '<option value="advantageous">Advantageous (E &gt; 0)</option>' +
                  '<option value="fair">Fair (E = 0)</option>' +
                  '<option value="unfair">Unfair / Rigged (E &lt; 0)</option>' +
                '</select>' +
              '</div>' +
            '</div>' +
            '<p><strong>3. Decide your move:</strong></p>' +
            '<div class="answer-row">' +
              '<button type="button" class="btn btn-primary" id="cc-play-btn">🎲 Play 20 Rounds</button>' +
              '<button type="button" class="btn btn-secondary" id="cc-walk-btn">🚶 Walk Away</button>' +
            '</div>'
          : '' +
            '<div class="feedback-box ' + (evData.evCorrect && evData.labelCorrect ? 'correct' : 'wrong') + '">' +
              '<strong>Booth Evaluated!</strong> True E(X) = <strong>' + (b.ev >= 0 ? '+' : '') + b.ev.toFixed(2) + '</strong> (' + b.evFrac + ') → <strong>' + b.label.toUpperCase() + '</strong>.<br>' +
              'Your choice: <strong>' + (evData.choice === 'play' ? 'Played 20 rounds (Net: ' + (evData.deltaTokens >= 0 ? '+' : '') + evData.deltaTokens + ' tokens)' : 'Walked Away (0 token change)') + '</strong>.' +
            '</div>' +
            '<div class="answer-row" style="margin-top:12px;">' +
              '<button type="button" class="btn btn-accent btn-sm" id="cc-sim-500">📊 Run 500-Play Verification Sim</button>' +
              (doneCount < 6 ? '<button type="button" class="btn btn-primary btn-sm" id="cc-next-booth">Next Booth →</button>' : '<button type="button" class="btn btn-success btn-sm" id="cc-open-report">View "Which Booths Were Rigged?" →</button>') +
            '</div>' +
            (evData.sim500History
              ? '<div style="margin-top:14px;"><canvas id="cc-sim-canvas" width="480" height="200" style="width:100%; background:var(--bg-input); border-radius:12px; border:1px solid var(--border-subtle);"></canvas>' +
                '<p style="font-size:0.88rem; margin-top:6px;">500-play simulated average: <strong>' + evData.sim500Avg.toFixed(3) + '</strong> vs True E(X): <strong>' + b.ev.toFixed(2) + '</strong></p></div>'
              : '')
          ) +
        '</div>';

      if (evData && evData.sim500History) {
        drawLLNChart(container.querySelector('#cc-sim-canvas'), evData.sim500History, b.ev);
      }

      container.querySelectorAll('[data-booth]').forEach(function (btn) {
        btn.addEventListener('click', function () {
          activeId = parseInt(btn.getAttribute('data-booth'), 10);
          render();
        });
      });

      var finishTop = container.querySelector('#cc-finish-btn');
      if (finishTop) finishTop.addEventListener('click', function () { showFinal = true; render(); });

      function submitBooth(choice) {
        var evStr = container.querySelector('#cc-ev-in').value;
        var lbl = container.querySelector('#cc-lbl-in').value;
        var evCheck = M.answersMatch(evStr, { value: b.ev, tolerance: 0.05 });
        if (!evStr.trim() || !lbl) {
          var warn = container.querySelector('#cc-warn');
          if (!warn) {
            var d = document.createElement('div');
            d.id = 'cc-warn';
            d.className = 'hint-box';
            d.textContent = 'Please compute E(X) and choose a game label before deciding Play or Walk Away!';
            container.querySelector('#cc-play-btn').parentElement.after(d);
          }
          return;
        }
        var evOk = evCheck.matched;
        var lblOk = lbl === b.label;
        var delta = 0;
        if (choice === 'play') {
          var batch = runBatch(b, 20);
          delta = Math.round(batch.total);
          tokens = Math.max(0, tokens + delta);
        }
        if (evOk && lblOk) {
          root.PQ.Sound.correct();
          root.PQ.State.addXP(25, true);
        } else {
          root.PQ.Sound.wrong();
          root.PQ.State.resetStreak();
        }
        evaluated[b.id] = {
          evCorrect: evOk,
          labelCorrect: lblOk,
          choice: choice,
          deltaTokens: delta,
          sim500History: null,
          sim500Avg: null
        };
        render();
      }

      var playBtn = container.querySelector('#cc-play-btn');
      var walkBtn = container.querySelector('#cc-walk-btn');
      if (playBtn) playBtn.addEventListener('click', function () { submitBooth('play'); });
      if (walkBtn) walkBtn.addEventListener('click', function () { submitBooth('walk'); });

      var simBtn = container.querySelector('#cc-sim-500');
      if (simBtn) {
        simBtn.addEventListener('click', function () {
          root.PQ.Sound.click();
          var sim = runBatch(b, 500);
          evaluated[b.id].sim500History = sim.hist;
          evaluated[b.id].sim500Avg = sim.avg;
          render();
        });
      }

      var nextBooth = container.querySelector('#cc-next-booth');
      if (nextBooth) {
        nextBooth.addEventListener('click', function () {
          for (var i = 0; i < booths.length; i++) {
            if (!evaluated[i]) { activeId = i; break; }
          }
          render();
        });
      }

      var openReport = container.querySelector('#cc-open-report');
      if (openReport) openReport.addEventListener('click', function () { showFinal = true; render(); });
    }

    render();
  }

  root.PQ.Module3 = {
    id: 3,
    title: 'Expected Value & Fair Games',
    icon: '🎡',
    objective: 'Compute and interpret expected value to judge whether a game of chance is fair or advantageous.',
    gameTitle: 'Carnival Casino',
    renderLearn: renderLearn,
    renderGame: renderGame
  };
})(window);
