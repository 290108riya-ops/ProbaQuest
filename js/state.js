/**
 * js/state.js
 * Persistent localStorage state, XP/level calculations, module progress rings,
 * badge unlocking, and Prob the Dice mascot reactions.
 */
(function (root) {
  'use strict';

  root.PQ = root.PQ || {};

  var STORAGE_KEY = 'probaquest_state_v1';

  var BADGE_INFO = {
    m1: { id: 'm1', name: 'Vault Breaker', icon: '🔐', module: 1 },
    m2: { id: 'm2', name: 'Master Detective', icon: '🕵️', module: 2 },
    m3: { id: 'm3', name: 'Odds Wizard', icon: '🎡', module: 3 },
    m4: { id: 'm4', name: 'Probability Grandmaster', icon: '👑', module: 4 }
  };

  function defaultState() {
    return {
      studentName: 'Probability Explorer',
      theme: 'dark',
      xp: 0,
      streak: 0,
      bestStreak: 0,
      modules: {
        1: { learnDone: false, tryDone: false, tryScore: 0, gameDone: false, gameBest: 0, quizBest: 0, badge: false },
        2: { learnDone: false, tryDone: false, tryScore: 0, gameDone: false, gameBest: 0, quizBest: 0, badge: false },
        3: { learnDone: false, tryDone: false, tryScore: 0, gameDone: false, gameBest: 0, quizBest: 0, badge: false },
        4: { learnDone: false, tryDone: false, tryScore: 0, gameDone: false, gameBest: 0, quizBest: 0, badge: false }
      }
    };
  }

  function loadState() {
    try {
      var raw = localStorage.getItem(STORAGE_KEY);
      if (!raw) return defaultState();
      var parsed = JSON.parse(raw);
      var def = defaultState();
      return {
        studentName: parsed.studentName || def.studentName,
        theme: parsed.theme === 'light' ? 'light' : 'dark',
        xp: typeof parsed.xp === 'number' ? parsed.xp : 0,
        streak: typeof parsed.streak === 'number' ? parsed.streak : 0,
        bestStreak: typeof parsed.bestStreak === 'number' ? parsed.bestStreak : 0,
        modules: {
          1: Object.assign({}, def.modules[1], (parsed.modules && parsed.modules[1]) || {}),
          2: Object.assign({}, def.modules[2], (parsed.modules && parsed.modules[2]) || {}),
          3: Object.assign({}, def.modules[3], (parsed.modules && parsed.modules[3]) || {}),
          4: Object.assign({}, def.modules[4], (parsed.modules && parsed.modules[4]) || {})
        }
      };
    } catch (e) {
      return defaultState();
    }
  }

  var state = loadState();
  var listeners = [];

  function save() {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
    } catch (e) {
      // Ignore storage quota issues gracefully
    }
    listeners.forEach(function (fn) { fn(state); });
  }

  function getLevel(xp) {
    return Math.floor((xp || 0) / 120) + 1;
  }

  function getLevelProgress(xp) {
    var lvl = getLevel(xp);
    var floor = (lvl - 1) * 120;
    return {
      level: lvl,
      intoLevel: (xp || 0) - floor,
      needed: 120,
      pct: Math.min(100, Math.round((((xp || 0) - floor) / 120) * 100))
    };
  }

  function getBadgesCount() {
    var count = 0;
    [1, 2, 3, 4].forEach(function (id) {
      if (state.modules[id].badge) count++;
    });
    return count;
  }

  function isModule4Unlocked() {
    return Boolean(state.modules[1].badge && state.modules[2].badge && state.modules[3].badge);
  }

  function areAllBadgesEarned() {
    return Boolean(
      state.modules[1].badge &&
      state.modules[2].badge &&
      state.modules[3].badge &&
      state.modules[4].badge
    );
  }

  function getModuleProgressPct(modId) {
    var m = state.modules[modId];
    if (!m) return 0;
    var pct = 0;
    if (m.learnDone) pct += 25;
    if (m.tryDone) pct += 25;
    if (m.gameDone) pct += 25;
    if (m.badge) pct += 25;
    return pct;
  }

  var State = {
    BADGES: BADGE_INFO,
    get: function () { return state; },
    subscribe: function (fn) { listeners.push(fn); },
    getLevel: function () { return getLevel(state.xp); },
    getLevelProgress: function () { return getLevelProgress(state.xp); },
    getBadgesCount: getBadgesCount,
    isModule4Unlocked: isModule4Unlocked,
    areAllBadgesEarned: areAllBadgesEarned,
    getModuleProgressPct: getModuleProgressPct,

    setTheme: function (theme) {
      state.theme = theme === 'light' ? 'light' : 'dark';
      save();
    },

    setStudentName: function (name) {
      var clean = String(name || '').trim();
      state.studentName = clean || 'Probability Explorer';
      save();
    },

    addXP: function (amount, isCorrectAnswer) {
      var prevLvl = getLevel(state.xp);
      var bonus = 0;
      if (isCorrectAnswer) {
        state.streak += 1;
        if (state.streak > state.bestStreak) state.bestStreak = state.streak;
        if (state.streak >= 3) bonus = Math.min(20, state.streak * 2);
      }
      var gained = Math.max(0, Math.round(amount + bonus));
      state.xp += gained;
      var newLvl = getLevel(state.xp);
      save();
      if (newLvl > prevLvl && root.PQ.Sound) {
        root.PQ.Sound.levelUp();
      }
      return { gained: gained, bonus: bonus, leveledUp: newLvl > prevLvl, newLevel: newLvl };
    },

    resetStreak: function () {
      state.streak = 0;
      save();
    },

    spendHintXP: function (cost) {
      var c = typeof cost === 'number' ? cost : 5;
      var spent = Math.min(state.xp, c);
      state.xp = Math.max(0, state.xp - spent);
      save();
      return spent;
    },

    markLearnDone: function (modId) {
      if (!state.modules[modId].learnDone) {
        state.modules[modId].learnDone = true;
        this.addXP(20, false);
      } else {
        save();
      }
    },

    recordTryIt: function (modId, scorePct) {
      var m = state.modules[modId];
      m.tryDone = true;
      if (scorePct > m.tryScore) m.tryScore = scorePct;
      save();
    },

    recordGame: function (modId, score) {
      var m = state.modules[modId];
      m.gameDone = true;
      if (score > m.gameBest) m.gameBest = score;
      save();
    },

    recordQuiz: function (modId, pct) {
      var m = state.modules[modId];
      if (pct > m.quizBest) m.quizBest = pct;
      var newlyEarned = false;
      if (pct >= 80 && !m.badge) {
        m.badge = true;
        newlyEarned = true;
        this.addXP(60, false);
      } else {
        save();
      }
      return { newlyEarned: newlyEarned, passed: pct >= 80 };
    },

    resetAll: function () {
      var theme = state.theme;
      state = defaultState();
      state.theme = theme;
      save();
    },

    getMascotGreeting: function () {
      var badges = getBadgesCount();
      if (badges === 0) {
        return "Hey! I'm <strong>Prob the Dice</strong>. Pick any of the first 3 quests to learn, play, and earn your first badge!";
      }
      if (badges < 3) {
        return "Nice rolling! You've earned <strong>" + badges + "/3</strong> core badges. Collect all 3 to unlock the <strong>Boss Rush</strong>!";
      }
      if (badges === 3) {
        return "Whoa—all 3 core badges unlocked! The <strong>Boss Rush</strong> awaits in Module 4!";
      }
      return "Grandmaster status! Check out your <strong>Certificate of Completion</strong> in the top bar!";
    }
  };

  root.PQ.State = State;
})(window);
