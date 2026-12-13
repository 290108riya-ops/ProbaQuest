/**
 * js/glossary-cheatsheet.js
 * Prob the Dice SVG mascot, Glossary view, Formula Cheat Sheet view,
 * and Certificate of Completion view with Print support.
 */
(function (root) {
  'use strict';

  root.PQ = root.PQ || {};

  function renderMascotSvg(size) {
    var s = size || 128;
    return '' +
      '<svg viewBox="0 0 140 140" width="' + s + '" height="' + s + '" role="img" aria-label="Prob the Dice mascot">' +
        '<defs>' +
          '<linearGradient id="diceGrad" x1="0" y1="0" x2="1" y2="1">' +
            '<stop offset="0%" stop-color="#22d3ee" />' +
            '<stop offset="100%" stop-color="#6366f1" />' +
          '</linearGradient>' +
        '</defs>' +
        '<rect x="18" y="18" width="104" height="104" rx="24" fill="url(#diceGrad)" stroke="#ffffff" stroke-width="3" />' +
        '<circle cx="44" cy="44" r="7" fill="#0f172a" />' +
        '<circle cx="96" cy="44" r="7" fill="#0f172a" />' +
        '<circle cx="52" cy="68" r="11" fill="#ffffff" />' +
        '<circle cx="88" cy="68" r="11" fill="#ffffff" />' +
        '<circle cx="54" cy="68" r="5" fill="#0f172a" />' +
        '<circle cx="90" cy="68" r="5" fill="#0f172a" />' +
        '<path d="M50,94 Q70,110 90,94" stroke="#ffffff" stroke-width="4.5" stroke-linecap="round" fill="none" />' +
        '<circle cx="44" cy="100" r="5" fill="#f472b6" opacity="0.7" />' +
        '<circle cx="96" cy="100" r="5" fill="#f472b6" opacity="0.7" />' +
      '</svg>';
  }

  var GLOSSARY_TERMS = [
    { term: 'Sample Space (S)', def: 'The complete set of all possible outcomes of a random experiment. Example: {1, 2, 3, 4, 5, 6} for a fair die.' },
    { term: 'Event (E)', def: 'A specific subset of outcomes we care about, such as "rolling an even number" = {2, 4, 6}.' },
    { term: 'Equally Likely Outcomes', def: 'Outcomes that all share the exact same chance of occurring, allowing P(E) = favorable / total.' },
    { term: 'Independent Events', def: 'Events where knowing one happened does NOT change the probability of the other: P(A and B) = P(A) × P(B).' },
    { term: 'Dependent Events', def: 'Events where the first outcome changes the probabilities for the second (e.g., drawing without replacement): P(A and B) = P(A) × P(B|A).' },
    { term: 'Conditional Probability P(A | B)', def: 'The probability of A happening given that B already happened: P(A and B) / P(B).' },
    { term: 'Prior Probability', def: 'Your initial probability estimate of a hypothesis BEFORE seeing new evidence (P(A) in Bayes\' theorem).' },
    { term: 'Posterior Probability', def: 'Your updated probability AFTER factoring in new evidence (P(A | B) in Bayes\' theorem).' },
    { term: 'Natural Frequency', def: 'Representing probabilities out of a concrete whole number like 1,000 people instead of abstract decimals to make Bayes intuitive.' },
    { term: 'Bayes\' Theorem', def: 'The rule for revising beliefs with evidence: P(A | B) = [P(B | A) × P(A)] / P(B).' },
    { term: 'Expected Value E(X)', def: 'The long-run weighted average outcome of a random variable: Σ [x · P(X = x)].' },
    { term: 'Fair Game', def: 'A game of chance whose expected net value is zero: E(X) = 0.' },
    { term: 'Law of Large Numbers', def: 'As the number of independent trials grows large, the sample average converges closer to the theoretical expected value E(X).' }
  ];

  function renderGlossary(container, onBackHome) {
    var query = '';
    function draw() {
      var filtered = GLOSSARY_TERMS.filter(function (g) {
        if (!query) return true;
        var q = query.toLowerCase();
        return g.term.toLowerCase().indexOf(q) !== -1 || g.def.toLowerCase().indexOf(q) !== -1;
      });
      container.innerHTML = '' +
        '<div class="module-header">' +
          '<div class="module-header-left"><span style="font-size:2rem;">📖</span><div><h1>Probability Glossary</h1><p>Plain-language definitions for every key concept in ProbaQuest.</p></div></div>' +
          '<button type="button" class="btn btn-secondary" id="gl-back">← Back to Quests</button>' +
        '</div>' +
        '<div class="panel">' +
          '<div class="answer-row" style="margin-bottom:16px;">' +
            '<label for="gl-search" class="sr-only">Filter glossary terms</label>' +
            '<input id="gl-search" class="input-field" style="width:100%; max-width:420px;" type="search" placeholder="Search terms (e.g., Bayes, Fair, Dependent)..." value="' + query + '" />' +
          '</div>' +
          '<div class="glossary-grid">' +
            (filtered.length
              ? filtered.map(function (item) {
                  return '<div class="glossary-item"><h3>' + item.term + '</h3><p style="margin:0; color:var(--text-secondary);">' + item.def + '</p></div>';
                }).join('')
              : '<p>No matching terms found.</p>') +
          '</div>' +
        '</div>';
      container.querySelector('#gl-back').addEventListener('click', onBackHome);
      var search = container.querySelector('#gl-search');
      search.addEventListener('input', function (e) {
        query = e.target.value;
        var pos = e.target.selectionStart;
        draw();
        var nextInput = container.querySelector('#gl-search');
        if (nextInput) {
          nextInput.focus();
          nextInput.setSelectionRange(pos, pos);
        }
      });
    }
    draw();
  }

  function renderCheatSheet(container, onBackHome) {
    container.innerHTML = '' +
      '<div class="module-header no-print">' +
        '<div class="module-header-left"><span style="font-size:2rem;">📐</span><div><h1>Formula Cheat Sheet</h1><p>Quick-reference formulas, when to use them, and common pitfalls.</p></div></div>' +
        '<div class="answer-row">' +
          '<button type="button" class="btn btn-primary btn-sm" id="cs-print">🖨️ Print Sheet</button>' +
          '<button type="button" class="btn btn-secondary btn-sm" id="cs-back">← Back to Quests</button>' +
        '</div>' +
      '</div>' +
      '<div class="lesson-grid">' +
        '<div class="panel">' +
          '<h2>Module 1: Independent & Dependent</h2>' +
          '<div class="formula-box"><div class="formula-math">P(E) = Favorable / Total</div><small>Only for equally likely outcomes.</small></div>' +
          '<div class="formula-box"><div class="formula-math">Independent: P(A and B) = P(A) × P(B)</div><small>Use with replacement, coins, dice, spinners.</small></div>' +
          '<div class="formula-box pink"><div class="formula-math">Dependent: P(A and B) = P(A) × P(B | A)</div><small>Use without replacement (shrink denominator!).</small></div>' +
        '</div>' +
        '<div class="panel">' +
          '<h2>Module 2: Conditional & Bayes</h2>' +
          '<div class="formula-box"><div class="formula-math">P(A | B) = P(A and B) / P(B)</div><small>Shrink sample space to B only.</small></div>' +
          '<div class="formula-box pink"><div class="formula-math">P(A | B) = [P(B | A) × P(A)] / P(B)</div><small>Prior P(A) → Posterior P(A | B).</small></div>' +
          '<div class="formula-box amber"><div class="formula-math">Natural Frequency: TP / (TP + FP)</div><small>Build a 1,000-unit tree to avoid base-rate traps!</small></div>' +
        '</div>' +
        '<div class="panel">' +
          '<h2>Module 3: Expected Value</h2>' +
          '<div class="formula-box"><div class="formula-math">E(X) = Σ [ x · P(X = x) ]</div><small>Remember to subtract ticket cost for net E(X)!</small></div>' +
          '<div class="formula-box amber"><div class="formula-math">E = 0 Fair · E &gt; 0 Good · E &lt; 0 Rigged</div><small>Law of Large Numbers: long-run average → E(X).</small></div>' +
        '</div>' +
        '<div class="panel">' +
          '<h2>Quick Decision Checklist</h2>' +
          '<ul>' +
            '<li><strong>Two draws?</strong> Check if the item goes back in the bag (With vs Without replacement).</li>' +
            '<li><strong>"Given that..." or test result?</strong> Shrink to the given group or draw a 1,000-dot tree.</li>' +
            '<li><strong>Worth playing?</strong> Calculate net E(X) = Expected Payout − Ticket Cost.</li>' +
          '</ul>' +
        '</div>' +
      '</div>';

    container.querySelector('#cs-back').addEventListener('click', onBackHome);
    container.querySelector('#cs-print').addEventListener('click', function () { window.print(); });
  }

  function renderCertificate(container, onBackHome, onOpenNameModal) {
    var st = root.PQ.State.get();
    var allEarned = root.PQ.State.areAllBadgesEarned();
    var badgesCount = root.PQ.State.getBadgesCount();
    var level = root.PQ.State.getLevel();
    var avgQuiz = Math.round(
      (st.modules[1].quizBest + st.modules[2].quizBest + st.modules[3].quizBest + st.modules[4].quizBest) / 4
    );
    var today = new Date().toLocaleDateString(undefined, { year: 'numeric', month: 'long', day: 'numeric' });

    if (!allEarned) {
      container.innerHTML = '' +
        '<div class="panel" style="text-align:center; max-width:660px; margin:0 auto;">' +
          '<h2>🎓 Certificate of Completion Locked</h2>' +
          '<p>Earn all <strong>4 module badges</strong> (score 80%+ on each Mastery Quiz) to unlock your printable Certificate of Completion!</p>' +
          '<p style="font-size:1.35rem; font-weight:800; color:var(--neon-amber);">Badges Earned: ' + badgesCount + ' / 4</p>' +
          '<div class="answer-row" style="justify-content:center; margin-top:16px;">' +
            '<button type="button" class="btn btn-primary" id="cert-back">← Return to Modules</button>' +
          '</div>' +
        '</div>';
      container.querySelector('#cert-back').addEventListener('click', onBackHome);
      return;
    }

    container.innerHTML = '' +
      '<div class="answer-row no-print" style="justify-content:space-between; margin-bottom:18px;">' +
        '<button type="button" class="btn btn-secondary" id="cert-back">← Back to Home</button>' +
        '<div class="answer-row">' +
          '<button type="button" class="btn btn-secondary" id="cert-edit-name">✏️ Edit Student Name</button>' +
          '<button type="button" class="btn btn-primary" id="cert-print">🖨️ Print Certificate</button>' +
        '</div>' +
      '</div>' +
      '<div class="certificate-frame">' +
        '<div style="font-size:2.4rem;">🎓🏆🎲</div>' +
        '<p style="text-transform:uppercase; letter-spacing:0.16em; color:var(--neon-amber); font-weight:800; margin:6px 0;">ProbaQuest Academy</p>' +
        '<h1 style="margin:6px 0; font-size:clamp(1.7rem, 3vw, 2.4rem);">Certificate of Completion</h1>' +
        '<p style="color:var(--text-secondary);">This proudly certifies that</p>' +
        '<div class="cert-name">' + st.studentName + '</div>' +
        '<p style="max-width:54ch; margin:14px auto; color:var(--text-secondary);">has mastered Independent & Dependent Events, Conditional Probability & Bayes\' Theorem, Expected Value & Fair Games, and conquered the Boss Rush Capstone!</p>' +
        '<div style="display:flex; justify-content:center; gap:24px; flex-wrap:wrap; margin:20px 0;">' +
          '<div><small style="color:var(--text-muted);">Average Mastery Score</small><div style="font-size:1.4rem; font-weight:900; color:var(--neon-green);">' + avgQuiz + '%</div></div>' +
          '<div><small style="color:var(--text-muted);">Total XP</small><div style="font-size:1.4rem; font-weight:900; color:var(--neon-amber);">' + st.xp + ' XP (Lv ' + level + ')</div></div>' +
          '<div><small style="color:var(--text-muted);">Badges</small><div style="font-size:1.4rem;">🔐 🕵️ 🎡 👑</div></div>' +
        '</div>' +
        '<p style="color:var(--text-muted); font-size:0.9rem; margin-top:22px;">Awarded on ' + today + ' · Signed: Prob the Dice, Chief Probability Mascot</p>' +
      '</div>';

    container.querySelector('#cert-back').addEventListener('click', onBackHome);
    container.querySelector('#cert-print').addEventListener('click', function () { window.print(); });
    container.querySelector('#cert-edit-name').addEventListener('click', onOpenNameModal);
  }

  root.PQ.Extras = {
    renderMascotSvg: renderMascotSvg,
    renderGlossary: renderGlossary,
    renderCheatSheet: renderCheatSheet,
    renderCertificate: renderCertificate
  };
})(window);
