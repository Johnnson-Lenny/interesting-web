(function (global) {
  'use strict';

  const ns = (global.PelicanRide = global.PelicanRide || {});
  const SVG_NS = 'http://www.w3.org/2000/svg';

  function el(tag, attrs, parent) {
    const node = document.createElementNS(SVG_NS, tag);
    if (attrs) {
      for (const [k, v] of Object.entries(attrs)) {
        if (v !== undefined && v !== null) {
          node.setAttribute(k, String(v));
        }
      }
    }
    if (parent) parent.appendChild(node);
    return node;
  }

  /**
   * Theme palettes for Day, Sunset, and Night coastal rides.
   */
  const THEMES = {
    day: {
      label: '晴日海岸',
      skyTop: '#38bdf8',
      skyMid: '#7dd3fc',
      skyBot: '#fef3c7',
      sunColor: '#fde047',
      sunHalo: 'rgba(253, 224, 71, 0.35)',
      sunY: 118,
      sunX: 960,
      moonOpacity: 0,
      starsOpacity: 0,
      cloudFill: '#ffffff',
      cloudShadow: '#dbeafe',
      seaFar: '#0284c7',
      seaNear: '#0ea5e9',
      seaGlint: 'rgba(255, 255, 255, 0.52)',
      hillFar: '#60a5fa',
      hillMid: '#3b82f6',
      lighthouseBeamOpacity: 0.04,
      headlightOpacity: 0,
      lampGlowOpacity: 0,
      roadTop: '#475569',
      roadBot: '#334155',
      curbFill: '#e2e8f0',
      laneDash: '#fef9c3',
      boardwalkRail: '#f8fafc',
      sandFill: '#fde68a',
      foamFill: '#f0f9ff',
      palmTrunk: '#92400e',
      palmLeaf: '#15803d',
      palmLeafLight: '#22c55e',
      ambientShadow: 'rgba(15, 23, 42, 0.22)',
      cottageWindow: '#bfdbfe',
    },
    sunset: {
      label: '金色日落',
      skyTop: '#312e81',
      skyMid: '#e11d48',
      skyBot: '#fdba74',
      sunColor: '#fb923c',
      sunHalo: 'rgba(251, 146, 60, 0.45)',
      sunY: 274,
      sunX: 930,
      moonOpacity: 0,
      starsOpacity: 0.35,
      cloudFill: '#fed7aa',
      cloudShadow: '#fb7185',
      seaFar: '#9d174d',
      seaNear: '#be185d',
      seaGlint: 'rgba(253, 186, 116, 0.65)',
      hillFar: '#581c87',
      hillMid: '#4c1d95',
      lighthouseBeamOpacity: 0.32,
      headlightOpacity: 0.45,
      lampGlowOpacity: 0.72,
      roadTop: '#3f3548',
      roadBot: '#292130',
      curbFill: '#cbd5e1',
      laneDash: '#fde68a',
      boardwalkRail: '#fde4cf',
      sandFill: '#e8a87c',
      foamFill: '#fbcfe8',
      palmTrunk: '#5c2d16',
      palmLeaf: '#14532d',
      palmLeafLight: '#166534',
      ambientShadow: 'rgba(30, 15, 45, 0.34)',
      cottageWindow: '#fde047',
    },
    night: {
      label: '星夜骑行',
      skyTop: '#020617',
      skyMid: '#0f172a',
      skyBot: '#1e293b',
      sunColor: '#fde047',
      sunHalo: 'rgba(253, 224, 71, 0)',
      sunY: 420,
      sunX: 930,
      moonOpacity: 1,
      starsOpacity: 0.95,
      cloudFill: '#334155',
      cloudShadow: '#1e293b',
      seaFar: '#0c192c',
      seaNear: '#0f2942',
      seaGlint: 'rgba(226, 232, 240, 0.35)',
      hillFar: '#0f172a',
      hillMid: '#1e293b',
      lighthouseBeamOpacity: 0.62,
      headlightOpacity: 0.92,
      lampGlowOpacity: 0.95,
      roadTop: '#1e293b',
      roadBot: '#0f172a',
      curbFill: '#64748b',
      laneDash: '#94a3b8',
      boardwalkRail: '#94a3b8',
      sandFill: '#283548',
      foamFill: '#475569',
      palmTrunk: '#291d19',
      palmLeaf: '#064e3b',
      palmLeafLight: '#065f46',
      ambientShadow: 'rgba(2, 6, 23, 0.55)',
      cottageWindow: '#fef08a',
    },
  };

  /**
   * Builds a spoked bicycle wheel group centered at (0, 0).
   */
  function buildWheel(parent, radius) {
    const g = el('g', {}, parent);
    const tireR = radius - 4.5;
    const rimOuter = radius - 9;
    const rimInner = radius - 14.5;

    // Outer dark rubber tread
    el('circle', { cx: 0, cy: 0, r: tireR, fill: 'none', stroke: '#1e293b', 'stroke-width': 9 }, g);
    // Vintage cream gumwall sidewall
    el('circle', { cx: 0, cy: 0, r: tireR - 2.6, fill: 'none', stroke: '#f5e6c8', 'stroke-width': 3.2 }, g);

    // Spinning inner wheel (spokes, valve, rim highlight, brake disc)
    const spinG = el('g', {}, g);

    // 16 crossed stainless steel spokes
    const spokeCount = 16;
    for (let i = 0; i < spokeCount; i++) {
      const a1 = (i / spokeCount) * Math.PI * 2;
      const a2 = a1 + (i % 2 === 0 ? 0.28 : -0.28);
      const x1 = Math.cos(a1) * 9;
      const y1 = Math.sin(a1) * 9;
      const x2 = Math.cos(a2) * rimInner;
      const y2 = Math.sin(a2) * rimInner;
      el(
        'line',
        {
          x1: x1.toFixed(1),
          y1: y1.toFixed(1),
          x2: x2.toFixed(1),
          y2: y2.toFixed(1),
          stroke: '#cbd5e1',
          'stroke-width': 1.35,
          opacity: 0.85,
        },
        spinG
      );
    }

    // Brushed alloy rim
    el('circle', { cx: 0, cy: 0, r: (rimOuter + rimInner) / 2, fill: 'none', stroke: '#94a3b8', 'stroke-width': 5.2 }, spinG);
    el('circle', { cx: 0, cy: 0, r: rimOuter - 1, fill: 'none', stroke: '#f8fafc', 'stroke-width': 1.4, opacity: 0.85 }, spinG);

    // Brass valve stem & small white spoke reflector so rotation is vividly legible
    el('rect', { x: -1.5, y: rimInner - 9, width: 3, height: 9, rx: 1, fill: '#d97706' }, spinG);
    el('rect', { x: -2.2, y: -rimInner + 14, width: 4.4, height: 11, rx: 2, fill: '#fbbf24', stroke: '#b45309', 'stroke-width': 0.8 }, spinG);

    // Chrome hub flange & axle nut
    el('circle', { cx: 0, cy: 0, r: 10, fill: '#e2e8f0', stroke: '#64748b', 'stroke-width': 1.8 }, spinG);
    el('circle', { cx: 0, cy: 0, r: 4.5, fill: '#475569' }, spinG);
    el('circle', { cx: -1.5, cy: -1.5, r: 1.4, fill: '#f8fafc' }, spinG);

    return { root: g, spinner: spinG };
  }

  /**
   * Builds a detailed horizontal bicycle pedal centered at (0, 0).
   */
  function buildPedal(parent, isFar) {
    const g = el('g', {}, parent);
    el(
      'rect',
      {
        x: -16,
        y: -4,
        width: 32,
        height: 8,
        rx: 3,
        fill: isFar ? '#334155' : '#1e293b',
        stroke: isFar ? '#475569' : '#64748b',
        'stroke-width': 1.2,
      },
      g
    );
    // Grip studs
    for (let x = -11; x <= 11; x += 5.5) {
      el('rect', { x: x - 1, y: -5.2, width: 2, height: 1.5, fill: '#94a3b8' }, g);
    }
    // Amber pedal reflector
    el('rect', { x: -7, y: -1.6, width: 14, height: 3.2, rx: 1, fill: isFar ? '#d97706' : '#fbbf24' }, g);
    // Spindle bolt
    el('circle', { cx: 0, cy: 0, r: 2.3, fill: '#cbd5e1' }, g);
    return g;
  }

  /**
   * Builds a webbed pelican foot anchored at ankle (0, 0) extending forward (+x) over the pedal.
   */
  function buildWebbedFoot(parent, isFar) {
    const g = el('g', {}, parent);
    const fill = isFar ? '#c25912' : '#f97316';
    const webFill = isFar ? '#9a3412' : '#ea580c';
    const stroke = isFar ? '#7c2d12' : '#9a3412';

    // Webbed membrane between toes
    el(
      'path',
      {
        d: 'M -7 2 C 2 2, 14 0, 24 4 C 19 8, 12 9, 5 8 C -2 8, -9 7, -11 5 Z',
        fill: webFill,
        stroke,
        'stroke-width': 1.2,
        'stroke-linejoin': 'round',
      },
      g
    );
    // Main forward toes resting firmly on pedal
    el(
      'path',
      {
        d: 'M -8 1 C -2 -1, 10 -1, 25 2.5 C 27 3.2, 26 6, 23 5.8 C 11 5.2, 0 5.5, -10 5.5 C -12 5.2, -11 2, -8 1 Z',
        fill,
        stroke,
        'stroke-width': 1.3,
      },
      g
    );
    // Little toe detail line + claw tip
    el('path', { d: 'M 4 2.5 L 21 4.2', stroke, 'stroke-width': 1, opacity: 0.6 }, g);
    el('circle', { cx: 0, cy: 0, r: 4.2, fill, stroke, 'stroke-width': 1.2 }, g);
    return g;
  }

  /**
   * Builds a coastal palm tree graphic anchored at base (0, 0).
   */
  function buildPalmTree(parent, scale, lean) {
    const g = el('g', { transform: `scale(${scale})` }, parent);
    const topX = lean;
    const topY = -170;

    // Curved segmented trunk
    const trunk = el(
      'path',
      {
        d: `M -9 0 Q ${lean * 0.35 - 6} -85 ${topX - 4} ${topY} L ${topX + 4} ${topY} Q ${lean * 0.35 + 7} -85 10 0 Z`,
        class: 'palm-trunk',
      },
      g
    );

    // Crown fronds
    const fronds = [
      { angle: -155, len: 74, droop: 36, light: false },
      { angle: -120, len: 68, droop: 26, light: true },
      { angle: -42, len: 72, droop: 28, light: true },
      { angle: -12, len: 76, droop: 42, light: false },
      { angle: 165, len: 58, droop: 40, light: false },
      { angle: 18, len: 62, droop: 44, light: true },
    ];
    const crown = el('g', { transform: `translate(${topX}, ${topY})` }, g);
    fronds.forEach((f) => {
      const rad = (f.angle * Math.PI) / 180;
      const ex = Math.cos(rad) * f.len;
      const ey = Math.sin(rad) * f.len + f.droop;
      const cx = ex * 0.55;
      const cy = Math.sin(rad) * f.len * 0.7 - 10;
      el(
        'path',
        {
          d: `M 0 0 Q ${cx.toFixed(1)} ${(cy - 10).toFixed(1)} ${ex.toFixed(1)} ${ey.toFixed(1)} Q ${(cx * 0.92).toFixed(1)} ${(cy + 9).toFixed(1)} 0 4 Z`,
          class: f.light ? 'palm-leaf-light' : 'palm-leaf',
        },
        crown
      );
    });
    // Coconuts cluster
    el('circle', { cx: -3, cy: 5, r: 4.5, fill: '#78350f' }, crown);
    el('circle', { cx: 4, cy: 6, r: 4.5, fill: '#92400e' }, crown);

    return { root: g, trunk, crown };
  }

  /**
   * Builds a coastal wooden boardwalk lamp post anchored at base (0, 0).
   */
  function buildLampPost(parent) {
    const g = el('g', {}, parent);
    el('rect', { x: -4.5, y: -122, width: 9, height: 122, rx: 2, fill: '#334155' }, g);
    el('rect', { x: -7, y: -12, width: 14, height: 12, rx: 2, fill: '#1e293b' }, g);
    el('path', { d: 'M -11 -122 L 11 -122 L 8 -138 L -8 -138 Z', fill: '#fef08a', stroke: '#334155', 'stroke-width': 2 }, g);
    el('path', { d: 'M -13 -138 L 0 -148 L 13 -138 Z', fill: '#1e293b' }, g);
    // Warm glow halo (controlled by theme)
    const glow = el('circle', { cx: 0, cy: -130, r: 42, fill: 'url(#lampGlowGrad)', class: 'lamp-glow' }, g);
    return { root: g, glow };
  }

  /**
   * Constructs the complete interactive SVG scene and returns structured element handles.
   */
  function createScene(svg) {
    const RIG = ns.RIG;
    svg.innerHTML = '';

    // ---------------------------------------------------------
    // 1. DEFS (Gradients, Filters, ClipPaths)
    // ---------------------------------------------------------
    const defs = el('defs', {}, svg);

    const skyGrad = el('linearGradient', { id: 'skyGrad', x1: 0, y1: 0, x2: 0, y2: 1 }, defs);
    const skyStopTop = el('stop', { offset: '0%', 'stop-color': THEMES.day.skyTop }, skyGrad);
    const skyStopMid = el('stop', { offset: '58%', 'stop-color': THEMES.day.skyMid }, skyGrad);
    const skyStopBot = el('stop', { offset: '100%', 'stop-color': THEMES.day.skyBot }, skyGrad);

    const seaGrad = el('linearGradient', { id: 'seaGrad', x1: 0, y1: 0, x2: 0, y2: 1 }, defs);
    const seaStopFar = el('stop', { offset: '0%', 'stop-color': THEMES.day.seaFar }, seaGrad);
    const seaStopNear = el('stop', { offset: '100%', 'stop-color': THEMES.day.seaNear }, seaGrad);

    const roadGrad = el('linearGradient', { id: 'roadGrad', x1: 0, y1: 0, x2: 0, y2: 1 }, defs);
    const roadStopTop = el('stop', { offset: '0%', 'stop-color': THEMES.day.roadTop }, roadGrad);
    const roadStopBot = el('stop', { offset: '100%', 'stop-color': THEMES.day.roadBot }, roadGrad);

    // Pelican feather body gradient
    const featherGrad = el('linearGradient', { id: 'featherGrad', x1: 0.2, y1: 0, x2: 0.4, y2: 1 }, defs);
    el('stop', { offset: '0%', 'stop-color': '#ffffff' }, featherGrad);
    el('stop', { offset: '62%', 'stop-color': '#fbf8f1' }, featherGrad);
    el('stop', { offset: '100%', 'stop-color': '#dce6f0' }, featherGrad);

    const wingGrad = el('linearGradient', { id: 'wingGrad', x1: 0, y1: 0, x2: 0.3, y2: 1 }, defs);
    el('stop', { offset: '0%', 'stop-color': '#ffffff' }, wingGrad);
    el('stop', { offset: '68%', 'stop-color': '#f1f5f9' }, wingGrad);
    el('stop', { offset: '100%', 'stop-color': '#cbd5e1' }, wingGrad);

    // Beak & expandable gular pouch gradients
    const upperBeakGrad = el('linearGradient', { id: 'upperBeakGrad', x1: 0, y1: 0, x2: 1, y2: 0.3 }, defs);
    el('stop', { offset: '0%', 'stop-color': '#fde68a' }, upperBeakGrad);
    el('stop', { offset: '55%', 'stop-color': '#fbbf24' }, upperBeakGrad);
    el('stop', { offset: '100%', 'stop-color': '#f97316' }, upperBeakGrad);

    const pouchGrad = el('linearGradient', { id: 'pouchGrad', x1: 0.2, y1: 0, x2: 0.4, y2: 1 }, defs);
    el('stop', { offset: '0%', 'stop-color': '#fdba74' }, pouchGrad);
    el('stop', { offset: '50%', 'stop-color': '#fb923c' }, pouchGrad);
    el('stop', { offset: '100%', 'stop-color': '#ea580c' }, pouchGrad);

    // Vintage teal bicycle frame gradient
    const frameGrad = el('linearGradient', { id: 'frameGrad', x1: 0, y1: 0, x2: 1, y2: 1 }, defs);
    el('stop', { offset: '0%', 'stop-color': '#2dd4bf' }, frameGrad);
    el('stop', { offset: '50%', 'stop-color': '#0d9488' }, frameGrad);
    el('stop', { offset: '100%', 'stop-color': '#0f766e' }, frameGrad);

    // Leather saddle gradient
    const leatherGrad = el('linearGradient', { id: 'leatherGrad', x1: 0, y1: 0, x2: 0, y2: 1 }, defs);
    el('stop', { offset: '0%', 'stop-color': '#b45309' }, leatherGrad);
    el('stop', { offset: '100%', 'stop-color': '#78350f' }, leatherGrad);

    // Headlight volumetric beam
    const headlightGrad = el('linearGradient', { id: 'headlightGrad', x1: 0, y1: 0.5, x2: 1, y2: 0.5 }, defs);
    el('stop', { offset: '0%', 'stop-color': '#fef08a', 'stop-opacity': 0.72 }, headlightGrad);
    el('stop', { offset: '60%', 'stop-color': '#fef08a', 'stop-opacity': 0.24 }, headlightGrad);
    el('stop', { offset: '100%', 'stop-color': '#fef08a', 'stop-opacity': 0 }, headlightGrad);

    // Lighthouse beam gradient (origin is right side x=0 in local coords, fading outward to left x=-240)
    const lighthouseBeamGrad = el('linearGradient', { id: 'lighthouseBeamGrad', x1: 1, y1: 0.5, x2: 0, y2: 0.5 }, defs);
    el('stop', { offset: '0%', 'stop-color': '#fef9c3', 'stop-opacity': 0.88 }, lighthouseBeamGrad);
    el('stop', { offset: '55%', 'stop-color': '#fef9c3', 'stop-opacity': 0.28 }, lighthouseBeamGrad);
    el('stop', { offset: '100%', 'stop-color': '#fef9c3', 'stop-opacity': 0 }, lighthouseBeamGrad);

    // Lamp glow radial gradient
    const lampGlowGrad = el('radialGradient', { id: 'lampGlowGrad', cx: '50%', cy: '50%', r: '50%' }, defs);
    el('stop', { offset: '0%', 'stop-color': '#fef08a', 'stop-opacity': 0.85 }, lampGlowGrad);
    el('stop', { offset: '55%', 'stop-color': '#fbbf24', 'stop-opacity': 0.22 }, lampGlowGrad);
    el('stop', { offset: '100%', 'stop-color': '#fbbf24', 'stop-opacity': 0 }, lampGlowGrad);

    // Sun & Moon soft radial glow halos
    const sunHaloGrad = el('radialGradient', { id: 'sunHaloGrad', cx: '50%', cy: '50%', r: '50%' }, defs);
    const sunHaloInner = el('stop', { offset: '0%', 'stop-color': '#fef08a', 'stop-opacity': 0.75 }, sunHaloGrad);
    const sunHaloMid = el('stop', { offset: '55%', 'stop-color': '#fde047', 'stop-opacity': 0.28 }, sunHaloGrad);
    el('stop', { offset: '100%', 'stop-color': '#fde047', 'stop-opacity': 0 }, sunHaloGrad);

    const moonHaloGrad = el('radialGradient', { id: 'moonHaloGrad', cx: '50%', cy: '50%', r: '50%' }, defs);
    el('stop', { offset: '0%', 'stop-color': '#fef9c3', 'stop-opacity': 0.42 }, moonHaloGrad);
    el('stop', { offset: '60%', 'stop-color': '#e2e8f0', 'stop-opacity': 0.14 }, moonHaloGrad);
    el('stop', { offset: '100%', 'stop-color': '#e2e8f0', 'stop-opacity': 0 }, moonHaloGrad);

    // Fish silver shimmer gradient
    const fishGrad = el('linearGradient', { id: 'fishGrad', x1: 0, y1: 0, x2: 0, y2: 1 }, defs);
    el('stop', { offset: '0%', 'stop-color': '#38bdf8' }, fishGrad);
    el('stop', { offset: '45%', 'stop-color': '#e0f2fe' }, fishGrad);
    el('stop', { offset: '100%', 'stop-color': '#94a3b8' }, fishGrad);

    // ---------------------------------------------------------
    // 2. SKY, STARS, SUN, MOON & CLOUDS
    // ---------------------------------------------------------
    el('rect', { x: 0, y: 0, width: 1200, height: 350, fill: 'url(#skyGrad)' }, svg);

    // Twinkling stars layer
    const starsGroup = el('g', { opacity: 0 }, svg);
    const starCoords = [
      [85, 58, 1.8], [160, 108, 1.3], [220, 46, 2.1], [295, 88, 1.5], [350, 38, 1.7],
      [428, 78, 2.2], [492, 48, 1.3], [568, 96, 1.8], [625, 42, 2.0], [705, 76, 1.4],
      [785, 52, 2.3], [848, 92, 1.5], [912, 40, 1.7], [1040, 62, 2.0], [1120, 95, 1.6],
      [1155, 44, 1.4], [125, 155, 1.2], [472, 145, 1.5], [750, 134, 1.3], [1075, 146, 1.6],
    ];
    const stars = starCoords.map(([x, y, r], i) => {
      const s = el('circle', { cx: x, cy: y, r, fill: '#f8fafc', opacity: 0.7 }, starsGroup);
      return { node: s, phase: i * 0.9 };
    });

    // Sun & Soft Radial Halo
    const sunGroup = el('g', { transform: `translate(${THEMES.day.sunX}, ${THEMES.day.sunY})` }, svg);
    const sunHalo = el('circle', { cx: 0, cy: 0, r: 96, fill: 'url(#sunHaloGrad)' }, sunGroup);
    const sunDisc = el('circle', { cx: 0, cy: 0, r: 42, fill: THEMES.day.sunColor }, sunGroup);

    // Crescent Moon (for night mode)
    const moonGroup = el('g', { transform: 'translate(960, 108)', opacity: 0 }, svg);
    el('circle', { cx: 0, cy: 0, r: 68, fill: 'url(#moonHaloGrad)' }, moonGroup);
    el(
      'path',
      {
        d: 'M 10 -27 A 28 28 0 1 0 10 27 A 18 27 0 1 1 10 -27 Z',
        fill: '#fef9c3',
      },
      moonGroup
    );

    // Parallax Clouds
    const cloudsLayer = el('g', {}, svg);
    const cloudDefs = [
      { x: 140, y: 92, s: 1.05, speed: 0.08 },
      { x: 460, y: 68, s: 0.85, speed: 0.06 },
      { x: 780, y: 112, s: 1.15, speed: 0.09 },
      { x: 1120, y: 78, s: 0.92, speed: 0.07 },
    ];
    const clouds = cloudDefs.map((c) => {
      const g = el('g', { transform: `translate(${c.x}, ${c.y}) scale(${c.s})` }, cloudsLayer);
      el(
        'path',
        {
          d: 'M -52 14 C -68 14, -72 -6, -54 -10 C -50 -28, -24 -34, -10 -22 C 0 -38, 30 -36, 38 -16 C 58 -16, 66 2, 52 14 Z',
          class: 'cloud-shadow',
          transform: 'translate(3, 5)',
        },
        g
      );
      el(
        'path',
        {
          d: 'M -52 14 C -68 14, -72 -6, -54 -10 C -50 -28, -24 -34, -10 -22 C 0 -38, 30 -36, 38 -16 C 58 -16, 66 2, 52 14 Z',
          class: 'cloud-fill',
        },
        g
      );
      return { node: g, x: c.x, y: c.y, s: c.s, speed: c.speed };
    });

    // Distant flapping seagulls
    const gullsLayer = el('g', {}, svg);
    const gulls = [
      { x: 260, y: 158, s: 0.9, phase: 0.2, speed: 0.16 },
      { x: 315, y: 142, s: 0.72, phase: 1.8, speed: 0.14 },
      { x: 690, y: 168, s: 0.82, phase: 3.1, speed: 0.15 },
    ].map((g) => {
      const p = el(
        'path',
        {
          d: 'M -14 0 Q -7 -8 0 0 Q 7 -8 14 0',
          fill: 'none',
          stroke: '#f8fafc',
          'stroke-width': 2.2,
          'stroke-linecap': 'round',
          opacity: 0.85,
        },
        gullsLayer
      );
      return { node: p, ...g };
    });

    // ---------------------------------------------------------
    // 3. OCEAN, DISTANT COASTLINE, LIGHTHOUSE & SAILBOATS
    // ---------------------------------------------------------
    // Ocean backdrop
    el('rect', { x: 0, y: 318, width: 1200, height: 150, fill: 'url(#seaGrad)' }, svg);

    // Distant parallax headland with lighthouse & coastal cottages (wraps cleanly every 1500px)
    const headlandLayer = el('g', {}, svg);
    const headlandItems = [0, 1500].map((offsetX) => {
      const g = el('g', { transform: `translate(${offsetX}, 0)` }, headlandLayer);
      // Far coastal hills
      el('path', { d: 'M 40 320 Q 170 264 310 302 Q 430 278 540 320 Z', class: 'hill-far' }, g);
      el('path', { d: 'M 780 320 Q 940 248 1120 296 Q 1230 276 1360 320 Z', class: 'hill-far' }, g);
      el('path', { d: 'M 880 320 Q 1030 268 1165 320 Z', class: 'hill-mid' }, g);

      // Charming seaside cottages on the cape
      const cottage1 = el('g', { transform: 'translate(998, 286)' }, g);
      el('rect', { x: 0, y: 8, width: 22, height: 16, fill: '#f8fafc' }, cottage1);
      el('polygon', { points: '-3,8 11,-2 25,8', fill: '#e11d48' }, cottage1);
      el('rect', { x: 6, y: 13, width: 5, height: 6, class: 'cottage-win' }, cottage1);
      el('rect', { x: 14, y: 13, width: 4, height: 5, class: 'cottage-win' }, cottage1);

      // Iconic Red & White Striped Lighthouse
      const lh = el('g', { transform: 'translate(1055, 294)' }, g);
      // Rotating light beam
      const beam = el('polygon', { points: '0,-58 -240,-96 -240,-20', fill: 'url(#lighthouseBeamGrad)', class: 'lh-beam' }, lh);
      // Tower
      el('polygon', { points: '-11,0 -7,-54 7,-54 11,0', fill: '#f8fafc', stroke: '#cbd5e1', 'stroke-width': 0.8 }, lh);
      el('polygon', { points: '-9.6,-14 -8.2,-28 8.2,-28 9.6,-14', fill: '#ef4444' }, lh);
      el('polygon', { points: '-7.8,-40 -7.2,-51 7.2,-51 7.8,-40', fill: '#ef4444' }, lh);
      // Lantern gallery
      el('rect', { x: -9, y: -56, width: 18, height: 3, fill: '#1e293b' }, lh);
      el('rect', { x: -6, y: -64, width: 12, height: 8, fill: '#fef08a' }, lh);
      el('polygon', { points: '-8,-64 0,-73 8,-64', fill: '#dc2626' }, lh);

      return { node: g, beam, baseOffset: offsetX };
    });

    // Shimmering water glints under sun/moon
    const glintGroup = el('g', {}, svg);
    const glints = [];
    for (let i = 0; i < 10; i++) {
      const y = 328 + i * 10;
      const w = 110 - i * 6;
      const r = el(
        'rect',
        {
          x: 930 - w / 2,
          y,
          width: w,
          height: 3.2,
          rx: 1.6,
          class: 'sea-glint',
          opacity: 0.75 - i * 0.05,
        },
        glintGroup
      );
      glints.push({ node: r, baseW: w, phase: i * 0.8 });
    }

    // Sailboats gliding on bay
    const boatsLayer = el('g', {}, svg);
    const boats = [
      { x: 240, y: 344, s: 0.78, speed: 0.11 },
      { x: 760, y: 336, s: 0.62, speed: 0.08 },
      { x: 1120, y: 350, s: 0.88, speed: 0.13 },
    ].map((b) => {
      const g = el('g', { transform: `translate(${b.x}, ${b.y}) scale(${b.s})` }, boatsLayer);
      el('path', { d: 'M -18 0 L 18 0 L 13 7 L -14 7 Z', fill: '#f8fafc', stroke: '#cbd5e1', 'stroke-width': 0.8 }, g);
      el('line', { x1: 0, y1: 0, x2: 0, y2: -32, stroke: '#475569', 'stroke-width': 1.5 }, g);
      el('polygon', { points: '1,-30 16,-4 1,-4', fill: '#fff7ed' }, g);
      el('polygon', { points: '-1,-26 -13,-4 -1,-4', fill: '#bae6fd' }, g);
      return { node: g, ...b };
    });

    // Gentle ocean wave foam strips
    const wavesLayer = el('g', {}, svg);
    const waveStrips = [0, 600, 1200].map((ox) => {
      const g = el('g', { transform: `translate(${ox}, 0)` }, wavesLayer);
      el(
        'path',
        {
          d: 'M 0 368 Q 75 362 150 368 T 300 368 T 450 368 T 600 368',
          fill: 'none',
          stroke: 'rgba(255,255,255,0.34)',
          'stroke-width': 2.4,
          'stroke-linecap': 'round',
        },
        g
      );
      el(
        'path',
        {
          d: 'M 25 394 Q 100 388 175 394 T 325 394 T 475 394 T 625 394',
          fill: 'none',
          stroke: 'rgba(255,255,255,0.42)',
          'stroke-width': 2.8,
          'stroke-linecap': 'round',
        },
        g
      );
      return { node: g, baseOffset: ox };
    });

    // Sandy beach strip between sea & boardwalk (themed cleanly across day/sunset/night)
    const beachSand = el('rect', { x: 0, y: 416, width: 1200, height: 34, fill: THEMES.day.sandFill }, svg);
    const beachFoam = el('path', { d: 'M 0 416 Q 150 408 300 416 T 600 416 T 900 416 T 1200 416 L 1200 426 L 0 426 Z', fill: THEMES.day.foamFill, opacity: 0.72 }, svg);

    // ---------------------------------------------------------
    // 4. MIDGROUND SEASIDE PROMENADE (PALMS, LAMPS, RAILING)
    // ---------------------------------------------------------
    // Repeating promenade layer (period = 1440px)
    const promenadeLayer = el('g', {}, svg);
    const promenadeTiles = [0, 1440].map((offsetX) => {
      const g = el('g', { transform: `translate(${offsetX}, 0)` }, promenadeLayer);

      // Palms at staggered depths & leans
      const palmSpecs = [
        { x: 110, y: 452, s: 0.88, lean: 18 },
        { x: 430, y: 452, s: 1.0, lean: -14 },
        { x: 820, y: 452, s: 0.92, lean: 22 },
        { x: 1170, y: 452, s: 0.96, lean: -18 },
      ];
      palmSpecs.forEach((p) => {
        const holder = el('g', { transform: `translate(${p.x}, ${p.y})` }, g);
        buildPalmTree(holder, p.s, p.lean);
      });

      // Vintage coastal lamp posts
      [270, 630, 990, 1350].forEach((lx) => {
        const holder = el('g', { transform: `translate(${lx}, 458)` }, g);
        buildLampPost(holder);
      });

      // Seaside promenade white wooden railing
      el('rect', { x: 0, y: 422, width: 1440, height: 5, class: 'boardwalk-rail' }, g);
      el('rect', { x: 0, y: 440, width: 1440, height: 4, class: 'boardwalk-rail' }, g);
      for (let rx = 0; rx < 1440; rx += 60) {
        el('rect', { x: rx, y: 418, width: 6, height: 44, rx: 1.5, class: 'boardwalk-rail' }, g);
      }

      return { node: g, baseOffset: offsetX };
    });

    // ---------------------------------------------------------
    // 5. FOREGROUND COASTAL BIKE LANE / ROAD
    // ---------------------------------------------------------
    // Sidewalk apron & curb
    el('rect', { x: 0, y: 454, width: 1200, height: 22, class: 'curb-fill' }, svg);
    el('rect', { x: 0, y: 472, width: 1200, height: 6, fill: '#94a3b8' }, svg);
    // Main asphalt road
    el('rect', { x: 0, y: 478, width: 1200, height: 202, fill: 'url(#roadGrad)' }, svg);
    // Subtle shoulder line
    el('line', { x1: 0, y1: 492, x2: 1200, y2: 492, stroke: 'rgba(255,255,255,0.22)', 'stroke-width': 2.5 }, svg);
    el('line', { x1: 0, y1: 604, x2: 1200, y2: 604, stroke: 'rgba(255,255,255,0.18)', 'stroke-width': 3 }, svg);

    // Scrolling road markings & pebbles (period = 1200px)
    const roadMarksLayer = el('g', {}, svg);
    const roadTiles = [0, 1200].map((ox) => {
      const g = el('g', { transform: `translate(${ox}, 0)` }, roadMarksLayer);
      for (let x = 20; x < 1200; x += 120) {
        el('rect', { x, y: 544, width: 62, height: 7, rx: 3.5, class: 'lane-dash', opacity: 0.82 }, g);
      }
      // Subtle road texture dots & pebbles
      for (let x = 15; x < 1200; x += 75) {
        el('ellipse', { cx: x, cy: 515 + ((x * 7) % 18), rx: 4, ry: 1.4, fill: 'rgba(255,255,255,0.08)' }, g);
        el('ellipse', { cx: x + 32, cy: 572 + ((x * 11) % 24), rx: 5, ry: 1.6, fill: 'rgba(15,23,42,0.25)' }, g);
      }
      // Coastal bike-path painted symbol every 600px
      [300, 900].forEach((bx) => {
        const icon = el('g', { transform: `translate(${bx}, 632) scale(1, 0.42)`, opacity: 0.22 }, g);
        el('circle', { cx: -20, cy: 0, r: 12, fill: 'none', stroke: '#f8fafc', 'stroke-width': 3 }, icon);
        el('circle', { cx: 20, cy: 0, r: 12, fill: 'none', stroke: '#f8fafc', 'stroke-width': 3 }, icon);
        el('path', { d: 'M -20 0 L -2 -16 L 14 -16 L 20 0 M -2 -16 L 4 0 L -20 0', fill: 'none', stroke: '#f8fafc', 'stroke-width': 3 }, icon);
      });
      return { node: g, baseOffset: ox };
    });

    // Dynamic ground contact shadow directly under bicycle
    const shadowGroup = el('g', {}, svg);
    const bikeShadow = el(
      'ellipse',
      {
        cx: 594,
        cy: 552,
        rx: 174,
        ry: 14,
        fill: THEMES.day.ambientShadow,
      },
      shadowGroup
    );

    // Dust puff particle layer behind wheels
    const dustLayer = el('g', {}, svg);

    // ---------------------------------------------------------
    // 6. BICYCLE & PELICAN RIG (Unified pivot for hop & wheelie!)
    // ---------------------------------------------------------
    const bikeRig = el('g', { id: 'bike-rig' }, svg);

    // --- 6A. Night/Sunset Headlight Cone (behind front fork / extending right) ---
    const headlightCone = el(
      'polygon',
      {
        points: '704,390 1220,320 1220,565 704,404',
        fill: 'url(#headlightGrad)',
        opacity: 0,
      },
      bikeRig
    );

    // --- 6B. FAR WING (behind neck/torso, gripping far handlebar at 648, 307) ---
    const farWingGroup = el('g', { id: 'pelican-far-wing' }, bikeRig);
    el(
      'path',
      {
        d: 'M 564 252 C 594 252, 628 274, 652 303 C 655 307, 650 315, 643 313 C 620 306, 588 292, 560 282 Z',
        fill: '#cbd5e1',
        stroke: '#64748b',
        'stroke-width': 1.5,
      },
      farWingGroup
    );
    // Dark flight feather tips curling over far handlebar
    el(
      'path',
      {
        d: 'M 636 293 C 646 296, 656 302, 656 309 C 655 315, 646 316, 640 311 Z',
        fill: '#475569',
      },
      farWingGroup
    );

    // --- 6C. FAR LEG, FAR CRANK & FAR PEDAL (behind bike frame) ---
    const farLegGroup = el('g', { id: 'pelican-far-leg' }, bikeRig);
    const farLegPath = el(
      'path',
      {
        d: 'M 526 326 L 580 400 L 562 482',
        fill: 'none',
        stroke: '#c25912',
        'stroke-width': 11,
        'stroke-linecap': 'round',
        'stroke-linejoin': 'round',
      },
      farLegGroup
    );
    const farLegHighlight = el(
      'path',
      {
        d: 'M 526 326 L 580 400 L 562 482',
        fill: 'none',
        stroke: '#d97706',
        'stroke-width': 3,
        'stroke-linecap': 'round',
        'stroke-linejoin': 'round',
        opacity: 0.45,
      },
      farLegGroup
    );
    const farFootGroup = el('g', {}, farLegGroup);
    buildWebbedFoot(farFootGroup, true);

    const farCrankArm = el(
      'line',
      {
        x1: RIG.bottomBracket.x,
        y1: RIG.bottomBracket.y,
        x2: RIG.bottomBracket.x - RIG.crankLength,
        y2: RIG.bottomBracket.y,
        stroke: '#64748b',
        'stroke-width': 7,
        'stroke-linecap': 'round',
      },
      bikeRig
    );
    const farPedalGroup = el('g', {}, bikeRig);
    buildPedal(farPedalGroup, true);

    // --- 6D. REAR & FRONT WHEELS ---
    const rearWheelHolder = el('g', { transform: `translate(${RIG.rearAxle.x}, ${RIG.rearAxle.y})` }, bikeRig);
    const rearWheel = buildWheel(rearWheelHolder, RIG.wheelRadius);

    const frontWheelHolder = el('g', { transform: `translate(${RIG.frontAxle.x}, ${RIG.frontAxle.y})` }, bikeRig);
    const frontWheel = buildWheel(frontWheelHolder, RIG.wheelRadius);

    // --- 6E. DRIVETRAIN CHAIN & REAR COG ---
    const chainGroup = el('g', { id: 'drivetrain-chain' }, bikeRig);
    const tangents = ns.Kinematics.computeBeltTangents(
      RIG.rearAxle,
      RIG.rearCogRadius,
      RIG.bottomBracket,
      RIG.chainringRadius
    );
    const chainTopBase = el(
      'line',
      {
        x1: tangents.top.x1.toFixed(1),
        y1: tangents.top.y1.toFixed(1),
        x2: tangents.top.x2.toFixed(1),
        y2: tangents.top.y2.toFixed(1),
        stroke: '#1e293b',
        'stroke-width': 4.4,
      },
      chainGroup
    );
    const chainTopLinks = el(
      'line',
      {
        x1: tangents.top.x1.toFixed(1),
        y1: tangents.top.y1.toFixed(1),
        x2: tangents.top.x2.toFixed(1),
        y2: tangents.top.y2.toFixed(1),
        stroke: '#cbd5e1',
        'stroke-width': 2.2,
        'stroke-dasharray': '5 5',
      },
      chainGroup
    );
    const chainBotBase = el(
      'line',
      {
        x1: tangents.bottom.x1.toFixed(1),
        y1: tangents.bottom.y1.toFixed(1),
        x2: tangents.bottom.x2.toFixed(1),
        y2: tangents.bottom.y2.toFixed(1),
        stroke: '#1e293b',
        'stroke-width': 4.4,
      },
      chainGroup
    );
    const chainBotLinks = el(
      'line',
      {
        x1: tangents.bottom.x1.toFixed(1),
        y1: tangents.bottom.y1.toFixed(1),
        x2: tangents.bottom.x2.toFixed(1),
        y2: tangents.bottom.y2.toFixed(1),
        stroke: '#cbd5e1',
        'stroke-width': 2.2,
        'stroke-dasharray': '5 5',
      },
      chainGroup
    );
    // Rear cassette cog
    const rearCogGroup = el('g', { transform: `translate(${RIG.rearAxle.x}, ${RIG.rearAxle.y})` }, chainGroup);
    el('circle', { cx: 0, cy: 0, r: RIG.rearCogRadius, fill: '#475569', stroke: '#1e293b', 'stroke-width': 2 }, rearCogGroup);
    el('circle', { cx: 0, cy: 0, r: 5, fill: '#cbd5e1' }, rearCogGroup);

    // --- 6F. VINTAGE TEAL BICYCLE FRAME, FENDERS, RACK, BASKET & HEADLIGHT ---
    const frameGroup = el('g', { id: 'bicycle-frame' }, bikeRig);

    // Rear & Front fenders curving cleanly over the cream tires
    el(
      'path',
      {
        d: 'M 392 466 A 79 79 0 0 1 524 415',
        fill: 'none',
        stroke: '#0f766e',
        'stroke-width': 8,
        'stroke-linecap': 'round',
      },
      frameGroup
    );
    el(
      'path',
      {
        d: 'M 393 464 A 79 79 0 0 1 522 415',
        fill: 'none',
        stroke: '#5eead4',
        'stroke-width': 1.8,
        'stroke-linecap': 'round',
        opacity: 0.7,
      },
      frameGroup
    );
    // Rear fender stays
    el('line', { x1: 470, y1: 473, x2: 400, y2: 444, stroke: '#94a3b8', 'stroke-width': 2 }, frameGroup);
    // Rear luggage rack
    el('path', { d: 'M 412 385 L 516 385 M 422 385 L 470 473 M 456 385 L 470 473', fill: 'none', stroke: '#64748b', 'stroke-width': 3.2, 'stroke-linecap': 'round' }, frameGroup);
    // Little ruby rear tail reflector
    el('rect', { x: 405, y: 381, width: 8, height: 10, rx: 2, fill: '#ef4444', stroke: '#991b1b', 'stroke-width': 1 }, frameGroup);

    // Front fender
    el(
      'path',
      {
        d: 'M 656 426 A 79 79 0 0 1 792 446',
        fill: 'none',
        stroke: '#0f766e',
        'stroke-width': 8,
        'stroke-linecap': 'round',
      },
      frameGroup
    );
    el(
      'path',
      {
        d: 'M 658 426 A 79 79 0 0 1 790 446',
        fill: 'none',
        stroke: '#5eead4',
        'stroke-width': 1.8,
        'stroke-linecap': 'round',
        opacity: 0.7,
      },
      frameGroup
    );
    el('line', { x1: 718, y1: 473, x2: 785, y2: 448, stroke: '#94a3b8', 'stroke-width': 2 }, frameGroup);

    // Main Diamond Frame Tubes (with subtle dark outline + teal fill + top highlight)
    const frameTubes = [
      { d: 'M 470 473 L 562 482', w: 7.5 }, // Chainstay
      { d: 'M 470 473 L 524 368', w: 6.8 }, // Seatstay
      { d: 'M 562 482 L 524 368', w: 10.5 }, // Seat tube
      { d: 'M 562 482 L 680 392', w: 11.5 }, // Down tube
      { d: 'M 524 368 L 671 358', w: 9.5 }, // Top tube
      { d: 'M 668 348 L 682 398', w: 12 }, // Head tube
      { d: 'M 682 398 Q 694 440 718 473', w: 8.5 }, // Curved front fork
    ];
    frameTubes.forEach((t) => {
      el('path', { d: t.d, fill: 'none', stroke: '#115e59', 'stroke-width': t.w + 2.4, 'stroke-linecap': 'round' }, frameGroup);
      el('path', { d: t.d, fill: 'none', stroke: 'url(#frameGrad)', 'stroke-width': t.w, 'stroke-linecap': 'round' }, frameGroup);
      el('path', { d: t.d, fill: 'none', stroke: '#99f6e4', 'stroke-width': 1.8, 'stroke-linecap': 'round', opacity: 0.5 }, frameGroup);
    });

    // Chrome seatpost
    el('line', { x1: 524, y1: 368, x2: 514, y2: 336, stroke: '#e2e8f0', 'stroke-width': 6.5, 'stroke-linecap': 'round' }, frameGroup);
    el('line', { x1: 524, y1: 368, x2: 514, y2: 336, stroke: '#64748b', 'stroke-width': 1.2 }, frameGroup);
    // Seatpost clamp collar
    el('rect', { x: 517, y: 362, width: 14, height: 8, rx: 2, fill: '#cbd5e1', stroke: '#475569', 'stroke-width': 1.2, transform: 'rotate(-18 524 366)' }, frameGroup);

    // Chrome Quill Stem & Swept-Back Cruiser Handlebars
    // Far handlebar curving back to far grip (648, 307)
    el('path', { d: 'M 676 314 Q 664 307 648 307', fill: 'none', stroke: '#94a3b8', 'stroke-width': 6, 'stroke-linecap': 'round' }, frameGroup);
    el('line', { x1: 656, y1: 307, x2: 642, y2: 307, stroke: '#78350f', 'stroke-width': 8.5, 'stroke-linecap': 'round' }, frameGroup);

    // Quill stem rising from head tube top (668, 348)
    el('path', { d: 'M 668 348 L 659 317 Q 658 313 664 313 L 678 314', fill: 'none', stroke: '#cbd5e1', 'stroke-width': 6.5, 'stroke-linecap': 'round', 'stroke-linejoin': 'round' }, frameGroup);
    el('path', { d: 'M 668 348 L 659 317 L 678 314', fill: 'none', stroke: '#f8fafc', 'stroke-width': 1.8, 'stroke-linecap': 'round' }, frameGroup);

    // Near handlebar curving gracefully back to near grip (634, 322)
    el('path', { d: 'M 678 314 Q 658 317 634 322', fill: 'none', stroke: '#cbd5e1', 'stroke-width': 6.5, 'stroke-linecap': 'round' }, frameGroup);
    el('path', { d: 'M 647 319 L 628 323', fill: 'none', stroke: '#92400e', 'stroke-width': 9.5, 'stroke-linecap': 'round' }, frameGroup);
    // Brake lever & looping brake cable
    el('path', { d: 'M 648 323 Q 642 330 634 332', fill: 'none', stroke: '#64748b', 'stroke-width': 2.4, 'stroke-linecap': 'round' }, frameGroup);
    el('path', { d: 'M 652 321 C 668 340, 696 368, 690 404', fill: 'none', stroke: '#334155', 'stroke-width': 1.6, opacity: 0.7 }, frameGroup);

    // Brass Bicycle Bell mounted on handlebar
    const bellGroup = el('g', { transform: 'translate(667, 307)' }, frameGroup);
    el('rect', { x: -3, y: 1, width: 6, height: 5, fill: '#475569' }, bellGroup);
    el('path', { d: 'M -8 2 A 8 7.5 0 0 1 8 2 Z', fill: '#fbbf24', stroke: '#b45309', 'stroke-width': 1.2 }, bellGroup);
    el('path', { d: 'M -5 -1 A 5 4 0 0 1 3 -3', fill: 'none', stroke: '#fef9c3', 'stroke-width': 1.6, 'stroke-linecap': 'round' }, bellGroup);
    const bellStriker = el('line', { x1: -7, y1: 1, x2: -13, y2: -3, stroke: '#92400e', 'stroke-width': 2.2, 'stroke-linecap': 'round' }, bellGroup);

    // Bell visual sound rings (animated when bell rings!)
    const bellWaveGroup = el('g', { transform: 'translate(667, 297)', opacity: 0 }, bikeRig);
    el('path', { d: 'M -12 -6 A 14 14 0 0 1 12 -6', fill: 'none', stroke: '#fbbf24', 'stroke-width': 2.5, 'stroke-linecap': 'round' }, bellWaveGroup);
    el('path', { d: 'M -20 -13 A 23 23 0 0 1 20 -13', fill: 'none', stroke: '#fef08a', 'stroke-width': 2.2, 'stroke-linecap': 'round' }, bellWaveGroup);

    // Front Wicker Basket (mounted ahead of head tube) with peeking fish tail & daisy!
    const basketGroup = el('g', { id: 'front-basket' }, frameGroup);
    // Struts supporting basket
    el('line', { x1: 676, y1: 356, x2: 702, y2: 356, stroke: '#64748b', 'stroke-width': 2.8 }, basketGroup);
    el('line', { x1: 682, y1: 396, x2: 716, y2: 374, stroke: '#64748b', 'stroke-width': 2.5 }, basketGroup);
    // Peeking spare silver fish & daisy inside basket (clearly visible above braided rim!)
    const basketFish = el('g', { transform: 'translate(711, 313) rotate(-36)' }, basketGroup);
    el('path', { d: 'M -15 0 Q 0 -10 18 0 Q 0 10 -15 0 Z', fill: 'url(#fishGrad)', stroke: '#0369a1', 'stroke-width': 1.2 }, basketFish);
    el('polygon', { points: '-13,0 -23,-8 -20,0 -23,8', fill: '#38bdf8', stroke: '#0369a1', 'stroke-width': 0.9 }, basketFish);
    el('circle', { cx: 9, cy: -1.8, r: 1.6, fill: '#0f172a' }, basketFish);
    // Little coastal daisy flower blooming above basket rim
    const daisy = el('g', { transform: 'translate(734, 305)' }, basketGroup);
    el('line', { x1: 0, y1: 3, x2: -4, y2: 20, stroke: '#16a34a', 'stroke-width': 2.2 }, daisy);
    for (let a = 0; a < 360; a += 60) {
      const r = (a * Math.PI) / 180;
      el('circle', { cx: (Math.cos(r) * 5.2).toFixed(1), cy: (Math.sin(r) * 5.2).toFixed(1), r: 3.1, fill: '#ffffff', stroke: '#e2e8f0', 'stroke-width': 0.6 }, daisy);
    }
    el('circle', { cx: 0, cy: 0, r: 3.5, fill: '#facc15' }, daisy);

    // Woven wicker trapezoid body
    el(
      'polygon',
      {
        points: '688,324 748,324 740,374 695,374',
        fill: '#d99b52',
        stroke: '#92400e',
        'stroke-width': 2,
        'stroke-linejoin': 'round',
      },
      basketGroup
    );
    // Weave lines
    [336, 349, 362].forEach((y) => {
      el('line', { x1: 691, y1: y, x2: 745, y2: y, stroke: '#b46920', 'stroke-width': 1.6 }, basketGroup);
    });
    [702, 714, 726, 738].forEach((x) => {
      el('line', { x1: x, y1: 325, x2: x - 2, y2: 373, stroke: '#b46920', 'stroke-width': 1.4, opacity: 0.75 }, basketGroup);
    });
    // Thick braided basket rim
    el('rect', { x: 685, y: 320, width: 66, height: 7, rx: 3.5, fill: '#eab36c', stroke: '#92400e', 'stroke-width': 1.6 }, basketGroup);

    // Vintage Chrome Headlight mounted on fork crown
    const headlightGroup = el('g', { transform: 'translate(696, 396)' }, frameGroup);
    el('path', { d: 'M -12 -6 C -12 -11, 2 -11, 8 -8 L 8 8 C 2 11, -12 11, -12 6 Z', fill: '#e2e8f0', stroke: '#475569', 'stroke-width': 1.6 }, headlightGroup);
    el('ellipse', { cx: 8, cy: 0, rx: 3.5, ry: 8.5, fill: '#fef9c3', stroke: '#64748b', 'stroke-width': 1.4 }, headlightGroup);

    // Vintage Leather Cruiser Saddle with springs
    const saddleGroup = el('g', { id: 'bicycle-saddle' }, frameGroup);
    el('path', { d: 'M 494 345 Q 499 339 504 345 M 506 345 Q 511 339 516 345', fill: 'none', stroke: '#64748b', 'stroke-width': 2.2 }, saddleGroup);
    el(
      'path',
      {
        d: 'M 476 332 C 474 324, 492 325, 514 328 C 534 330, 548 331, 546 337 C 544 341, 526 342, 504 342 C 484 342, 477 338, 476 332 Z',
        fill: 'url(#leatherGrad)',
        stroke: '#451a03',
        'stroke-width': 1.6,
      },
      saddleGroup
    );
    // Brass saddle rivets
    el('circle', { cx: 486, cy: 334, r: 1.6, fill: '#fbbf24' }, saddleGroup);
    el('circle', { cx: 493, cy: 336, r: 1.6, fill: '#fbbf24' }, saddleGroup);

    // --- 6G. PELICAN BODY, TAIL, SCARF, NECK, HEAD, BEAK & EXPANDABLE POUCH ---
    const pelicanGroup = el('g', { id: 'pelican-body-rig' }, bikeRig);

    // Tail feathers fanning behind saddle
    const tailGroup = el('g', { id: 'pelican-tail', transform: 'translate(456, 314)' }, pelicanGroup);
    el(
      'path',
      {
        d: 'M 10 -6 L -40 -14 C -46 -11, -44 -2, -32 2 L -44 8 C -44 15, -34 18, -22 14 L -30 22 C -24 27, -10 24, 8 12 Z',
        fill: '#334155',
        stroke: '#1e293b',
        'stroke-width': 1.4,
      },
      tailGroup
    );
    el(
      'path',
      {
        d: 'M 12 -8 L -26 -10 C -30 -5, -24 2, -16 4 L -26 10 C -22 16, -8 16, 12 10 Z',
        fill: '#f8fafc',
        stroke: '#cbd5e1',
        'stroke-width': 1.2,
      },
      tailGroup
    );

    // Back fluttering scarf tail (behind neck/back)
    const scarfBackTail = el(
      'path',
      {
        d: 'M 558 242 L 480 250 Z',
        fill: '#b91c1c',
        stroke: '#7f1d1d',
        'stroke-width': 1.2,
      },
      pelicanGroup
    );

    // Plump Pelican Torso sitting comfortably on the leather saddle
    el(
      'path',
      {
        d: 'M 454 306 C 464 268, 504 244, 554 244 C 584 244, 598 264, 596 292 C 594 322, 566 340, 526 341 C 492 342, 464 334, 454 316 Z',
        fill: 'url(#featherGrad)',
        stroke: '#94a3b8',
        'stroke-width': 1.7,
      },
      pelicanGroup
    );
    // Soft breast & underbelly feather contour shading
    el(
      'path',
      {
        d: 'M 468 322 C 492 336, 548 338, 578 318 C 562 334, 504 342, 468 322 Z',
        fill: '#cbd5e1',
        opacity: 0.65,
      },
      pelicanGroup
    );
    // Delicate chest feather scallops
    el(
      'path',
      {
        d: 'M 568 278 Q 576 286 567 294 M 577 290 Q 584 298 574 305',
        fill: 'none',
        stroke: '#cbd5e1',
        'stroke-width': 1.6,
        'stroke-linecap': 'round',
      },
      pelicanGroup
    );

    // Neck + Head + Beak/Pouch Assembly (pivots smoothly around neck base 566, 252)
    const headNeckGroup = el('g', { id: 'pelican-head-neck' }, pelicanGroup);

    // Graceful S-Curve Pelican Neck
    el(
      'path',
      {
        d: 'M 544 254 C 538 224, 550 186, 564 166 C 574 152, 596 154, 602 174 C 606 188, 592 216, 590 256 C 580 264, 554 264, 544 254 Z',
        fill: 'url(#featherGrad)',
        stroke: '#94a3b8',
        'stroke-width': 1.6,
      },
      headNeckGroup
    );
    // Soft back-of-neck contour shading
    el(
      'path',
      {
        d: 'M 547 250 C 544 224, 554 192, 566 172',
        fill: 'none',
        stroke: '#e2e8f0',
        'stroke-width': 4,
        'stroke-linecap': 'round',
        opacity: 0.7,
      },
      headNeckGroup
    );

    // Pelican Head Crown & Wind-Swept Crest Feather Tufts
    const crestGroup = el('g', { id: 'pelican-crest' }, headNeckGroup);
    el(
      'path',
      {
        d: 'M 564 158 C 546 146, 534 150, 526 158 C 538 156, 548 160, 558 166 Z',
        fill: '#ffffff',
        stroke: '#94a3b8',
        'stroke-width': 1.4,
      },
      crestGroup
    );
    el(
      'path',
      {
        d: 'M 572 152 C 556 136, 540 138, 532 146 C 546 144, 558 150, 566 158 Z',
        fill: '#ffffff',
        stroke: '#94a3b8',
        'stroke-width': 1.4,
      },
      crestGroup
    );

    // Rounded Pelican Head
    el(
      'ellipse',
      {
        cx: 583,
        cy: 172,
        rx: 27,
        ry: 24,
        fill: '#ffffff',
        stroke: '#94a3b8',
        'stroke-width': 1.6,
      },
      headNeckGroup
    );
    // Blend head seamlessly into neck
    el('ellipse', { cx: 575, cy: 186, rx: 19, ry: 14, fill: '#ffffff' }, headNeckGroup);

    // --- LOWER MANDIBLE & EXPANDABLE GULAR POUCH (pivots at jaw hinge 602, 184) ---
    const lowerJawGroup = el('g', { id: 'pelican-lower-jaw' }, headNeckGroup);
    // Warm mouth interior visible only when beak opens wide
    const mouthInterior = el(
      'path',
      {
        d: 'M 602 180 L 718 182 L 664 198 L 602 190 Z',
        fill: '#f43f5e',
        opacity: 0.85,
      },
      lowerJawGroup
    );
    // Iconic deep expandable golden-amber throat pouch!
    const pouchPath = el(
      'path',
      {
        d: 'M 594 188 C 606 232, 658 242, 694 218 C 712 206, 720 192, 724 183 L 602 181 Z',
        fill: 'url(#pouchGrad)',
        stroke: '#c2410c',
        'stroke-width': 1.8,
        'stroke-linejoin': 'round',
      },
      lowerJawGroup
    );
    // Soft translucent pouch rib creases & warm highlight
    const pouchHighlight = el(
      'path',
      {
        d: 'M 616 196 C 632 222, 668 226, 696 206',
        fill: 'none',
        stroke: '#fed7aa',
        'stroke-width': 2.6,
        'stroke-linecap': 'round',
        opacity: 0.72,
      },
      lowerJawGroup
    );
    el(
      'path',
      {
        d: 'M 632 192 Q 642 214 662 224 M 662 189 Q 672 208 688 214',
        fill: 'none',
        stroke: '#ea580c',
        'stroke-width': 1.2,
        opacity: 0.45,
      },
      lowerJawGroup
    );
    // Lower mandible rim bar
    el(
      'path',
      {
        d: 'M 602 181 Q 668 184 725 182',
        fill: 'none',
        stroke: '#c2410c',
        'stroke-width': 2.4,
        'stroke-linecap': 'round',
      },
      lowerJawGroup
    );

    // --- UPPER MANDIBLE WITH CLASSIC HOOKED PELICAN NAIL (pivots gently at 602, 168) ---
    const upperBeakGroup = el('g', { id: 'pelican-upper-beak' }, headNeckGroup);
    el(
      'path',
      {
        d: 'M 601 161 C 638 160, 686 164, 722 174 C 731 177, 732 185, 724 189 C 721 185, 718 183, 712 182 C 674 181, 634 182, 601 181 Z',
        fill: 'url(#upperBeakGrad)',
        stroke: '#c2410c',
        'stroke-width': 1.7,
        'stroke-linejoin': 'round',
      },
      upperBeakGroup
    );
    // Glossy culmen ridge highlight along upper beak
    el(
      'path',
      {
        d: 'M 608 165 C 646 164, 688 168, 717 176',
        fill: 'none',
        stroke: '#fef3c7',
        'stroke-width': 2.4,
        'stroke-linecap': 'round',
        opacity: 0.85,
      },
      upperBeakGroup
    );
    // Subtle nostril & crimson-orange hooked tip accent
    el('ellipse', { cx: 616, cy: 171, rx: 3.5, ry: 1.3, fill: '#b45309', opacity: 0.65 }, upperBeakGroup);
    el('path', { d: 'M 718 175 C 728 178, 731 185, 724 189 C 722 184, 719 182, 716 181 Z', fill: '#ea580c' }, upperBeakGroup);

    // Warm golden orbital eye patch (authentic pelican facial skin!)
    el('ellipse', { cx: 593, cy: 170, rx: 11, ry: 8.5, fill: '#fde68a', opacity: 0.9 }, headNeckGroup);

    // Expressive Eye (normal open eye + blinking lid + joyful happy squint)
    const eyeOpenGroup = el('g', { transform: 'translate(593, 169)' }, headNeckGroup);
    el('circle', { cx: 0, cy: 0, r: 6.4, fill: '#ffffff', stroke: '#475569', 'stroke-width': 1.2 }, eyeOpenGroup);
    el('circle', { cx: 1.2, cy: 0, r: 4.3, fill: '#1e293b' }, eyeOpenGroup);
    el('circle', { cx: 2.6, cy: -1.8, r: 1.7, fill: '#ffffff' }, eyeOpenGroup);
    el('circle', { cx: -0.6, cy: 2.0, r: 0.8, fill: '#ffffff', opacity: 0.7 }, eyeOpenGroup);

    // Blinking closed eyelid (hidden unless blinking)
    const eyeBlinkLine = el(
      'path',
      {
        d: 'M 586 169 Q 593 173 600 169',
        fill: 'none',
        stroke: '#334155',
        'stroke-width': 2.2,
        'stroke-linecap': 'round',
        opacity: 0,
      },
      headNeckGroup
    );

    // Happy joyful squinting eye ("^", shown on fish catch / bell / wheelie!)
    const eyeHappyLine = el(
      'path',
      {
        d: 'M 586 171 Q 593 162 600 171',
        fill: 'none',
        stroke: '#1e293b',
        'stroke-width': 2.6,
        'stroke-linecap': 'round',
        opacity: 0,
      },
      headNeckGroup
    );

    // Soft rosy cheek blush
    el('ellipse', { cx: 584, cy: 181, rx: 6, ry: 3.4, fill: '#fda4af', opacity: 0.45 }, headNeckGroup);

    // Front Scarf Collar & Fluttering Red-White Striped Tail
    const scarfGroup = el('g', { id: 'pelican-scarf' }, pelicanGroup);
    const scarfFrontTail = el(
      'path',
      {
        d: 'M 556 248 L 460 264 Z',
        fill: '#ef4444',
        stroke: '#991b1b',
        'stroke-width': 1.3,
      },
      scarfGroup
    );
    const scarfStripe = el(
      'path',
      {
        d: 'M 556 248 L 460 264',
        fill: 'none',
        stroke: '#fef2f2',
        'stroke-width': 3.5,
        'stroke-dasharray': '8 12',
        'stroke-linecap': 'round',
        opacity: 0.85,
      },
      scarfGroup
    );
    // Cozy wrap around neck base
    el(
      'path',
      {
        d: 'M 541 244 C 554 256, 578 256, 594 246 C 597 254, 592 263, 580 265 C 562 267, 545 262, 539 253 Z',
        fill: '#ef4444',
        stroke: '#991b1b',
        'stroke-width': 1.4,
      },
      scarfGroup
    );
    el(
      'path',
      {
        d: 'M 546 252 C 559 260, 576 260, 589 253',
        fill: 'none',
        stroke: '#fef2f2',
        'stroke-width': 2.6,
        'stroke-dasharray': '7 8',
        'stroke-linecap': 'round',
      },
      scarfGroup
    );

    // --- 6H. FRONT CHAINRING, NEAR CRANK & NEAR PEDAL ---
    const chainringGroup = el('g', { transform: `translate(${RIG.bottomBracket.x}, ${RIG.bottomBracket.y})` }, bikeRig);
    const chainringSpin = el('g', {}, chainringGroup);
    // Outer sprocket teeth ring
    el('circle', { cx: 0, cy: 0, r: RIG.chainringRadius, fill: 'none', stroke: '#334155', 'stroke-width': 4.5, 'stroke-dasharray': '3 3.2' }, chainringSpin);
    el('circle', { cx: 0, cy: 0, r: RIG.chainringRadius - 2.5, fill: 'none', stroke: '#cbd5e1', 'stroke-width': 4 }, chainringSpin);
    // 5-arm classic star spider
    for (let i = 0; i < 5; i++) {
      const a = (i / 5) * Math.PI * 2;
      el(
        'line',
        {
          x1: 0,
          y1: 0,
          x2: (Math.cos(a) * (RIG.chainringRadius - 3)).toFixed(1),
          y2: (Math.sin(a) * (RIG.chainringRadius - 3)).toFixed(1),
          stroke: '#94a3b8',
          'stroke-width': 3.8,
          'stroke-linecap': 'round',
        },
        chainringSpin
      );
    }
    el('circle', { cx: 0, cy: 0, r: 7.5, fill: '#e2e8f0', stroke: '#475569', 'stroke-width': 1.5 }, chainringSpin);

    // Near crank arm
    const nearCrankArm = el(
      'line',
      {
        x1: RIG.bottomBracket.x,
        y1: RIG.bottomBracket.y,
        x2: RIG.bottomBracket.x + RIG.crankLength,
        y2: RIG.bottomBracket.y,
        stroke: '#e2e8f0',
        'stroke-width': 8,
        'stroke-linecap': 'round',
      },
      bikeRig
    );
    const nearCrankBorder = el(
      'line',
      {
        x1: RIG.bottomBracket.x,
        y1: RIG.bottomBracket.y,
        x2: RIG.bottomBracket.x + RIG.crankLength,
        y2: RIG.bottomBracket.y,
        stroke: '#64748b',
        'stroke-width': 2.2,
        'stroke-linecap': 'round',
      },
      bikeRig
    );
    // Center crank bolt cap
    el('circle', { cx: RIG.bottomBracket.x, cy: RIG.bottomBracket.y, r: 4.5, fill: '#475569' }, bikeRig);

    const nearPedalGroup = el('g', {}, bikeRig);
    buildPedal(nearPedalGroup, false);

    // --- 6I. NEAR PELICAN LEG & WEBBED FOOT (in front of chainring & on top of near pedal) ---
    const nearLegGroup = el('g', { id: 'pelican-near-leg' }, bikeRig);
    const nearLegOutline = el(
      'path',
      {
        d: 'M 516 331 L 570 405 L 562 482',
        fill: 'none',
        stroke: '#9a3412',
        'stroke-width': 14,
        'stroke-linecap': 'round',
        'stroke-linejoin': 'round',
      },
      nearLegGroup
    );
    const nearLegPath = el(
      'path',
      {
        d: 'M 516 331 L 570 405 L 562 482',
        fill: 'none',
        stroke: '#f97316',
        'stroke-width': 11,
        'stroke-linecap': 'round',
        'stroke-linejoin': 'round',
      },
      nearLegGroup
    );
    const nearLegHighlight = el(
      'path',
      {
        d: 'M 516 331 L 570 405 L 562 482',
        fill: 'none',
        stroke: '#fdba74',
        'stroke-width': 3,
        'stroke-linecap': 'round',
        'stroke-linejoin': 'round',
        opacity: 0.7,
      },
      nearLegGroup
    );
    // Seamless feathered drumstick trouser flare blending organically from belly onto upper thigh
    const nearThighCuff = el('g', { transform: `translate(${RIG.nearHip.x}, ${RIG.nearHip.y})` }, nearLegGroup);
    el(
      'path',
      {
        d: 'M -4 -11 C 8 -12, 22 -9, 30 -4 C 28 0, 31 6, 25 9 C 14 12, 0 11, -6 6 Z',
        fill: '#f4f2ec',
      },
      nearThighCuff
    );
    el(
      'path',
      {
        d: 'M 4 -11 C 14 -10, 24 -7, 30 -4 C 28 0, 31 6, 25 9 C 15 11, 5 11, -1 8',
        fill: 'none',
        stroke: '#94a3b8',
        'stroke-width': 1.35,
        'stroke-linecap': 'round',
        'stroke-linejoin': 'round',
      },
      nearThighCuff
    );

    const nearFootGroup = el('g', {}, nearLegGroup);
    buildWebbedFoot(nearFootGroup, false);

    // --- 6J. NEAR PELICAN WING (gracefully reaching from shoulder to near handlebar grip 634, 322) ---
    const nearWingGroup = el('g', { id: 'pelican-near-wing' }, bikeRig);
    // Dark charcoal-slate flight feathers fanning subtly below & forward onto handlebar grip
    el(
      'path',
      {
        d: 'M 522 284 C 546 306, 588 320, 637 328 C 646 329, 646 318, 636 314 C 606 304, 570 288, 536 270 Z',
        fill: '#334155',
        stroke: '#1e293b',
        'stroke-width': 1.5,
      },
      nearWingGroup
    );
    // Layered white/cream main wing coverts with scalloped trailing feathers
    el(
      'path',
      {
        d: 'M 508 263 C 538 247, 580 260, 623 301 C 633 309, 642 316, 638 322 C 632 326, 616 321, 598 313 C 584 314, 576 307, 566 304 C 553 305, 543 298, 533 295 C 519 294, 506 289, 501 280 C 497 273, 501 267, 508 263 Z',
        fill: 'url(#wingGrad)',
        stroke: '#94a3b8',
        'stroke-width': 1.6,
      },
      nearWingGroup
    );
    // Inner scalloped covert feather lines
    el(
      'path',
      {
        d: 'M 526 275 C 548 272, 576 282, 602 301 M 518 284 C 542 286, 568 294, 592 307',
        fill: 'none',
        stroke: '#cbd5e1',
        'stroke-width': 1.8,
        'stroke-linecap': 'round',
      },
      nearWingGroup
    );
    // Wingtip feathers gripping neatly around near handlebar grip
    el(
      'path',
      {
        d: 'M 624 313 C 632 312, 642 315, 642 323 C 641 329, 631 329, 625 324 Z',
        fill: '#334155',
        stroke: '#1e293b',
        'stroke-width': 1.3,
      },
      nearWingGroup
    );

    // ---------------------------------------------------------
    // 7. INTERACTIVE FX LAYER (Tossed fish, catch sparkles, +1 popups)
    // ---------------------------------------------------------
    const fxLayer = el('g', { id: 'interactive-fx' }, svg);

    // ---------------------------------------------------------
    // THEME APPLIER
    // ---------------------------------------------------------
    function applyTheme(themeKey) {
      const t = THEMES[themeKey] || THEMES.day;

      skyStopTop.setAttribute('stop-color', t.skyTop);
      skyStopMid.setAttribute('stop-color', t.skyMid);
      skyStopBot.setAttribute('stop-color', t.skyBot);

      seaStopFar.setAttribute('stop-color', t.seaFar);
      seaStopNear.setAttribute('stop-color', t.seaNear);

      roadStopTop.setAttribute('stop-color', t.roadTop);
      roadStopBot.setAttribute('stop-color', t.roadBot);

      sunGroup.setAttribute('transform', `translate(${t.sunX}, ${t.sunY})`);
      sunDisc.setAttribute('fill', t.sunColor);
      sunHaloInner.setAttribute('stop-color', t.sunColor);
      sunHaloMid.setAttribute('stop-color', t.sunColor);
      sunGroup.setAttribute('opacity', themeKey === 'night' ? '0' : '1');

      moonGroup.setAttribute('opacity', String(t.moonOpacity));
      starsGroup.setAttribute('opacity', String(t.starsOpacity));

      headlightCone.setAttribute('opacity', String(t.headlightOpacity));
      bikeShadow.setAttribute('fill', t.ambientShadow);

      svg.querySelectorAll('.cloud-fill').forEach((n) => n.setAttribute('fill', t.cloudFill));
      svg.querySelectorAll('.cloud-shadow').forEach((n) => n.setAttribute('fill', t.cloudShadow));
      svg.querySelectorAll('.hill-far').forEach((n) => n.setAttribute('fill', t.hillFar));
      svg.querySelectorAll('.hill-mid').forEach((n) => n.setAttribute('fill', t.hillMid));
      svg.querySelectorAll('.sea-glint').forEach((n) => n.setAttribute('fill', t.seaGlint));
      svg.querySelectorAll('.lh-beam').forEach((n) => n.setAttribute('opacity', String(t.lighthouseBeamOpacity)));
      svg.querySelectorAll('.lamp-glow').forEach((n) => n.setAttribute('opacity', String(t.lampGlowOpacity)));
      svg.querySelectorAll('.curb-fill').forEach((n) => n.setAttribute('fill', t.curbFill));
      svg.querySelectorAll('.lane-dash').forEach((n) => n.setAttribute('fill', t.laneDash));
      svg.querySelectorAll('.boardwalk-rail').forEach((n) => n.setAttribute('fill', t.boardwalkRail));
      beachSand.setAttribute('fill', t.sandFill);
      beachFoam.setAttribute('fill', t.foamFill);
      svg.querySelectorAll('.palm-trunk').forEach((n) => n.setAttribute('fill', t.palmTrunk));
      svg.querySelectorAll('.palm-leaf').forEach((n) => n.setAttribute('fill', t.palmLeaf));
      svg.querySelectorAll('.palm-leaf-light').forEach((n) => n.setAttribute('fill', t.palmLeafLight));
      svg.querySelectorAll('.cottage-win').forEach((n) => n.setAttribute('fill', t.cottageWindow));

      // Adjust seagull visibility softly at night
      gullsLayer.setAttribute('opacity', themeKey === 'night' ? '0.28' : '0.88');
    }

    // Initialize default day theme
    applyTheme('day');

    return {
      svg,
      el,
      THEMES,
      applyTheme,
      stars,
      clouds,
      gulls,
      headlandItems,
      glints,
      boats,
      waveStrips,
      promenadeTiles,
      roadTiles,
      bikeShadow,
      dustLayer,
      fxLayer,
      bikeRig,
      headlightCone,
      rearWheel,
      frontWheel,
      rearCogGroup,
      chainringSpin,
      chainTopLinks,
      chainBotLinks,
      farCrankArm,
      farPedalGroup,
      nearCrankArm,
      nearCrankBorder,
      nearPedalGroup,
      farLegPath,
      farLegHighlight,
      farFootGroup,
      nearLegOutline,
      nearLegPath,
      nearLegHighlight,
      nearThighCuff,
      nearFootGroup,
      farWingGroup,
      nearWingGroup,
      tailGroup,
      headNeckGroup,
      crestGroup,
      upperBeakGroup,
      lowerJawGroup,
      mouthInterior,
      pouchPath,
      pouchHighlight,
      eyeOpenGroup,
      eyeBlinkLine,
      eyeHappyLine,
      scarfBackTail,
      scarfFrontTail,
      scarfStripe,
      bellStriker,
      bellWaveGroup,
      basketFish,
    };
  }

  ns.THEMES = THEMES;
  ns.createScene = createScene;
})(window);
