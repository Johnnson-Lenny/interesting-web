(function (global) {
  'use strict';

  const ns = (global.PelicanRide = global.PelicanRide || {});

  function init() {
    const svg = document.getElementById('scene-svg');
    const stageCard = document.getElementById('stage-card');
    const speedSlider = document.getElementById('speed-slider');
    const speedSliderVal = document.getElementById('speed-slider-val');
    const statSpeed = document.getElementById('stat-speed');
    const statRpm = document.getElementById('stat-rpm');
    const statDist = document.getElementById('stat-dist');
    const statFish = document.getElementById('stat-fish');
    const modeBadge = document.getElementById('mode-badge');

    const btnFish = document.getElementById('btn-fish');
    const btnBell = document.getElementById('btn-bell');
    const btnHop = document.getElementById('btn-hop');
    const btnWheelie = document.getElementById('btn-wheelie');
    const btnSound = document.getElementById('btn-sound');
    const btnExport = document.getElementById('btn-export');
    const themeBtns = Array.from(document.querySelectorAll('.seg-btn[data-theme]'));

    const RIG = ns.RIG;
    const K = ns.Kinematics;
    const sound = new ns.SoundEngine();
    const scene = ns.createScene(svg);

    // Simulation State
    const state = {
      time: 0,
      speedKmh: 18,
      targetSpeedKmh: 18,
      distanceMeters: 0,
      worldScrollPx: 0,
      wheelAngle: 0,
      crankAngle: 0.4,
      chainOffset: 0,
      // Hop & wheelie physics
      jumpY: 0,
      jumpVelY: 0,
      grounded: true,
      wheelieActive: false,
      wheelieAngle: 0,
      wheelieVel: 0,
      // Pelican expressive states
      beakOpen: 0,
      pouchJiggle: 0,
      pouchJigglePhase: 0,
      happyTimer: 0,
      blinkTimer: 2.6,
      blinkProgress: 0,
      bellTimer: 0,
      fishCaught: 0,
      // Theme
      theme: 'day',
      // Keyboard held flags
      keys: { left: false, right: false },
      // Active dynamic entities
      fishes: [],
      particles: [],
      dusts: [],
      lastDustTime: 0,
    };

    const THEME_ORDER = ['day', 'sunset', 'night'];

    function setTheme(themeKey) {
      if (!scene.THEMES[themeKey]) return;
      state.theme = themeKey;
      scene.applyTheme(themeKey);
      themeBtns.forEach((b) => b.classList.toggle('active', b.dataset.theme === themeKey));
    }

    /**
     * Converts a local point on the bike rig into current SVG world coordinates
     * (accounting for jump height and wheelie rotation around rear axle).
     */
    function rigLocalToWorld(lx, ly) {
      const rad = (state.wheelieAngle * Math.PI) / 180;
      const cx = RIG.rearAxle.x;
      const cy = RIG.rearAxle.y;
      const dx = lx - cx;
      const dy = ly - cy;
      return {
        x: cx + dx * Math.cos(rad) - dy * Math.sin(rad),
        y: cy + dx * Math.sin(rad) + dy * Math.cos(rad) + state.jumpY,
      };
    }

    /** Spawns soft dust puffs at the rear tire contact patch */
    function spawnDust(count, spreadX) {
      for (let i = 0; i < count; i++) {
        const node = scene.el(
          'circle',
          {
            cx: RIG.rearAxle.x - 14 + (Math.random() - 0.5) * spreadX,
            cy: RIG.groundY - 3 - Math.random() * 6,
            r: 4 + Math.random() * 5,
            fill: state.theme === 'night' ? '#64748b' : '#e2e8f0',
            opacity: 0.72,
          },
          scene.dustLayer
        );
        state.dusts.push({
          node,
          x: RIG.rearAxle.x - 14 + (Math.random() - 0.5) * spreadX,
          y: RIG.groundY - 3 - Math.random() * 6,
          vx: -90 - state.speedKmh * 4 - Math.random() * 60,
          vy: -20 - Math.random() * 45,
          life: 0,
          maxLife: 0.42 + Math.random() * 0.22,
          r0: 4 + Math.random() * 4,
        });
      }
    }

    /** Spawns celebratory sparkles + "+1 🐟" text when pelican catches a fish */
    function spawnCatchCelebration(wx, wy) {
      for (let i = 0; i < 8; i++) {
        const angle = (i / 8) * Math.PI * 2 + Math.random() * 0.4;
        const speed = 75 + Math.random() * 85;
        const star = scene.el(
          'path',
          {
            d: 'M 0 -6 L 1.8 -1.8 L 6 0 L 1.8 1.8 L 0 6 L -1.8 1.8 L -6 0 L -1.8 -1.8 Z',
            fill: i % 2 === 0 ? '#fde047' : '#38bdf8',
          },
          scene.fxLayer
        );
        state.particles.push({
          node: star,
          type: 'spark',
          x: wx,
          y: wy,
          vx: Math.cos(angle) * speed,
          vy: Math.sin(angle) * speed - 35,
          life: 0,
          maxLife: 0.65,
        });
      }

      const txt = scene.el(
        'text',
        {
          x: wx,
          y: wy - 12,
          fill: '#fef08a',
          stroke: '#9a3412',
          'stroke-width': 3,
          'paint-order': 'stroke',
          'font-size': 22,
          'font-weight': 800,
          'text-anchor': 'middle',
        },
        scene.fxLayer
      );
      txt.textContent = '+1 🐟';
      state.particles.push({
        node: txt,
        type: 'text',
        x: wx,
        y: wy - 12,
        vx: 14,
        vy: -58,
        life: 0,
        maxLife: 0.95,
      });
    }

    /** Launches a shiny silver fish arcing gracefully into the pelican's open beak */
    function tossFish(startX, startY) {
      sound.ensureContext();
      const sx = typeof startX === 'number' ? startX : 1125;
      const sy = typeof startY === 'number' ? startY : 250 + (Math.random() - 0.5) * 90;

      const g = scene.el('g', {}, scene.fxLayer);
      scene.el(
        'path',
        {
          d: 'M -17 0 Q 0 -11 19 0 Q 0 11 -17 0 Z',
          fill: 'url(#fishGrad)',
          stroke: '#0369a1',
          'stroke-width': 1.4,
        },
        g
      );
      scene.el('polygon', { points: '-15,0 -26,-8 -22,0 -26,8', fill: '#38bdf8', stroke: '#0369a1', 'stroke-width': 1 }, g);
      scene.el('path', { d: 'M -2 -8 Q 4 -14 8 -6', fill: '#7dd3fc' }, g);
      scene.el('circle', { cx: 10, cy: -2, r: 2, fill: '#0f172a' }, g);
      scene.el('circle', { cx: 10.6, cy: -2.6, r: 0.7, fill: '#ffffff' }, g);

      state.fishes.push({
        node: g,
        sx,
        sy,
        t: 0,
        duration: 0.78,
        arcLift: 95 + Math.random() * 45,
        spinDir: sx >= 660 ? -1 : 1,
      });
    }

    function triggerBell() {
      sound.playBell();
      state.bellTimer = 0.68;
      state.happyTimer = Math.max(state.happyTimer, 0.55);
    }

    function triggerHop() {
      if (!state.grounded) return;
      sound.playHop();
      state.grounded = false;
      state.jumpVelY = -565;
      spawnDust(6, 26);
    }

    function toggleWheelie() {
      sound.ensureContext();
      state.wheelieActive = !state.wheelieActive;
      btnWheelie.classList.toggle('active', state.wheelieActive);
      if (state.wheelieActive && state.targetSpeedKmh < 12) {
        state.targetSpeedKmh = 20;
        speedSlider.value = '20';
        speedSliderVal.textContent = '20 km/h';
      }
      if (state.wheelieActive) {
        state.happyTimer = Math.max(state.happyTimer, 0.8);
      }
    }

    function exportCurrentSVG() {
      const clone = svg.cloneNode(true);
      clone.setAttribute('xmlns', 'http://www.w3.org/2000/svg');
      clone.setAttribute('width', '1200');
      clone.setAttribute('height', '680');
      const serializer = new XMLSerializer();
      const source = '<?xml version="1.0" encoding="UTF-8"?>\n' + serializer.serializeToString(clone);
      const blob = new Blob([source], { type: 'image/svg+xml;charset=utf-8' });
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = `pelican-bicycle-ride-${state.theme}.svg`;
      document.body.appendChild(a);
      a.click();
      document.body.removeChild(a);
      setTimeout(() => URL.revokeObjectURL(url), 1000);
    }

    // ---------------------------------------------------------
    // UI & KEYBOARD EVENT WIRING
    // ---------------------------------------------------------
    speedSlider.addEventListener('input', () => {
      const v = Number(speedSlider.value);
      state.targetSpeedKmh = v;
      speedSliderVal.textContent = `${v} km/h`;
    });

    btnFish.addEventListener('click', () => tossFish());
    btnBell.addEventListener('click', () => triggerBell());
    btnHop.addEventListener('click', () => triggerHop());
    btnWheelie.addEventListener('click', () => toggleWheelie());
    btnExport.addEventListener('click', () => exportCurrentSVG());

    btnSound.addEventListener('click', () => {
      const next = !sound.enabled;
      sound.setEnabled(next);
      btnSound.classList.toggle('active', next);
      btnSound.textContent = next ? '🔊 音效' : '🔇 静音';
      if (next) sound.playBell();
    });

    themeBtns.forEach((btn) => {
      btn.addEventListener('click', () => setTheme(btn.dataset.theme));
    });

    // Click anywhere on the stage to toss a fish from that point!
    stageCard.addEventListener('click', (e) => {
      const rect = svg.getBoundingClientRect();
      const x = ((e.clientX - rect.left) / rect.width) * 1200;
      const y = ((e.clientY - rect.top) / rect.height) * 680;
      tossFish(x, y);
    });

    global.addEventListener('keydown', (e) => {
      if (e.target && (e.target.tagName === 'INPUT' || e.target.tagName === 'TEXTAREA')) {
        if (e.code === 'ArrowLeft' || e.code === 'ArrowRight') return;
      }
      if (e.code === 'ArrowRight' || e.code === 'KeyD') {
        state.keys.right = true;
      } else if (e.code === 'ArrowLeft' || e.code === 'KeyA') {
        state.keys.left = true;
      } else if (e.code === 'Space') {
        e.preventDefault();
        triggerHop();
      } else if (e.code === 'KeyB') {
        triggerBell();
      } else if (e.code === 'KeyF') {
        tossFish();
      } else if (e.code === 'KeyW') {
        toggleWheelie();
      } else if (e.code === 'KeyT') {
        const nextIdx = (THEME_ORDER.indexOf(state.theme) + 1) % THEME_ORDER.length;
        setTheme(THEME_ORDER[nextIdx]);
      }
    });

    global.addEventListener('keyup', (e) => {
      if (e.code === 'ArrowRight' || e.code === 'KeyD') state.keys.right = false;
      if (e.code === 'ArrowLeft' || e.code === 'KeyA') state.keys.left = false;
    });

    // ---------------------------------------------------------
    // MAIN SIMULATION & RENDER LOOP
    // ---------------------------------------------------------
    let lastTs = performance.now();

    function step(ts) {
      const dt = Math.min(0.05, Math.max(0.001, (ts - lastTs) / 1000));
      lastTs = ts;
      state.time += dt;

      // 1. Speed & keyboard acceleration/braking
      if (state.keys.right) {
        state.targetSpeedKmh = Math.min(42, state.targetSpeedKmh + 22 * dt);
        speedSlider.value = String(Math.round(state.targetSpeedKmh));
        speedSliderVal.textContent = `${Math.round(state.targetSpeedKmh)} km/h`;
      }
      if (state.keys.left) {
        state.targetSpeedKmh = Math.max(0, state.targetSpeedKmh - 26 * dt);
        speedSlider.value = String(Math.round(state.targetSpeedKmh));
        speedSliderVal.textContent = `${Math.round(state.targetSpeedKmh)} km/h`;
      }

      const accelRate = state.targetSpeedKmh > state.speedKmh ? 4.2 : 2.6;
      state.speedKmh += (state.targetSpeedKmh - state.speedKmh) * Math.min(1, accelRate * dt);
      if (Math.abs(state.speedKmh) < 0.05 && state.targetSpeedKmh === 0) state.speedKmh = 0;

      // Convert km/h to visual px/s (18 km/h -> ~378 px/s for crisp scenic cadence)
      const pxPerSec = state.speedKmh * 21;
      const metersPerSec = state.speedKmh / 3.6;
      state.distanceMeters += metersPerSec * dt;
      state.worldScrollPx += pxPerSec * dt;

      // 2. Wheel & Crank kinematics (pedaling vs freewheel coasting!)
      const wheelOmega = pxPerSec / RIG.wheelRadius;
      state.wheelAngle += wheelOmega * dt;

      const isCoasting = state.speedKmh > 2 && state.targetSpeedKmh < state.speedKmh - 1.6;
      let crankOmega = 0;
      if (!isCoasting && state.speedKmh > 0.25) {
        crankOmega = wheelOmega / RIG.gearRatio;
        state.crankAngle += crankOmega * dt;
        state.chainOffset = (state.chainOffset + crankOmega * RIG.chainringRadius * dt) % 10;
      } else if (isCoasting && state.grounded) {
        sound.playFreewheelTick();
      }

      // 3. Hop & Wheelie spring physics
      if (!state.grounded) {
        state.jumpVelY += 1550 * dt;
        state.jumpY += state.jumpVelY * dt;
        if (state.jumpY >= 0) {
          state.jumpY = 0;
          state.jumpVelY = 0;
          state.grounded = true;
          sound.playLand();
          spawnDust(7, 36);
        }
      }

      let desiredPitch = 0;
      if (!state.grounded) {
        // Nose lifts during ascent, levels on descent
        desiredPitch = Math.max(-18, Math.min(10, state.jumpVelY * 0.028));
      } else if (state.wheelieActive && state.speedKmh > 4) {
        desiredPitch = -22 + Math.sin(state.time * 4.5) * 2.2;
      }
      // Spring-damper pitch transition
      const pitchForce = (desiredPitch - state.wheelieAngle) * 58 - state.wheelieVel * 11;
      state.wheelieVel += pitchForce * dt;
      state.wheelieAngle += state.wheelieVel * dt;

      // Occasional sprint dust puffs
      if (state.grounded && state.speedKmh > 28 && state.time - state.lastDustTime > 0.14) {
        state.lastDustTime = state.time;
        spawnDust(1, 10);
      }

      // 4. Parallax Environment Scrolling
      const scroll = state.worldScrollPx;
      scene.roadTiles.forEach((tile) => {
        const x = ((tile.baseOffset - scroll) % 2400 + 2400) % 2400 - 1200;
        tile.node.setAttribute('transform', `translate(${x.toFixed(1)}, 0)`);
      });

      scene.promenadeTiles.forEach((tile) => {
        const x = ((tile.baseOffset - scroll * 0.56) % 2880 + 2880) % 2880 - 1440;
        tile.node.setAttribute('transform', `translate(${x.toFixed(1)}, 0)`);
      });

      scene.waveStrips.forEach((strip) => {
        const x = ((strip.baseOffset - scroll * 0.24 - state.time * 18) % 1800 + 1800) % 1800 - 600;
        strip.node.setAttribute('transform', `translate(${x.toFixed(1)}, ${(Math.sin(state.time * 2.1) * 2).toFixed(1)})`);
      });

      scene.headlandItems.forEach((item) => {
        const x = ((item.baseOffset - scroll * 0.085) % 3000 + 3000) % 3000 - 1500;
        item.node.setAttribute('transform', `translate(${x.toFixed(1)}, 0)`);
        // Gentle lighthouse beam sweep
        const sweepScale = Math.sin(state.time * 0.9);
        item.beam.setAttribute('transform', `translate(0, -58) scale(${sweepScale.toFixed(3)}, 1) translate(0, 58)`);
      });

      scene.clouds.forEach((c) => {
        c.x -= (10 + pxPerSec * c.speed) * dt;
        if (c.x < -120) c.x = 1320;
        c.node.setAttribute('transform', `translate(${c.x.toFixed(1)}, ${c.y}) scale(${c.s})`);
      });

      scene.boats.forEach((b) => {
        b.x -= (6 + pxPerSec * b.speed) * dt;
        if (b.x < -60) b.x = 1260;
        const bob = Math.sin(state.time * 2.2 + b.s * 5) * 2.2;
        b.node.setAttribute('transform', `translate(${b.x.toFixed(1)}, ${(b.y + bob).toFixed(1)}) scale(${b.s})`);
      });

      scene.gulls.forEach((g) => {
        g.x -= (24 + pxPerSec * g.speed) * dt;
        if (g.x < -40) g.x = 1250;
        const flap = Math.sin(state.time * 5.8 + g.phase) * 6;
        const gy = g.y + Math.sin(state.time * 1.9 + g.phase) * 7;
        g.node.setAttribute('d', `M -14 ${flap.toFixed(1)} Q -7 ${(-6 + flap * 0.25).toFixed(1)} 0 0 Q 7 ${(-6 + flap * 0.25).toFixed(1)} 14 ${flap.toFixed(1)}`);
        g.node.setAttribute('transform', `translate(${g.x.toFixed(1)}, ${gy.toFixed(1)}) scale(${g.s})`);
      });

      // Shimmering ocean glints & twinkling stars
      scene.glints.forEach((gl) => {
        const w = gl.baseW + Math.sin(state.time * 2.8 + gl.phase) * 14;
        const baseX = state.theme === 'sunset' ? 930 : 960;
        gl.node.setAttribute('x', (baseX - w / 2).toFixed(1));
        gl.node.setAttribute('width', Math.max(12, w).toFixed(1));
      });

      if (state.theme !== 'day') {
        scene.stars.forEach((s) => {
          const op = 0.35 + 0.65 * (0.5 + 0.5 * Math.sin(state.time * 2.6 + s.phase));
          s.node.setAttribute('opacity', op.toFixed(2));
        });
      }

      // 5. Update Tossed Fishes & Pelican Beak Anticipation
      const mouthWorld = rigLocalToWorld(RIG.beakMouthLocal.x, RIG.beakMouthLocal.y);
      let desiredBeakOpen = 0;

      for (let i = state.fishes.length - 1; i >= 0; i--) {
        const f = state.fishes[i];
        f.t += dt / f.duration;

        if (f.t >= 1) {
          // Caught by the pelican!
          f.node.remove();
          state.fishes.splice(i, 1);
          state.fishCaught += 1;
          statFish.textContent = `${state.fishCaught} 条`;
          state.pouchJiggle = 1.0;
          state.pouchJigglePhase = 0;
          state.happyTimer = 1.15;
          sound.playGulp();
          spawnCatchCelebration(mouthWorld.x + 10, mouthWorld.y - 10);
          continue;
        }

        const p = f.t;
        const fx = f.sx + (mouthWorld.x - f.sx) * p;
        const linearY = f.sy + (mouthWorld.y - f.sy) * p;
        const fy = linearY - Math.sin(p * Math.PI) * f.arcLift;
        const rot = p * 360 * f.spinDir + Math.sin(p * 18) * 12;
        const scale = p > 0.85 ? 1 - (p - 0.85) * 3.5 : 1;
        f.node.setAttribute('transform', `translate(${fx.toFixed(1)}, ${fy.toFixed(1)}) rotate(${rot.toFixed(1)}) scale(${Math.max(0.25, scale).toFixed(2)})`);

        if (p > 0.35) {
          desiredBeakOpen = Math.max(desiredBeakOpen, Math.min(1, (p - 0.35) / 0.38));
        }
      }

      // Smoothly animate pelican beak & gular pouch
      state.beakOpen += (desiredBeakOpen - state.beakOpen) * Math.min(1, 14 * dt);
      if (state.pouchJiggle > 0.005) {
        state.pouchJigglePhase += 22 * dt;
        state.pouchJiggle *= Math.exp(-3.4 * dt);
      } else {
        state.pouchJiggle = 0;
      }

      const upperBeakDeg = -state.beakOpen * 11;
      const lowerJawDeg = state.beakOpen * 23;
      const pouchScaleY = 1 + state.beakOpen * 0.22 + Math.sin(state.pouchJigglePhase) * state.pouchJiggle * 0.24;
      const pouchScaleX = 1 - Math.sin(state.pouchJigglePhase) * state.pouchJiggle * 0.08;

      scene.upperBeakGroup.setAttribute('transform', `rotate(${upperBeakDeg.toFixed(2)} 602 168)`);
      scene.lowerJawGroup.setAttribute(
        'transform',
        `rotate(${lowerJawDeg.toFixed(2)} 602 184) translate(656 184) scale(${pouchScaleX.toFixed(3)}, ${pouchScaleY.toFixed(3)}) translate(-656 -184)`
      );
      scene.mouthInterior.setAttribute('opacity', (state.beakOpen * 0.92).toFixed(2));

      // 6. Update Sparkles & Dust Particles
      for (let i = state.particles.length - 1; i >= 0; i--) {
        const pt = state.particles[i];
        pt.life += dt;
        if (pt.life >= pt.maxLife) {
          pt.node.remove();
          state.particles.splice(i, 1);
          continue;
        }
        pt.x += pt.vx * dt;
        pt.y += pt.vy * dt;
        if (pt.type === 'spark') pt.vy += 180 * dt;
        const alpha = 1 - pt.life / pt.maxLife;
        if (pt.type === 'spark') {
          const sc = 0.6 + alpha * 0.8;
          pt.node.setAttribute('transform', `translate(${pt.x.toFixed(1)}, ${pt.y.toFixed(1)}) scale(${sc.toFixed(2)})`);
        } else {
          pt.node.setAttribute('x', pt.x.toFixed(1));
          pt.node.setAttribute('y', pt.y.toFixed(1));
        }
        pt.node.setAttribute('opacity', alpha.toFixed(2));
      }

      for (let i = state.dusts.length - 1; i >= 0; i--) {
        const d = state.dusts[i];
        d.life += dt;
        if (d.life >= d.maxLife) {
          d.node.remove();
          state.dusts.splice(i, 1);
          continue;
        }
        d.x += d.vx * dt;
        d.y += d.vy * dt;
        const p = d.life / d.maxLife;
        d.node.setAttribute('cx', d.x.toFixed(1));
        d.node.setAttribute('cy', d.y.toFixed(1));
        d.node.setAttribute('r', (d.r0 * (1 + p * 1.4)).toFixed(1));
        d.node.setAttribute('opacity', ((1 - p) * 0.62).toFixed(2));
      }

      // 7. Bicycle Drivetrain, Wheels & Exact 2-Bone Pelican Leg IK!
      const wheelDeg = (state.wheelAngle * 180) / Math.PI;
      const crankDeg = (state.crankAngle * 180) / Math.PI;
      scene.rearWheel.spinner.setAttribute('transform', `rotate(${wheelDeg.toFixed(2)})`);
      scene.frontWheel.spinner.setAttribute('transform', `rotate(${wheelDeg.toFixed(2)})`);
      scene.chainringSpin.setAttribute('transform', `rotate(${crankDeg.toFixed(2)})`);
      scene.chainTopLinks.setAttribute('stroke-dashoffset', (-state.chainOffset).toFixed(2));
      scene.chainBotLinks.setAttribute('stroke-dashoffset', state.chainOffset.toFixed(2));

      // Near crank (theta) & Far crank (theta + PI)
      const nearPedal = K.getPedalState(state.crankAngle);
      const farPedal = K.getPedalState(state.crankAngle + Math.PI);

      // Update crank arms & horizontal pedals
      scene.nearCrankArm.setAttribute('x2', nearPedal.pedalX.toFixed(1));
      scene.nearCrankArm.setAttribute('y2', nearPedal.pedalY.toFixed(1));
      scene.nearCrankBorder.setAttribute('x2', nearPedal.pedalX.toFixed(1));
      scene.nearCrankBorder.setAttribute('y2', nearPedal.pedalY.toFixed(1));
      scene.nearPedalGroup.setAttribute('transform', `translate(${nearPedal.pedalX.toFixed(1)}, ${nearPedal.pedalY.toFixed(1)})`);

      scene.farCrankArm.setAttribute('x2', farPedal.pedalX.toFixed(1));
      scene.farCrankArm.setAttribute('y2', farPedal.pedalY.toFixed(1));
      scene.farPedalGroup.setAttribute('transform', `translate(${farPedal.pedalX.toFixed(1)}, ${farPedal.pedalY.toFixed(1)})`);

      // Solve 2-bone IK for both pelican legs
      const nearIK = K.solveTwoBoneIK(RIG.nearHip, nearPedal.ankle, RIG.thighLength, RIG.shinLength, 1);
      const farIK = K.solveTwoBoneIK(RIG.farHip, farPedal.ankle, RIG.thighLength, RIG.shinLength, 1);

      const nearPathD = K.buildLegPath(nearIK);
      scene.nearLegOutline.setAttribute('d', nearPathD);
      scene.nearLegPath.setAttribute('d', nearPathD);
      scene.nearLegHighlight.setAttribute('d', nearPathD);
      scene.nearFootGroup.setAttribute(
        'transform',
        `translate(${nearIK.ankle.x.toFixed(1)}, ${nearIK.ankle.y.toFixed(1)}) rotate(${nearPedal.footTiltDeg.toFixed(1)})`
      );
      scene.nearThighCuff.setAttribute(
        'transform',
        `translate(${RIG.nearHip.x}, ${RIG.nearHip.y}) rotate(${K.getThighAngleDeg(nearIK).toFixed(1)})`
      );

      const farPathD = K.buildLegPath(farIK);
      scene.farLegPath.setAttribute('d', farPathD);
      scene.farLegHighlight.setAttribute('d', farPathD);
      scene.farFootGroup.setAttribute(
        'transform',
        `translate(${farIK.ankle.x.toFixed(1)}, ${farIK.ankle.y.toFixed(1)}) rotate(${farPedal.footTiltDeg.toFixed(1)})`
      );

      // 8. Secondary Pelican Motion (Head bob, crest flutter, tail wag, billowing scarf, eye expressions)
      const speedRatio = Math.min(1, state.speedKmh / 42);
      const pedalBob = isCoasting || state.speedKmh < 0.5 ? Math.sin(state.time * 2.5) * 0.8 : Math.sin(state.crankAngle * 2) * 2.4;
      const sprintLean = speedRatio * 4.5 - (state.wheelieActive ? 6 : 0) - state.beakOpen * 5;
      scene.headNeckGroup.setAttribute(
        'transform',
        `translate(0, ${(pedalBob * 0.7).toFixed(2)}) rotate(${(sprintLean + pedalBob * 0.45).toFixed(2)} ${RIG.neckPivot.x} ${RIG.neckPivot.y})`
      );

      const crestFlutter = Math.sin(state.time * (8 + speedRatio * 14)) * (1.5 + speedRatio * 3.5);
      scene.crestGroup.setAttribute('transform', `rotate(${crestFlutter.toFixed(2)} 566 156)`);

      const tailWag = Math.sin(state.crankAngle * 2 + 0.8) * 3.5 + (state.happyTimer > 0 ? Math.sin(state.time * 22) * 4 : 0);
      scene.tailGroup.setAttribute('transform', `translate(456, 314) rotate(${tailWag.toFixed(2)})`);

      // Subtle basket fish wiggle
      const basketBounce = Math.sin(state.crankAngle * 2) * 2.5;
      scene.basketFish.setAttribute('transform', `translate(711, ${(313 + basketBounce * 0.4).toFixed(1)}) rotate(${(-36 + basketBounce).toFixed(1)})`);

      // Dynamic billowing red-white scarf
      const scarfPhase = state.time * (5 + speedRatio * 9);
      const frontScarfD = K.buildScarfPath(556, 250, speedRatio, scarfPhase, 108, 16, 12, 0);
      const backScarfD = K.buildScarfPath(552, 245, speedRatio, scarfPhase, 84, 12, 9, 1.4);
      scene.scarfFrontTail.setAttribute('d', frontScarfD);
      scene.scarfBackTail.setAttribute('d', backScarfD);
      // Center stripe follows front scarf centerline subtly
      const stripeMidY = 256 - (6 + speedRatio * 14) * 0.5 + Math.sin(scarfPhase * 1.3 - 0.8) * (4 + speedRatio * 10) * 0.6;
      const stripeEndX = 556 - 92 * (0.65 + speedRatio * 0.45);
      const stripeEndY = 259 - (6 + speedRatio * 14) * 0.82 + Math.sin(scarfPhase * 1.3 - 2.2) * (4 + speedRatio * 13) * 0.9;
      scene.scarfStripe.setAttribute('d', `M 550 250 Q ${((550 + stripeEndX) / 2).toFixed(1)} ${stripeMidY.toFixed(1)} ${stripeEndX.toFixed(1)} ${stripeEndY.toFixed(1)}`);

      // Natural blinking & happy squint
      if (state.happyTimer > 0) {
        state.happyTimer = Math.max(0, state.happyTimer - dt);
        scene.eyeOpenGroup.setAttribute('opacity', '0');
        scene.eyeBlinkLine.setAttribute('opacity', '0');
        scene.eyeHappyLine.setAttribute('opacity', '1');
      } else {
        scene.eyeHappyLine.setAttribute('opacity', '0');
        state.blinkTimer -= dt;
        if (state.blinkTimer <= 0) {
          state.blinkProgress += dt / 0.14;
          if (state.blinkProgress >= 1) {
            state.blinkProgress = 0;
            state.blinkTimer = 2.6 + Math.random() * 3.2;
          }
          const blinking = state.blinkProgress > 0.15 && state.blinkProgress < 0.85;
          scene.eyeOpenGroup.setAttribute('opacity', blinking ? '0' : '1');
          scene.eyeBlinkLine.setAttribute('opacity', blinking ? '1' : '0');
        } else {
          scene.eyeOpenGroup.setAttribute('opacity', '1');
          scene.eyeBlinkLine.setAttribute('opacity', '0');
        }
      }

      // Brass Bell animation & visual sound waves
      if (state.bellTimer > 0) {
        state.bellTimer = Math.max(0, state.bellTimer - dt);
        const p = 1 - state.bellTimer / 0.68;
        const strikeAngle = Math.sin(p * Math.PI * 6) * 20;
        scene.bellStriker.setAttribute('transform', `rotate(${strikeAngle.toFixed(1)} -7 1)`);
        const waveScale = 0.7 + p * 0.9;
        const waveOp = Math.sin(p * Math.PI);
        scene.bellWaveGroup.setAttribute('opacity', waveOp.toFixed(2));
        scene.bellWaveGroup.setAttribute('transform', `translate(667, ${(297 - p * 12).toFixed(1)}) scale(${waveScale.toFixed(2)})`);
      } else {
        scene.bellStriker.setAttribute('transform', '');
        scene.bellWaveGroup.setAttribute('opacity', '0');
      }

      // 9. Apply Whole-Bike Transform (Road Micro-Suspension + Bunny Hop + Rear-Axle Wheelie)
      const microBump = state.grounded && state.speedKmh > 1 ? Math.sin(state.worldScrollPx * 0.045) * 1.1 : 0;
      const totalY = state.jumpY + microBump;
      scene.bikeRig.setAttribute(
        'transform',
        `translate(0, ${totalY.toFixed(2)}) rotate(${state.wheelieAngle.toFixed(2)} ${RIG.rearAxle.x} ${RIG.rearAxle.y})`
      );

      // Update ground shadow dynamically with jump height & wheelie angle
      const heightRatio = Math.max(0.35, 1 + state.jumpY / 260);
      const shadowShiftX = state.wheelieAngle * 0.8;
      scene.bikeShadow.setAttribute('cx', (594 + shadowShiftX).toFixed(1));
      scene.bikeShadow.setAttribute('rx', (174 * heightRatio).toFixed(1));
      scene.bikeShadow.setAttribute('ry', (14 * heightRatio).toFixed(1));
      scene.bikeShadow.setAttribute('opacity', heightRatio.toFixed(2));

      // 10. Update HUD Readouts
      const rpm = Math.round((crankOmega * 60) / (Math.PI * 2));
      statSpeed.textContent = `${state.speedKmh.toFixed(1)} km/h`;
      statRpm.textContent = `${rpm} RPM`;
      statDist.textContent =
        state.distanceMeters >= 1000
          ? `${(state.distanceMeters / 1000).toFixed(2)} km`
          : `${Math.floor(state.distanceMeters)} m`;

      if (!state.grounded) {
        modeBadge.textContent = '✨ 凌空兔跳';
      } else if (state.wheelieActive && state.speedKmh > 4) {
        modeBadge.textContent = '🔥 翘头杂技';
      } else if (state.speedKmh < 0.5) {
        modeBadge.textContent = '🌊 海边小憩';
      } else if (isCoasting) {
        modeBadge.textContent = '🍃 惯性滑行';
      } else if (state.speedKmh >= 30) {
        modeBadge.textContent = '⚡ 海风冲刺';
      } else {
        modeBadge.textContent = `🚲 ${scene.THEMES[state.theme].label}`;
      }

      requestAnimationFrame(step);
    }

    requestAnimationFrame(step);
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', init);
  } else {
    init();
  }
})(window);
