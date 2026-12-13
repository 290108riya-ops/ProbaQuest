/**
 * js/module2.js
 * Module 2: Conditional Probability & Bayes' Theorem
 * Tabs: LEARN (Clickable Venn, Live Tree + 1000-dot Natural Frequency Grid, Medical Sliders),
 *       TRY IT, PLAY (Detective Bayes: The Case of the Faulty Factory), MASTERY QUIZ
 */
(function (root) {
  'use strict';

  root.PQ = root.PQ || {};
  var M = root.PQ.Math;

  function draw1000DotGrid(canvas, tp, fn, fp, tn) {
    if (!canvas) return;
    var ctx = canvas.getContext('2d');
    if (!ctx) return;
    var cols = 40;
    var rows = 25;
    var w = canvas.width;
    var h = canvas.height;
    ctx.clearRect(0, 0, w, h);

    var cellW = w / cols;
    var cellH = h / rows;
    var radius = Math.min(cellW, cellH) * 0.34;

    // Build ordered list of 1000 dot categories
    var idx = 0;
    for (var r = 0; r < rows; r++) {
      for (var c = 0; c < cols; c++) {
        var color = '#334155'; // True Negative (healthy, negative)
        if (idx < tp) color = '#34d399';        // True Positive (sick, +)
        else if (idx < tp + fn) color = '#fbbf24'; // False Negative (sick, -)
        else if (idx < tp + fn + fp) color = '#f472b6'; // False Positive (healthy, +)

        ctx.beginPath();
        ctx.arc((c + 0.5) * cellW, (r + 0.5) * cellH, radius, 0, Math.PI * 2);
        ctx.fillStyle = color;
        ctx.fill();
        idx++;
      }
    }
  }

  function renderLearn(container, onGoTab) {
    var vennSelection = 'both'; // 'Aonly' | 'both' | 'Bonly' | 'givenB'
    var prev = 2;    // % prevalence (0.5 to 20)
    var sens = 90;   // % sensitivity (50 to 99)
    var fpr = 8;     // % false positive rate (1 to 25)
    var exStep = 1;

    var workedSteps = [
      '<strong>Step 1 — State the Prior & Rates:</strong> Suppose 5% of emails are Spam (Prior P(Spam) = 0.05; P(Normal) = 0.95). A filter catches 90% of Spam (P(Flag|Spam) = 0.90) and flags 10% of Normal emails (P(Flag|Normal) = 0.10).',
      '<strong>Step 2 — Imagine 1,000 Emails:</strong><br>• 50 are Spam → 90% of 50 = <strong>45 True Positives</strong>.<br>• 950 are Normal → 10% of 950 = <strong>95 False Positives</strong>.',
      '<strong>Step 3 — Find Total Flagged P(Flag):</strong> Total flagged = 45 + 95 = 140 emails (or 0.05×0.90 + 0.95×0.10 = 0.140).',
      '<strong>Step 4 — Compute Posterior P(Spam | Flag):</strong><br>P(Spam | Flag) = 45 / 140 = <strong>9/28 ≈ 32.1%</strong>! Even though the filter flagged it, 67.9% of flagged emails in this case are false alarms because Normal emails outnumber Spam 19-to-1.'
    ];

    function render() {
      // Venn data: 100 students: 20 Robotics only, 15 Both, 25 Chess only, 40 Neither
      var vennInfo = {
        Aonly: { title: 'Robotics Only (A without B)', val: '20 students', desc: 'In circle A, outside circle B.' },
        both: { title: 'Robotics AND Chess (A ∩ B)', val: '15 students', desc: 'The overlap! Out of 40 Chess players (15+25), 15 also do Robotics → P(A | B) = 15/40 = 3/8 = 37.5%.' },
        Bonly: { title: 'Chess Only (B without A)', val: '25 students', desc: 'In circle B, outside circle A.' },
        givenB: { title: 'Conditioned on B ("Given Chess")', val: 'Universe shrinks to 40!', desc: 'We ignore everyone outside B! New denominator = 15 + 25 = 40. So P(A | B) = 15 / 40 = 37.5%.' }
      }[vennSelection];

      // 1000-dot Medical Test Calculations
      var sick = Math.round(1000 * (prev / 100));
      var healthy = 1000 - sick;
      var tp = Math.round(sick * (sens / 100));
      var fn = sick - tp;
      var fp = Math.round(healthy * (fpr / 100));
      var tn = healthy - fp;
      var totalPos = tp + fp;
      var posterior = totalPos > 0 ? (tp / totalPos) : 0;

      container.innerHTML = '' +
        '<div class="lesson-grid">' +
          '<div class="panel">' +
            '<h2>1. Conditional Probability P(A | B)</h2>' +
            '<p><strong>Conditional probability</strong> means the chance of A happening <em>given that B already happened</em>. Knowing B happened shrinks our sample space to only outcomes in B.</p>' +
            '<div class="formula-box"><div class="formula-math">P(A | B) = P(A and B) / P(B)</div><small>Read "|" as "given". We divide the overlap by the new universe B.</small></div>' +
          '</div>' +
          '<div class="panel">' +
            '<h2>2. Bayes\' Theorem: Prior → Posterior</h2>' +
            '<p>Bayes\' theorem flips conditional probabilities so we can update our belief (<strong>Prior</strong>) when new evidence arrives (<strong>Posterior</strong>):</p>' +
            '<div class="formula-box pink"><div class="formula-math">P(A | B) = [ P(B | A) × P(A) ] / P(B)</div><small>P(A) = Prior · P(B|A) = Likelihood · P(B) = Total Evidence · P(A|B) = Posterior</small></div>' +
          '</div>' +
        '</div>' +

        '<div class="lesson-grid">' +
          '<div class="panel">' +
            '<h3>Interactive Venn Diagram (Click a Region!)</h3>' +
            '<svg viewBox="0 0 360 200" style="width:100%; max-width:360px; display:block; margin:0 auto;" role="img" aria-label="Interactive Venn diagram for events A and B">' +
              '<rect x="4" y="4" width="352" height="192" rx="14" fill="rgba(15,23,42,0.5)" stroke="rgba(148,163,184,0.3)" />' +
              '<text x="16" y="24" fill="#94a3b8" font-size="11">Total = 100 (40 neither)</text>' +
              '<circle cx="135" cy="105" r="68" fill="' + (vennSelection === 'Aonly' ? 'rgba(34,211,238,0.45)' : 'rgba(34,211,238,0.18)') + '" stroke="#22d3ee" stroke-width="2.5" style="cursor:pointer" id="venn-a" />' +
              '<circle cx="225" cy="105" r="68" fill="' + (vennSelection === 'Bonly' || vennSelection === 'givenB' ? 'rgba(244,114,182,0.4)' : 'rgba(244,114,182,0.18)') + '" stroke="#f472b6" stroke-width="2.5" style="cursor:pointer" id="venn-b" />' +
              '<path d="M180,53 A68,68 0 0,1 180,157 A68,68 0 0,1 180,53" fill="' + (vennSelection === 'both' || vennSelection === 'givenB' ? 'rgba(52,211,153,0.55)' : 'rgba(52,211,153,0.22)') + '" stroke="#34d399" stroke-width="2" style="cursor:pointer" id="venn-both" />' +
              '<text x="95" y="108" fill="#f1f5f9" font-size="14" font-weight="bold" pointer-events="none">20</text>' +
              '<text x="172" y="108" fill="#ffffff" font-size="15" font-weight="bold" pointer-events="none">15</text>' +
              '<text x="248" y="108" fill="#f1f5f9" font-size="14" font-weight="bold" pointer-events="none">25</text>' +
              '<text x="72" y="50" fill="#22d3ee" font-size="12" font-weight="bold">A: Robotics</text>' +
              '<text x="235" y="50" fill="#f472b6" font-size="12" font-weight="bold">B: Chess</text>' +
            '</svg>' +
            '<div class="answer-row" style="justify-content:center; margin-top:10px;">' +
              '<button type="button" class="btn btn-sm btn-secondary" id="btn-given-b">Focus on "Given B" (P(A|B))</button>' +
            '</div>' +
            '<div class="explanation-box"><strong>' + vennInfo.title + '</strong> (' + vennInfo.val + ')<br>' + vennInfo.desc + '</div>' +
          '</div>' +

          '<div class="panel">' +
            '<h3>Interactive Probability Tree (Live from Sliders)</h3>' +
            '<svg viewBox="0 0 380 215" style="width:100%; display:block;" role="img" aria-label="Probability tree diagram for medical test">' +
              '<circle cx="24" cy="108" r="6" fill="#22d3ee" />' +
              '<line x1="30" y1="108" x2="155" y2="55" stroke="#34d399" stroke-width="2.5" />' +
              '<line x1="30" y1="108" x2="155" y2="160" stroke="#94a3b8" stroke-width="2.5" />' +
              '<text x="65" y="72" fill="#34d399" font-size="11" font-weight="bold">Sick: ' + prev + '% (' + sick + ')</text>' +
              '<text x="58" y="152" fill="#cbd5e1" font-size="11" font-weight="bold">Healthy: ' + (100 - prev) + '% (' + healthy + ')</text>' +

              '<line x1="160" y1="55" x2="285" y2="30" stroke="#34d399" stroke-width="2" />' +
              '<line x1="160" y1="55" x2="285" y2="80" stroke="#fbbf24" stroke-width="2" />' +
              '<text x="180" y="34" fill="#34d399" font-size="10.5">+ Test (' + sens + '%) → TP: ' + tp + '</text>' +
              '<text x="180" y="78" fill="#fbbf24" font-size="10.5">− Test (' + (100 - sens) + '%) → FN: ' + fn + '</text>' +

              '<line x1="160" y1="160" x2="285" y2="135" stroke="#f472b6" stroke-width="2" />' +
              '<line x1="160" y1="160" x2="285" y2="185" stroke="#64748b" stroke-width="2" />' +
              '<text x="180" y="138" fill="#f472b6" font-size="10.5">+ Test (' + fpr + '%) → FP: ' + fp + '</text>' +
              '<text x="180" y="186" fill="#94a3b8" font-size="10.5">− Test (' + (100 - fpr) + '%) → TN: ' + tn + '</text>' +
            '</svg>' +
            '<div class="formula-box amber" style="margin-top:8px;">' +
              '<strong>Posterior P(Sick | + Test)</strong> = TP / (TP + FP) = ' + tp + ' / ' + totalPos + ' = <strong>' + (posterior * 100).toFixed(1) + '%</strong>' +
            '</div>' +
          '</div>' +
        '</div>' +

        '<div class="panel">' +
          '<h2>Medical Test Lab: 1,000-Dot Natural Frequency Grid</h2>' +
          '<p>Drag the sliders to see why even an accurate test can produce surprising results when a condition is rare!</p>' +
          '<div class="lesson-grid">' +
            '<div>' +
              '<div class="slider-row">' +
                '<label for="sl-prev">Prevalence P(Disease): <strong>' + prev + '%</strong> (' + sick + ' of 1,000 people)</label>' +
                '<input id="sl-prev" type="range" min="1" max="25" step="1" value="' + prev + '" />' +
              '</div>' +
              '<div class="slider-row">' +
                '<label for="sl-sens">Sensitivity P(+ | Disease): <strong>' + sens + '%</strong></label>' +
                '<input id="sl-sens" type="range" min="50" max="99" step="1" value="' + sens + '" />' +
              '</div>' +
              '<div class="slider-row">' +
                '<label for="sl-fpr">False Positive Rate P(+ | Healthy): <strong>' + fpr + '%</strong></label>' +
                '<input id="sl-fpr" type="range" min="1" max="25" step="1" value="' + fpr + '" />' +
              '</div>' +
              '<div style="display:flex; flex-wrap:wrap; gap:10px; font-size:0.86rem; margin-top:8px;">' +
                '<span style="color:#34d399;">● True Positive: <strong>' + tp + '</strong></span>' +
                '<span style="color:#fbbf24;">● False Negative: <strong>' + fn + '</strong></span>' +
                '<span style="color:#f472b6;">● False Positive: <strong>' + fp + '</strong></span>' +
                '<span style="color:#94a3b8;">● True Negative: <strong>' + tn + '</strong></span>' +
              '</div>' +
              '<div class="bar-compare" style="margin-top:14px;">' +
                '<div><small>Prior P(Disease): ' + prev + '%</small><div class="bar-track"><div class="bar-fill" style="width:' + Math.max(4, prev) + '%; background:var(--neon-cyan);">' + prev + '%</div></div></div>' +
                '<div><small>Posterior P(Disease | +): ' + (posterior * 100).toFixed(1) + '%</small><div class="bar-track"><div class="bar-fill" style="width:' + Math.max(4, posterior * 100) + '%; background:var(--neon-green);">' + (posterior * 100).toFixed(1) + '%</div></div></div>' +
              '</div>' +
            '</div>' +
            '<div style="display:flex; flex-direction:column; align-items:center;">' +
              '<canvas id="m2-dot-grid" class="dot-grid-canvas" width="480" height="300" aria-label="1000-dot natural frequency grid"></canvas>' +
              '<small style="color:var(--text-muted); margin-top:6px;">Each dot = 1 person out of 1,000. Compare Green dots to Green + Pink dots!</small>' +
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
            '<button type="button" class="btn btn-primary btn-sm" id="m2-ex-next" ' + (exStep >= workedSteps.length ? 'disabled' : '') + '>Next step →</button>' +
            '<button type="button" class="btn btn-secondary btn-sm" id="m2-ex-reset">Reset Steps</button>' +
            '<button type="button" class="btn btn-success btn-sm" id="m2-lesson-done">✓ Mark Lesson Complete (+20 XP)</button>' +
            '<button type="button" class="btn btn-accent btn-sm" id="m2-go-try">Go to Try It →</button>' +
          '</div>' +
        '</div>';

      draw1000DotGrid(container.querySelector('#m2-dot-grid'), tp, fn, fp, tn);

      container.querySelector('#venn-a').addEventListener('click', function () { vennSelection = 'Aonly'; render(); });
      container.querySelector('#venn-b').addEventListener('click', function () { vennSelection = 'Bonly'; render(); });
      container.querySelector('#venn-both').addEventListener('click', function () { vennSelection = 'both'; render(); });
      container.querySelector('#btn-given-b').addEventListener('click', function () { vennSelection = 'givenB'; render(); });

      container.querySelector('#sl-prev').addEventListener('input', function (e) { prev = parseInt(e.target.value, 10); render(); });
      container.querySelector('#sl-sens').addEventListener('input', function (e) { sens = parseInt(e.target.value, 10); render(); });
      container.querySelector('#sl-fpr').addEventListener('input', function (e) { fpr = parseInt(e.target.value, 10); render(); });

      container.querySelector('#m2-ex-next').addEventListener('click', function () {
        root.PQ.Sound.click();
        if (exStep < workedSteps.length) exStep++;
        if (exStep === workedSteps.length) root.PQ.State.markLearnDone(2);
        render();
      });
      container.querySelector('#m2-ex-reset').addEventListener('click', function () { exStep = 1; render(); });
      container.querySelector('#m2-lesson-done').addEventListener('click', function () {
        root.PQ.State.markLearnDone(2);
        root.PQ.Sound.correct();
        onGoTab('try');
      });
      container.querySelector('#m2-go-try').addEventListener('click', function () {
        root.PQ.State.markLearnDone(2);
        onGoTab('try');
      });
    }

    render();
  }

  /* ========================================================================
     PLAY TAB: "Detective Bayes: The Case of the Faulty Factory" (5 Cases)
     ======================================================================== */
  function renderGame(container) {
    var cases = [
      {
        num: 1,
        title: 'Case 1: The Cracked Widget',
        story: 'A cracked widget turned up on the loading dock. Two stamping presses make all widgets.',
        suspects: [
          { name: 'Press Alpha', priorPct: 60, ratePct: 2, clue: 'Factory Log: Press Alpha produces 60% of total widgets, with a 2% defect rate.' },
          { name: 'Press Beta', priorPct: 40, ratePct: 6, clue: 'Maintenance Note: Press Beta produces 40% of widgets, but has a 6% defect rate.' }
        ],
        evidenceLabel: 'Defect',
        question: 'What is the posterior probability P(Press Beta | Defect)?',
        culpritIndex: 1, // Alpha: 1.2%, Beta: 2.4% -> Beta = 2/3
        twist: null
      },
      {
        num: 2,
        title: 'Case 2: The Missing Barcode',
        story: 'A shipping box arrived with an unreadable barcode. Two packing lines handle shipments.',
        suspects: [
          { name: 'Line North', priorPct: 70, ratePct: 5, clue: 'Scanner Log: Line North packs 70% of boxes and smudges 5% of barcodes.' },
          { name: 'Line South', priorPct: 30, ratePct: 5, clue: 'Shift Report: Line South packs 30% of boxes and also smudges 5% of barcodes.' }
        ],
        evidenceLabel: 'Smudged',
        question: 'What is the posterior probability P(Line North | Smudged)?',
        culpritIndex: 0, // Equal defect rates -> prior wins! 3.5 / 5.0 = 7/10
        twist: 'Notice! When both lines have the same error rate, the larger prior (70%) stays 70%!'
      },
      {
        num: 3,
        title: 'Case 3: The Night-Shift Saboteur',
        story: 'A faulty circuit board sparked in testing. Compare Day Robot vs. Night Robot.',
        suspects: [
          { name: 'DayBot-X', priorPct: 80, ratePct: 1, clue: 'Shift Schedule: DayBot-X makes 80% of boards with only a 1% spark rate.' },
          { name: 'NightBot-Z', priorPct: 20, ratePct: 12, clue: 'Power Log: NightBot-Z makes 20% of boards, with a high 12% spark rate.' }
        ],
        evidenceLabel: 'Spark',
        question: 'What is the posterior probability P(NightBot-Z | Spark)?',
        culpritIndex: 1, // Day: 0.8%, Night: 2.4% -> 2.4 / 3.2 = 3/4 = 75%
        twist: null
      },
      {
        num: 4,
        title: 'Case 4: The Surprising Laser Scanner (Base-Rate Trap!)',
        story: 'A high-tech scanner alarms POSITIVE for a micro-crack! Should the engineer assume the part is actually cracked?',
        suspects: [
          { name: 'Actually Cracked', priorPct: 2, ratePct: 95, clue: 'Quality History: Only 2% of parts actually have micro-cracks! The scanner catches 95% of real cracks.' },
          { name: 'Actually Healthy (False Alarm)', priorPct: 98, ratePct: 10, clue: 'Calibration Sheet: 98% of parts are healthy, and the scanner gives a 10% false-positive alarm rate.' }
        ],
        evidenceLabel: 'Alarm +',
        question: 'What is the posterior probability P(Actually Cracked | Alarm +)?',
        culpritIndex: 1, // Cracked: 0.02*0.95 = 0.019; Healthy: 0.98*0.10 = 0.098 -> 19 / 117 ≈ 16.2% (still probably healthy!)
        twist: 'SURPRISE RESULT! Even with a 95% accurate scanner, P(Cracked | +) is only 19/117 ≈ 16.2%! Most alarms are false positives because 98% of parts are healthy.'
      },
      {
        num: 5,
        title: 'Case 5: The Final Paint-Booth Mystery',
        story: 'A luxury car hood has a bubble in the clear coat. Identify the most likely booth!',
        suspects: [
          { name: 'Booth Emerald', priorPct: 30, ratePct: 8, clue: 'Paint Log: Booth Emerald paints 30% of hoods with an 8% bubble rate.' },
          { name: 'Booth Cobalt', priorPct: 70, ratePct: 4, clue: 'Paint Log: Booth Cobalt paints 70% of hoods with a 4% bubble rate.' }
        ],
        evidenceLabel: 'Bubble',
        question: 'What is the posterior probability P(Booth Cobalt | Bubble)?',
        culpritIndex: 1, // Emerald: 2.4%, Cobalt: 2.8% -> 2.8 / 5.2 = 7/13 ≈ 53.8%
        twist: 'Even though Booth Cobalt has HALF the bubble rate, it paints so many more cars (70%) that it caused slightly more total bubbles (28 vs 24 per 1,000)!'
      }
    ];

    var cIdx = 0;
    var cluesFound = [false, false];
    var treeChecked = false;
    var caseSolved = false;
    var solvedCount = 0;
    var lastCaseOk = false;

    function getRank(solved) {
      if (solved >= 5) return '👑 Chief Detective';
      if (solved >= 3) return '🕵️ Inspector';
      return '🔎 Rookie Detective';
    }

    function render() {
      if (cIdx >= cases.length) {
        root.PQ.State.recordGame(2, solvedCount * 100);
        if (solvedCount >= 4) root.PQ.Confetti.launch(100);
        container.innerHTML = '' +
          '<div class="panel" style="text-align:center;">' +
            '<h2>🕵️ Investigation Complete!</h2>' +
            '<p style="font-size:1.8rem; font-weight:900; color:var(--neon-amber);">Rank: ' + getRank(solvedCount) + '</p>' +
            '<p>You solved <strong>' + solvedCount + ' / ' + cases.length + '</strong> factory mysteries using Bayes\' Theorem!</p>' +
            '<button type="button" class="btn btn-primary" id="db-replay">🔄 Investigate Again</button>' +
          '</div>';
        container.querySelector('#db-replay').addEventListener('click', function () {
          cIdx = 0; cluesFound = [false, false]; treeChecked = false; caseSolved = false; solvedCount = 0;
          render();
        });
        return;
      }

      var c = cases[cIdx];
      var s0 = c.suspects[0];
      var s1 = c.suspects[1];

      // Exact out of 10,000 items for clean integer tree values:
      var j0 = s0.priorPct * s0.ratePct; // out of 10,000
      var j1 = s1.priorPct * s1.ratePct;
      var jTot = j0 + j1;
      // Target asked in question:
      var askIdx = (c.num === 1 || c.num === 3 || c.num === 5) ? 1 : 0;
      var targetJoint = askIdx === 0 ? j0 : j1;
      var simpPost = M.simplifyFraction(targetJoint, jTot);
      var postPct0 = (j0 / jTot) * 100;
      var postPct1 = (j1 / jTot) * 100;

      var allClues = cluesFound[0] && cluesFound[1];

      container.innerHTML = '' +
        '<div class="game-hud">' +
          '<span class="hud-item">🕵️ ' + c.title + ' (' + (cIdx + 1) + '/' + cases.length + ')</span>' +
          '<span class="hud-item">Rank: <strong style="color:var(--neon-amber);">' + getRank(solvedCount) + '</strong></span>' +
          '<span class="hud-item">Cases Solved: <strong>' + solvedCount + '</strong></span>' +
        '</div>' +
        '<div class="panel">' +
          '<p style="font-size:1.05rem;">' + c.story + '</p>' +
          '<h3>Step 1: Gather Evidence (Click Both Clues)</h3>' +
          '<div class="answer-row">' +
            '<button type="button" class="btn ' + (cluesFound[0] ? 'btn-success' : 'btn-primary') + '" id="db-clue-0">' + (cluesFound[0] ? '✓ ' : '🔍 ') + 'Inspect ' + s0.name + '</button>' +
            '<button type="button" class="btn ' + (cluesFound[1] ? 'btn-success' : 'btn-primary') + '" id="db-clue-1">' + (cluesFound[1] ? '✓ ' : '🔍 ') + 'Inspect ' + s1.name + '</button>' +
          '</div>' +
          (cluesFound[0] ? '<div class="hint-box">📋 ' + s0.clue + '</div>' : '') +
          (cluesFound[1] ? '<div class="hint-box">📋 ' + s1.clue + '</div>' : '') +

          (allClues ? '' +
            '<hr style="border:none; border-top:1px solid var(--border-subtle); margin:18px 0;">' +
            '<h3>Step 2: Fill In the Tree Diagram (Out of 10,000 items)</h3>' +
            '<p style="color:var(--text-secondary); font-size:0.92rem;">Multiply each suspect\'s count out of 10,000 (e.g. 60% of 10,000 = 6,000) by its ' + c.evidenceLabel + ' rate:</p>' +
            '<div class="lesson-grid">' +
              '<div class="formula-box" style="margin:0;">' +
                '<strong>' + s0.name + '</strong>: ' + (s0.priorPct * 100) + ' items × ' + s0.ratePct + '% = ' +
                '<input id="db-j0" class="frac-box" type="number" placeholder="?" value="' + (treeChecked ? j0 : '') + '" ' + (treeChecked ? 'disabled' : '') + ' /> ' + c.evidenceLabel +
              '</div>' +
              '<div class="formula-box pink" style="margin:0;">' +
                '<strong>' + s1.name + '</strong>: ' + (s1.priorPct * 100) + ' items × ' + s1.ratePct + '% = ' +
                '<input id="db-j1" class="frac-box" type="number" placeholder="?" value="' + (treeChecked ? j1 : '') + '" ' + (treeChecked ? 'disabled' : '') + ' /> ' + c.evidenceLabel +
              '</div>' +
            '</div>' +
            (!treeChecked ? '<div class="answer-row" style="margin-top:12px;"><button type="button" class="btn btn-secondary" id="db-check-tree">Check Tree Numbers</button></div>' : '')
          : '') +

          (treeChecked ? '' +
            '<hr style="border:none; border-top:1px solid var(--border-subtle); margin:18px 0;">' +
            '<h3>Step 3: Calculate Posterior & Name the Culprit</h3>' +
            '<p>Total ' + c.evidenceLabel + ' items = ' + j0 + ' + ' + j1 + ' = <strong>' + jTot + '</strong>.</p>' +
            '<p><strong>' + c.question + '</strong> (Enter fraction, decimal, or %)</p>' +
            '<div class="answer-row">' +
              '<input id="db-post-in" class="input-field" type="text" placeholder="e.g. ' + M.formatFraction(simpPost.num, simpPost.den) + ' or ' + M.formatPercent(simpPost.num / simpPost.den, 1) + '" ' + (caseSolved ? 'disabled' : '') + ' />' +
              '<label for="db-culprit" class="sr-only">Most likely cause</label>' +
              '<select id="db-culprit" class="input-field" ' + (caseSolved ? 'disabled' : '') + '>' +
                '<option value="">-- Most Likely Cause --</option>' +
                '<option value="0">' + s0.name + '</option>' +
                '<option value="1">' + s1.name + '</option>' +
              '</select>' +
              (!caseSolved ? '<button type="button" class="btn btn-accent" id="db-solve">Submit Verdict</button>' : '') +
            '</div>'
          : '') +

          (caseSolved ? '' +
            '<div class="feedback-box ' + (lastCaseOk ? 'correct' : 'wrong') + '">' +
              (lastCaseOk ? '<strong>Case Cracked! 🕵️‍♂️</strong> +30 XP! ' : '<strong>Case Closed (Review):</strong> ') +
              'Exact posterior = <strong>' + M.formatFraction(simpPost.num, simpPost.den) + ' (' + M.formatPercent(simpPost.num / simpPost.den, 1) + ')</strong>. Most likely cause: <strong>' + c.suspects[c.culpritIndex].name + '</strong>.' +
              (c.twist ? '<br><br>💡 <strong>' + c.twist + '</strong>' : '') +
            '</div>' +
            '<div class="panel" style="margin-top:14px; padding:16px;">' +
              '<h4 style="margin-top:0;">Prior vs. Posterior Belief Update</h4>' +
              '<div class="bar-compare">' +
                '<div><small>PRIOR (' + s0.name + ' vs ' + s1.name + '): ' + s0.priorPct + '% vs ' + s1.priorPct + '%</small>' +
                  '<div class="bar-track" style="display:flex;"><div class="bar-fill" style="width:' + s0.priorPct + '%; background:var(--neon-cyan);">' + s0.priorPct + '%</div><div class="bar-fill" style="width:' + s1.priorPct + '%; background:var(--neon-pink);">' + s1.priorPct + '%</div></div>' +
                '</div>' +
                '<div><small>POSTERIOR after evidence (' + s0.name + ' vs ' + s1.name + '): ' + postPct0.toFixed(1) + '% vs ' + postPct1.toFixed(1) + '%</small>' +
                  '<div class="bar-track" style="display:flex;"><div class="bar-fill" style="width:' + postPct0 + '%; background:var(--neon-cyan);">' + postPct0.toFixed(1) + '%</div><div class="bar-fill" style="width:' + postPct1 + '%; background:var(--neon-pink);">' + postPct1.toFixed(1) + '%</div></div>' +
                '</div>' +
              '</div>' +
            '</div>' +
            '<div class="answer-row"><button type="button" class="btn btn-primary" id="db-next-case">' + (cIdx === cases.length - 1 ? 'See Detective Rank →' : 'Next Case →') + '</button></div>'
          : '') +
        '</div>';

      container.querySelector('#db-clue-0').addEventListener('click', function () { root.PQ.Sound.click(); cluesFound[0] = true; render(); });
      container.querySelector('#db-clue-1').addEventListener('click', function () { root.PQ.Sound.click(); cluesFound[1] = true; render(); });

      var checkTreeBtn = container.querySelector('#db-check-tree');
      if (checkTreeBtn) {
        checkTreeBtn.addEventListener('click', function () {
          var v0 = parseInt(container.querySelector('#db-j0').value, 10);
          var v1 = parseInt(container.querySelector('#db-j1').value, 10);
          if (v0 === j0 && v1 === j1) {
            root.PQ.Sound.correct();
            treeChecked = true;
            render();
          } else {
            root.PQ.Sound.wrong();
            var warn = container.querySelector('#db-tree-err');
            if (!warn) {
              var div = document.createElement('div');
              div.id = 'db-tree-err';
              div.className = 'hint-box';
              div.textContent = 'Check your multiplication! Example: ' + (s0.priorPct * 100) + ' × ' + (s0.ratePct / 100) + ' = ' + j0 + ', and ' + (s1.priorPct * 100) + ' × ' + (s1.ratePct / 100) + ' = ' + j1 + '.';
              checkTreeBtn.parentElement.after(div);
            }
          }
        });
      }

      var solveBtn = container.querySelector('#db-solve');
      if (solveBtn) {
        solveBtn.addEventListener('click', function () {
          var postVal = container.querySelector('#db-post-in').value;
          var culVal = container.querySelector('#db-culprit').value;
          if (culVal === '') return;
          var check = M.answersMatch(postVal, { num: simpPost.num, den: simpPost.den });
          var culOk = parseInt(culVal, 10) === c.culpritIndex;
          lastCaseOk = check.matched && culOk;
          caseSolved = true;
          if (lastCaseOk) {
            solvedCount++;
            root.PQ.Sound.correct();
            root.PQ.State.addXP(30, true);
          } else {
            root.PQ.Sound.wrong();
            root.PQ.State.resetStreak();
          }
          render();
        });
      }

      var nextBtn = container.querySelector('#db-next-case');
      if (nextBtn) {
        nextBtn.addEventListener('click', function () {
          cIdx++;
          cluesFound = [false, false];
          treeChecked = false;
          caseSolved = false;
          render();
        });
      }
    }

    render();
  }

  root.PQ.Module2 = {
    id: 2,
    title: 'Conditional Probability & Bayes\' Theorem',
    icon: '🕵️',
    objective: 'Evaluate conditional probabilities and apply Bayes\' theorem to revise the probability of a cause in light of observed evidence.',
    gameTitle: 'Detective Bayes: The Case of the Faulty Factory',
    renderLearn: renderLearn,
    renderGame: renderGame
  };
})(window);
