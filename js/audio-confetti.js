/**
 * js/audio-confetti.js
 * Zero-dependency Web Audio API sound effects (muted by default)
 * and Canvas confetti celebration effects.
 */
(function (root) {
  'use strict';

  root.PQ = root.PQ || {};

  var audioCtx = null;
  var soundEnabled = false; // Off by default as required

  function getCtx() {
    if (!audioCtx && typeof window !== 'undefined') {
      var Ctx = window.AudioContext || window.webkitAudioContext;
      if (Ctx) audioCtx = new Ctx();
    }
    if (audioCtx && audioCtx.state === 'suspended') {
      audioCtx.resume().catch(function () {});
    }
    return audioCtx;
  }

  function tone(freq, duration, type, gainVal, delay) {
    if (!soundEnabled) return;
    var ctx = getCtx();
    if (!ctx) return;
    var now = ctx.currentTime + (delay || 0);
    var osc = ctx.createOscillator();
    var gain = ctx.createGain();
    osc.type = type || 'sine';
    osc.frequency.setValueAtTime(freq, now);
    gain.gain.setValueAtTime(gainVal || 0.12, now);
    gain.gain.exponentialRampToValueAtTime(0.001, now + duration);
    osc.connect(gain);
    gain.connect(ctx.destination);
    osc.start(now);
    osc.stop(now + duration + 0.02);
  }

  var Sound = {
    isEnabled: function () { return soundEnabled; },
    setEnabled: function (val) {
      soundEnabled = Boolean(val);
      if (soundEnabled) tone(523.25, 0.08, 'sine', 0.08, 0);
    },
    click: function () { tone(420, 0.05, 'triangle', 0.06, 0); },
    correct: function () {
      tone(523.25, 0.12, 'sine', 0.12, 0);
      tone(659.25, 0.12, 'sine', 0.12, 0.08);
      tone(783.99, 0.2, 'sine', 0.13, 0.16);
    },
    wrong: function () {
      tone(240, 0.14, 'sawtooth', 0.08, 0);
      tone(190, 0.22, 'sawtooth', 0.08, 0.11);
    },
    vault: function () {
      tone(440, 0.1, 'triangle', 0.11, 0);
      tone(587.33, 0.1, 'triangle', 0.11, 0.08);
      tone(880, 0.22, 'sine', 0.13, 0.16);
    },
    bossHit: function () {
      tone(180, 0.08, 'square', 0.1, 0);
      tone(520, 0.15, 'triangle', 0.11, 0.06);
    },
    levelUp: function () {
      [523.25, 659.25, 783.99, 1046.5].forEach(function (f, i) {
        tone(f, 0.18, 'triangle', 0.12, i * 0.09);
      });
    }
  };

  // Lightweight Canvas Confetti
  var particles = [];
  var animId = null;

  function launchConfetti(count) {
    if (typeof window === 'undefined') return;
    if (window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
      return;
    }
    var canvas = document.getElementById('confetti-canvas');
    if (!canvas) return;
    var ctx = canvas.getContext('2d');
    if (!ctx) return;

    canvas.width = window.innerWidth;
    canvas.height = window.innerHeight;

    var colors = ['#ffb5a7', '#6ee7b7', '#c4b5fd', '#fde047', '#93c5fd', '#f9a8d4'];
    var total = count || 90;
    for (var i = 0; i < total; i++) {
      particles.push({
        x: canvas.width * (0.2 + Math.random() * 0.6),
        y: canvas.height * 0.28 + (Math.random() * 60 - 30),
        vx: (Math.random() - 0.5) * 11,
        vy: -(Math.random() * 9 + 4),
        size: Math.random() * 7 + 5,
        color: colors[i % colors.length],
        rot: Math.random() * Math.PI * 2,
        vRot: (Math.random() - 0.5) * 0.25,
        life: 1
      });
    }

    if (!animId) {
      var step = function () {
        ctx.clearRect(0, 0, canvas.width, canvas.height);
        for (var j = particles.length - 1; j >= 0; j--) {
          var p = particles[j];
          p.x += p.vx;
          p.y += p.vy;
          p.vy += 0.26;
          p.vx *= 0.99;
          p.rot += p.vRot;
          p.life -= 0.011;
          if (p.life <= 0 || p.y > canvas.height + 30) {
            particles.splice(j, 1);
            continue;
          }
          ctx.save();
          ctx.globalAlpha = Math.max(0, p.life);
          ctx.translate(p.x, p.y);
          ctx.rotate(p.rot);
          ctx.fillStyle = p.color;
          ctx.fillRect(-p.size / 2, -p.size / 2, p.size, p.size * 0.6);
          ctx.restore();
        }
        if (particles.length > 0) {
          animId = requestAnimationFrame(step);
        } else {
          ctx.clearRect(0, 0, canvas.width, canvas.height);
          animId = null;
        }
      };
      animId = requestAnimationFrame(step);
    }
  }

  root.PQ.Sound = Sound;
  root.PQ.Confetti = { launch: launchConfetti };
})(window);
