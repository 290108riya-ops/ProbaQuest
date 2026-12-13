/**
 * js/app.js
 * Short, quick, whimsical ProbaQuest UI:
 * - Home: Hero + 3 Objective Cards + 3 Mini-Lessons
 * - Practice: 1 question per screen, 3 hearts, visual tray, Step A (tap), Step B (fraction + hint), 1-line explanation
 */
(function (root) {
  'use strict';

  root.PQ = root.PQ || {};
  var M = root.PQ.Math;

  var currentView = 'home';

  function updateTopbar() {
    var st = root.PQ.State.get();
    var xpEl = document.getElementById('top-xp');
    if (xpEl) xpEl.textContent = st.xp;
  }

  function renderVisualTray(visual, celebrate) {
    if (!visual) return '';
    var bounceCls = celebrate ? ' celebrate-bounce' : '';
    if (visual.kind === 'marbles') {
      var html = '<div class="visual-tray" aria-label="Marbles in bag">';
      for (var i = 0; i < visual.red; i++) {
        html += '<span class="marble red' + (i === 0 ? bounceCls : '') + '">R</span>';
      }
      for (var j = 0; j < visual.blue; j++) {
        html += '<span class="marble blue' + (j === 0 ? bounceCls : '') + '">B</span>';
      }
      html += '<span class="toy-badge">' + (visual.replace ? '🔁 Put back' : '🚫 Keep out') + '</span></div>';
      return html;
    }
    if (visual.kind === 'die-coin') {
      return '<div class="visual-tray" aria-label="Die and coin">' +
        '<span class="toy-badge">🎲 ≥ ' + visual.threshold + '</span>' +
        '<span style="font-size:1.2rem;">+</span>' +
        '<span class="toy-badge">🪙 ' + visual.side + '</span>' +
      '</div>';
    }
    var cards = (visual.label || 'A♠ K♥').split(' ');
    return '<div class="visual-tray" aria-label="Playing cards">' +
      cards.map(function (c) {
        var isRed = c.indexOf('♥') !== -1 || c.indexOf('♦') !== -1;
        return '<span class="mini-card ' + (isRed ? 'red' : '') + '">' + c + '</span>';
      }).join('') +
      '<span class="toy-badge">' + (visual.replace ? '🔁 Put back' : '🚫 Keep out') + '</span>' +
    '</div>';
  }

  function renderHome(main) {
    main.innerHTML = '' +
      '<section class="hero-card">' +
        '<div class="hero-mascot" aria-hidden="true">🎲</div>' +
        '<h1>ProbaQuest</h1>' +
        '<p class="hero-sub">Quick, zero-gravity probability practice. Spot the rule, tap, and solve!</p>' +
        '<button type="button" class="btn btn-peach btn-lg" id="btn-start-practice">🚀 Start 5-Q Practice</button>' +
      '</section>' +

      '<section aria-label="Learning Objectives">' +
        '<h2 class="section-title">3 Quick Goals</h2>' +
        '<div class="grid-3">' +
          '<article class="pastel-card card-peach">' +
            '<span class="card-num">1</span>' +
            '<h3>Spot it: Independent or Dependent?</h3>' +
            '<p>Check if the bag resets or shrinks.</p>' +
          '</article>' +
          '<article class="pastel-card card-lavender">' +
            '<span class="card-num">2</span>' +
            '<h3>Pick the right formula.</h3>' +
            '<p>Same denominator, or shrink by 1.</p>' +
          '</article>' +
          '<article class="pastel-card card-mint">' +
            '<span class="card-num">3</span>' +
            '<h3>Calculate the answer as a fraction.</h3>' +
            '<p>Multiply straight across and simplify!</p>' +
          '</article>' +
        '</div>' +
      '</section>' +

      '<section aria-label="Mini-Lessons">' +
        '<h2 class="section-title">3 Tiny Lessons</h2>' +
        '<div class="grid-3">' +
          '<div class="lesson-card">' +
            '<span class="lesson-emoji" aria-hidden="true">🔁</span>' +
            '<p><strong>WITH replacement = Independent.</strong><br>The bag resets, so</p>' +
            '<span class="formula-chip">P(A) × P(B)</span>' +
          '</div>' +
          '<div class="lesson-card">' +
            '<span class="lesson-emoji" aria-hidden="true">🚫</span>' +
            '<p><strong>WITHOUT replacement = Dependent.</strong><br>The bag changes, so</p>' +
            '<span class="formula-chip">P(A) × P(B | A)</span>' +
          '</div>' +
          '<div class="lesson-card">' +
            '<span class="lesson-emoji" aria-hidden="true">🎲</span>' +
            '<p><strong>Separate things (die + coin) = Independent.</strong><br>Just multiply.</p>' +
            '<span class="formula-chip">P(Die) × P(Coin)</span>' +
          '</div>' +
        '</div>' +
      '</section>';

    main.querySelector('#btn-start-practice').addEventListener('click', function () {
      root.PQ.Sound.click();
      navigate('practice');
    });

    main.querySelectorAll('.pastel-card').forEach(function (card) {
      card.style.cursor = 'pointer';
      card.addEventListener('click', function () {
        root.PQ.Sound.click();
        navigate('practice');
      });
    });
  }

  function renderPractice(main) {
    var totalQ = 5;
    var questions = root.PQ.Questions.generateSnappySession(totalQ);
    var idx = 0;
    var hearts = 3;
    var score = 0;
    var step = 'A'; // 'A' | 'B' | 'done'
    var stepAStatus = null; // null | 'ok' | 'almost'
    var stepBStatus = null; // null | 'ok' | 'almost'
    var hintOpen = false;
    var results = questions.map(function () { return null; });
    var userFrac = '';

    var PRAISE = ['Boom! Zero-gravity win!', 'Nice bounce!', 'Spot on!', 'Smooth math!'];

    function draw() {
      if (idx >= questions.length || hearts <= 0) {
        drawSummary();
        return;
      }

      var q = questions[idx];
      var heartsHtml = '❤️'.repeat(Math.max(0, hearts)) + '🤍'.repeat(Math.max(0, 3 - hearts));
      var dotsHtml = questions.map(function (_, i) {
        var cls = 'step-dot';
        if (i === idx) cls += ' active';
        else if (results[i] === true) cls += ' done-ok';
        else if (results[i] === false) cls += ' done-miss';
        return '<span class="' + cls + '"></span>';
      }).join('');

      var bodyHtml = '';

      if (step === 'A') {
        bodyHtml = '' +
          '<span class="step-label">Step A · Spot It</span>' +
          '<div class="big-choice-row">' +
            '<button type="button" class="big-tap-btn ind" id="btn-tap-ind">Independent 🔁</button>' +
            '<button type="button" class="big-tap-btn dep" id="btn-tap-dep">Dependent 🚫</button>' +
          '</div>';
      } else {
        var stepANote = stepAStatus === 'ok'
          ? '<div class="feedback-pill ok" style="margin-top:0; margin-bottom:14px;">✓ ' + (q.isIndependent ? 'Independent' : 'Dependent') + '!</div>'
          : '<div class="feedback-pill almost" style="margin-top:0; margin-bottom:14px;">Almost! ' + q.stepAWrong + '</div>';

        bodyHtml = stepANote +
          '<span class="step-label">Step B · Fraction</span>' +
          '<div class="frac-row">' +
            '<label for="snap-frac" class="sr-only">Fraction answer</label>' +
            '<input id="snap-frac" class="frac-input" type="text" placeholder="e.g. 3/10" value="' + userFrac + '" ' + (step === 'done' ? 'disabled' : '') + ' />' +
            (step !== 'done'
              ? '<button type="button" class="btn btn-lavender" id="btn-check-frac">Check</button>' +
                '<button type="button" class="btn btn-butter btn-sm" id="btn-snap-hint">💡 Hint</button>'
              : '') +
          '</div>';
      }

      if (hintOpen && step === 'B') {
        bodyHtml += '<div class="hint-pill">💡 ' + q.hint + '</div>';
      }

      if (step === 'done') {
        if (stepBStatus === 'ok') {
          bodyHtml += '<div class="feedback-pill ok">' + PRAISE[idx % PRAISE.length] + ' ' + q.shortExplain + '</div>';
        } else {
          bodyHtml += '<div class="feedback-pill almost">Almost! ' + q.shortExplain + '</div>';
        }
        bodyHtml += '<div style="margin-top:16px;">' +
          '<button type="button" class="btn btn-peach" id="btn-next-snap">' + (idx === questions.length - 1 ? 'See Score →' : 'Next →') + '</button>' +
        '</div>';
      }

      main.innerHTML = '' +
        '<section class="practice-shell">' +
          '<div class="practice-hud">' +
            '<span class="hearts-bar" aria-label="' + hearts + ' hearts left">' + heartsHtml + '</span>' +
            '<div class="step-dots" aria-label="Question ' + (idx + 1) + ' of ' + totalQ + '">' + dotsHtml + '</div>' +
            '<button type="button" class="btn btn-white btn-sm" id="btn-back-home">← Home</button>' +
          '</div>' +
          '<div class="practice-card">' +
            renderVisualTray(q.visual, step === 'done' && stepBStatus === 'ok') +
            '<p class="q-prompt">' + q.prompt + '</p>' +
            bodyHtml +
          '</div>' +
        '</section>';

      main.querySelector('#btn-back-home').addEventListener('click', function () {
        root.PQ.Sound.click();
        navigate('home');
      });

      if (step === 'A') {
        var handleTap = function (choseInd) {
          var ok = choseInd === q.isIndependent;
          stepAStatus = ok ? 'ok' : 'almost';
          if (ok) {
            root.PQ.Sound.correct();
          } else {
            root.PQ.Sound.wrong();
            hearts = Math.max(1, hearts); // keep session friendly!
          }
          step = 'B';
          draw();
          var inp = main.querySelector('#snap-frac');
          if (inp) inp.focus();
        };
        main.querySelector('#btn-tap-ind').addEventListener('click', function () { handleTap(true); });
        main.querySelector('#btn-tap-dep').addEventListener('click', function () { handleTap(false); });
      } else if (step === 'B') {
        var checkFn = function () {
          var inp = main.querySelector('#snap-frac');
          userFrac = inp.value;
          var check = M.answersMatch(userFrac, q.answer);
          if (check.reason === 'invalid') {
            inp.focus();
            return;
          }
          step = 'done';
          if (check.matched) {
            stepBStatus = 'ok';
            results[idx] = true;
            score++;
            root.PQ.Sound.correct();
            root.PQ.Confetti.launch(55);
            root.PQ.State.addXP(20, true);
          } else {
            stepBStatus = 'almost';
            results[idx] = false;
            hearts--;
            root.PQ.Sound.wrong();
            root.PQ.State.resetStreak();
          }
          draw();
        };
        main.querySelector('#btn-check-frac').addEventListener('click', checkFn);
        main.querySelector('#snap-frac').addEventListener('keydown', function (e) {
          if (e.key === 'Enter') checkFn();
        });
        main.querySelector('#btn-snap-hint').addEventListener('click', function () {
          root.PQ.Sound.click();
          hintOpen = true;
          draw();
        });
      } else if (step === 'done') {
        main.querySelector('#btn-next-snap').addEventListener('click', function () {
          root.PQ.Sound.click();
          idx++;
          step = 'A';
          stepAStatus = null;
          stepBStatus = null;
          hintOpen = false;
          userFrac = '';
          draw();
        });
      }
    }

    function drawSummary() {
      var won = score >= 4;
      if (won) {
        root.PQ.Confetti.launch(95);
        root.PQ.Sound.levelUp();
      }
      var stars = '⭐'.repeat(Math.max(1, score));
      main.innerHTML = '' +
        '<section class="practice-shell">' +
          '<div class="practice-card card-mint">' +
            '<div style="font-size:2.4rem;">' + stars + '</div>' +
            '<h2 style="margin:8px 0;">' + (hearts <= 0 ? 'Almost! Out of hearts!' : 'Round Complete!') + '</h2>' +
            '<p style="font-size:1.3rem; font-weight:800; margin:6px 0 18px;">' + score + ' / ' + totalQ + ' solved</p>' +
            '<div class="frac-row">' +
              '<button type="button" class="btn btn-peach" id="btn-play-again">🔄 Play 5 More</button>' +
              '<button type="button" class="btn btn-white" id="btn-done-home">← Mini-Lessons</button>' +
            '</div>' +
          '</div>' +
        '</section>';

      main.querySelector('#btn-play-again').addEventListener('click', function () {
        root.PQ.Sound.click();
        renderPractice(main);
      });
      main.querySelector('#btn-done-home').addEventListener('click', function () {
        root.PQ.Sound.click();
        navigate('home');
      });
    }

    draw();
  }

  function navigate(view) {
    currentView = view;
    var main = document.getElementById('main-content');
    updateTopbar();
    if (view === 'practice') renderPractice(main);
    else renderHome(main);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }

  document.addEventListener('DOMContentLoaded', function () {
    root.PQ.State.subscribe(updateTopbar);

    document.getElementById('nav-home').addEventListener('click', function () { navigate('home'); });
    document.getElementById('nav-practice').addEventListener('click', function () { navigate('practice'); });

    var soundBtn = document.getElementById('btn-sound-toggle');
    soundBtn.addEventListener('click', function () {
      var next = !root.PQ.Sound.isEnabled();
      root.PQ.Sound.setEnabled(next);
      document.getElementById('sound-icon').textContent = next ? '🔊' : '🔇';
      soundBtn.setAttribute('aria-pressed', String(next));
      soundBtn.setAttribute('aria-label', next ? 'Mute sound effects' : 'Enable sound effects (currently muted)');
    });

    navigate('home');
  });

  root.PQ.App = { navigate: navigate };
})(window);
