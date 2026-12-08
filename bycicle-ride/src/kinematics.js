(function (global) {
  'use strict';

  const ns = (global.PelicanRide = global.PelicanRide || {});

  /**
   * Mechanical geometry constants for the vintage coastal bicycle & pelican rig
   * in SVG viewBox coordinates (1200 x 680, ground at y = 545).
   */
  const RIG = {
    groundY: 545,
    wheelRadius: 72,
    rearAxle: { x: 470, y: 473 },
    frontAxle: { x: 718, y: 473 },
    bottomBracket: { x: 562, y: 482 },
    crankLength: 36,
    chainringRadius: 24,
    rearCogRadius: 11,
    gearRatio: 1.15, // wheel radians per crank radian when pedaling (lively visual cadence)
    saddleTop: { x: 510, y: 332 },
    // Pelican hip joints (slightly offset for 3/4 depth)
    farHip: { x: 526, y: 326 },
    nearHip: { x: 516, y: 331 },
    // 2-bone leg lengths (thigh + shin)
    thighLength: 96,
    shinLength: 104,
    // Handlebar grips (far & near)
    farGrip: { x: 648, y: 307 },
    nearGrip: { x: 634, y: 322 },
    // Neck pivot & beak catch zone (in rig-local coordinates)
    neckPivot: { x: 566, y: 252 },
    beakMouthLocal: { x: 668, y: 186 },
  };

  /**
   * Solves 2-bone Inverse Kinematics (hip -> knee -> ankle).
   * bendSign = +1 bends the knee forward (+x direction for a rightward-facing cyclist).
   */
  function solveTwoBoneIK(hip, target, l1, l2, bendSign) {
    const dx = target.x - hip.x;
    const dy = target.y - hip.y;
    const rawDist = Math.hypot(dx, dy);
    const minDist = Math.abs(l1 - l2) + 4;
    const maxDist = l1 + l2 - 1;
    const dist = Math.max(minDist, Math.min(maxDist, rawDist));

    const baseAngle = Math.atan2(dy, dx);
    // Law of cosines for angle between hip->target and hip->knee
    const cosAlpha = (l1 * l1 + dist * dist - l2 * l2) / (2 * l1 * dist);
    const clampedCos = Math.max(-1, Math.min(1, cosAlpha));
    const alpha = Math.acos(clampedCos);

    // Since +y is downward in SVG, subtracting alpha swings the knee toward +x (forward)
    const kneeAngle = baseAngle - bendSign * alpha;
    const knee = {
      x: hip.x + Math.cos(kneeAngle) * l1,
      y: hip.y + Math.sin(kneeAngle) * l1,
    };

    const ankle =
      rawDist > maxDist
        ? {
            x: hip.x + (dx / rawDist) * maxDist,
            y: hip.y + (dy / rawDist) * maxDist,
          }
        : { x: target.x, y: target.y };

    return { hip, knee, ankle };
  }

  /**
   * Computes exact tangent lines between two circles (rear cog & front chainring)
   * so the bicycle chain always wraps cleanly around both sprockets.
   */
  function computeBeltTangents(c1, r1, c2, r2) {
    const dx = c2.x - c1.x;
    const dy = c2.y - c1.y;
    const dist = Math.hypot(dx, dy);
    const baseAngle = Math.atan2(dy, dx);
    const cosOffset = Math.max(-1, Math.min(1, (r1 - r2) / dist));
    const offset = Math.acos(cosOffset);

    const aTop = baseAngle - offset;
    const aBot = baseAngle + offset;

    return {
      top: {
        x1: c1.x + Math.cos(aTop) * r1,
        y1: c1.y + Math.sin(aTop) * r1,
        x2: c2.x + Math.cos(aTop) * r2,
        y2: c2.y + Math.sin(aTop) * r2,
      },
      bottom: {
        x1: c1.x + Math.cos(aBot) * r1,
        y1: c1.y + Math.sin(aBot) * r1,
        x2: c2.x + Math.cos(aBot) * r2,
        y2: c2.y + Math.sin(aBot) * r2,
      },
    };
  }

  /**
   * Computes pedal position and natural cyclist foot tilt angle for a given crank angle.
   */
  function getPedalState(crankAngle) {
    const px = RIG.bottomBracket.x + Math.cos(crankAngle) * RIG.crankLength;
    const py = RIG.bottomBracket.y + Math.sin(crankAngle) * RIG.crankLength;
    // Slight realistic ankling: heel drops slightly near bottom, toes dip slightly near top
    const footTiltDeg = Math.sin(crankAngle + 0.55) * 11 - 3;
    return {
      pedalX: px,
      pedalY: py,
      ankle: { x: px - 2, y: py - 7 },
      footTiltDeg,
    };
  }

  /**
   * Builds a smooth billowing scarf SVG path flowing behind the pelican's neck
   * based on current wind speed and animation phase.
   */
  function buildScarfPath(originX, originY, speedRatio, phase, length, widthStart, widthEnd, phaseShift) {
    const flutterAmp = 4 + speedRatio * 13;
    const lift = 6 + speedRatio * 14;
    const stretch = 0.65 + speedRatio * 0.45;
    const segLen = (length * stretch) / 3;

    const p0 = { x: originX, y: originY };
    const p1 = {
      x: originX - segLen,
      y: originY + 8 - lift * 0.35 + Math.sin(phase * 1.3 + phaseShift) * flutterAmp * 0.45,
    };
    const p2 = {
      x: originX - segLen * 2.05,
      y: originY + 12 - lift * 0.72 + Math.sin(phase * 1.3 - 1.2 + phaseShift) * flutterAmp * 0.8,
    };
    const p3 = {
      x: originX - segLen * 3.1,
      y: originY + 10 - lift * 0.85 + Math.sin(phase * 1.3 - 2.4 + phaseShift) * flutterAmp * 1.15,
    };

    const w0 = widthStart * 0.5;
    const w1 = (widthStart * 0.65 + widthEnd * 0.35) * 0.5;
    const w2 = (widthStart * 0.3 + widthEnd * 0.7) * 0.5;
    const w3 = widthEnd * 0.5;

    return [
      `M ${p0.x.toFixed(1)} ${(p0.y - w0).toFixed(1)}`,
      `C ${(p0.x - segLen * 0.45).toFixed(1)} ${(p0.y - w0 - 2).toFixed(1)}, ${(p1.x + segLen * 0.35).toFixed(1)} ${(p1.y - w1).toFixed(1)}, ${p1.x.toFixed(1)} ${(p1.y - w1).toFixed(1)}`,
      `S ${(p2.x + segLen * 0.35).toFixed(1)} ${(p2.y - w2).toFixed(1)}, ${p2.x.toFixed(1)} ${(p2.y - w2).toFixed(1)}`,
      `S ${(p3.x + segLen * 0.35).toFixed(1)} ${(p3.y - w3).toFixed(1)}, ${p3.x.toFixed(1)} ${(p3.y - w3).toFixed(1)}`,
      `L ${(p3.x - 4).toFixed(1)} ${(p3.y + w3).toFixed(1)}`,
      `C ${(p3.x + segLen * 0.35).toFixed(1)} ${(p3.y + w3).toFixed(1)}, ${(p2.x - segLen * 0.35).toFixed(1)} ${(p2.y + w2).toFixed(1)}, ${p2.x.toFixed(1)} ${(p2.y + w2).toFixed(1)}`,
      `S ${(p1.x - segLen * 0.35).toFixed(1)} ${(p1.y + w1).toFixed(1)}, ${p1.x.toFixed(1)} ${(p1.y + w1).toFixed(1)}`,
      `S ${(p0.x - segLen * 0.35).toFixed(1)} ${(p0.y + w0).toFixed(1)}, ${p0.x.toFixed(1)} ${(p0.y + w0).toFixed(1)}`,
      'Z',
    ].join(' ');
  }

  /**
   * Builds a tapered curved limb path from hip -> knee -> ankle so the orange
   * pelican leg looks smooth and organic instead of harsh sticks.
   */
  function buildLegPath(ik) {
    return `M ${ik.hip.x.toFixed(1)} ${ik.hip.y.toFixed(1)} L ${ik.knee.x.toFixed(1)} ${ik.knee.y.toFixed(1)} L ${ik.ankle.x.toFixed(1)} ${ik.ankle.y.toFixed(1)}`;
  }

  /**
   * Computes the feathered drumstick cuff transform attached near the hip along the thigh.
   */
  function getThighAngleDeg(ik) {
    return (Math.atan2(ik.knee.y - ik.hip.y, ik.knee.x - ik.hip.x) * 180) / Math.PI;
  }

  ns.RIG = RIG;
  ns.Kinematics = {
    solveTwoBoneIK,
    computeBeltTangents,
    getPedalState,
    buildScarfPath,
    buildLegPath,
    getThighAngleDeg,
  };
})(window);
