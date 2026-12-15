import { expect, test } from 'bun:test';
import { advance, createSnake, inside } from '../src/motion';
import { colors } from '../src/draw';

test('compact pose keeps the slim head, original taper and fill', () => {
  const { joints, gap } = createSnake(1060, 530);
  const unit = joints[0].radius / 30;
  expect(joints.length - 1).toBe(200);
  expect(joints[0].radius).toBeLessThan(35);
  const length = gap * (joints.length - 1);
  expect(length).toBeGreaterThan(710);
  expect(length).toBeLessThan(800);
  expect(joints[100].radius / unit).toBeCloseTo(15);
  expect(joints[200].radius / unit).toBeCloseTo(5);
  expect(colors[0].skin).toBe('#67d4db');
});

for (const [width, height] of [[390, 590], [1440, 690], [690, 240], [320, 320]]) {
  test('rest pose stays in view ' + width + 'x' + height, () => {
    const s = createSnake(width, height);
    for (const { x, y, radius } of s.joints) {
      expect(x - radius >= 0 && x + radius <= width && y - radius >= 0 && y + radius <= height).toBe(true);
    }
  });
}

test('fast reversals respect distance and turn limits', () => {
  const s = createSnake(1060, 530);
  let maxStretch = 0, maxTurn = 0;
  for (let tick = 0; tick < 600; tick++) {
    advance(s, { x: tick % 100 < 50 ? 120 : 940, y: 265 + Math.sin(tick / 40) * 145 }, 1 / 120);
    let direction = s.direction;
    for (let i = 1; i < s.joints.length; i++) {
      const a = s.joints[i - 1], b = s.joints[i];
      const angle = Math.atan2(a.y - b.y, a.x - b.x);
      maxStretch = Math.max(maxStretch, Math.hypot(a.x - b.x, a.y - b.y) - s.gap);
      maxTurn = Math.max(maxTurn, Math.acos(Math.min(1, Math.cos(angle - direction))));
      direction = angle;
    }
  }
  expect(maxStretch).toBeLessThan(1e-8);
  expect(maxTurn).toBeLessThanOrEqual(Math.PI / 6 + 1e-8);
});

test('stops when the head arrives, even with the target behind it', () => {
  const s = createSnake(1060, 530);
  const target = { x: 130, y: 290 };
  for (let i = 0; i < 400; i++) advance(s, target, 1 / 120);
  expect(advance(s, target, 1 / 120)).toBe(false);
  expect(Math.hypot(s.joints[0].x - target.x, s.joints[0].y - target.y)).toBeLessThan(s.joints[0].radius);
});

for (const [w, h] of [[390, 844], [1440, 900]]) {
  test('follows edges and close targets without clipping or whipping at ' + w, () => {
    const s = createSnake(w, h);
    let fastest = 0, clearance = Infinity;
    for (const [x, y] of [[0, 0], [w, 0], [0, h], [w, h], [0, 0], [w / 2, h / 2], [w / 2, h / 2 - 20]]) {
      const target = inside(s, x, y);
      for (let tick = 0; tick < 900; tick++) {
        const prev = s.joints.map(p => ({ x: p.x, y: p.y }));
        if (!advance(s, target, 1 / 120)) break;
        s.joints.forEach(({x, y, radius}, i) => {
          fastest = Math.max(fastest, Math.hypot(x - prev[i].x, y - prev[i].y) / s.scale);
          clearance = Math.min(clearance, Math.min(x, y, w - x, h - y) - radius);
        });
      }
      expect(Math.hypot(s.joints[0].x - target.x, s.joints[0].y - target.y)).toBeLessThan(s.joints[0].radius);
    }
    expect(fastest).toBeLessThan(6);
    expect(clearance).toBeGreaterThan(s.joints[0].radius / 20);
  });
}

for (const [width, height] of [[390, 844], [1440, 900]]) {
  test('small circles over the face leave the entire pose still at ' + width, () => {
    const s = createSnake(width, height);
    const before = structuredClone(s.joints);
    const {x, y, radius} = before[0];
    for (let tick = 0; tick < 360; tick++) {
      const angle = tick * Math.PI / 60;
      const target = { x: x + radius * Math.cos(angle), y: y + radius * Math.sin(angle) };
      expect(advance(s, target, 1 / 120)).toBe(false);
    }
    expect(s.joints).toEqual(before);
    expect(advance(s, {x: width / 2, y: height / 2}, 1 / 120)).toBe(true);
  });

  test('passing back across the neck settles without reversing or twitching at ' + width, () => {
    const s = createSnake(width, height);
    const head = s.joints[0];
    const angle = s.direction;
    const point = (r: number) => inside(s, head.x + r * head.radius * Math.cos(angle), head.y + r * head.radius * Math.sin(angle));
    for (let i = 0; i < 10; i++) advance(s, point(3), 1 / 120);
    expect(s.speed).toBeGreaterThan(0);
    const before = structuredClone(s.joints);
    for (const r of [.2, -.3, -.8, -1.25, -2, -.5, .25, 1.1]) {
      expect(advance(s, point(r), 1 / 120)).toBe(false);
    }
    expect(s.joints).toEqual(before);
    expect(advance(s, point(-4), 1 / 120)).toBe(true);
  });
}

// Start at one point of a circle rather than at its center. This distinguishes
// a deliberate loop from small movements inside an already stationary head.
for (const [width, height] of [[390, 844], [1060, 640]]) {
  for (const hz of [-1.25, -0.25, 0.25, 1.25]) {
    test('follows two head-sized loops at ' + hz + ' Hz on ' + width, () => {
      const s = createSnake(width, height);
      const head = s.joints[0], cx = width / 2, cy = height / 2;
      const target = (a: number) => ({
        x: cx + head.radius * Math.cos(a),
        y: cy + head.radius * Math.sin(a),
      });
      for (let i = 0; i < 300; i++) advance(s, target(0), 1 / 120);

      let previous = Math.atan2(head.y - cy, head.x - cx);
      let rotation = 0, extent = 0;
      for (let i = 1; i <= 120 / Math.abs(hz); i++) {
        const pointer = target(i * hz * Math.PI / 30);
        advance(s, pointer, 1 / 120);
        advance(s, pointer, 1 / 120);
        const angle = Math.atan2(head.y - cy, head.x - cx);
        rotation += Math.atan2(Math.sin(angle - previous), Math.cos(angle - previous));
        previous = angle;
        extent = Math.max(extent, Math.hypot(head.x - cx, head.y - cy));
      }
      expect(rotation * Math.sign(hz) / (2 * Math.PI)).toBeGreaterThan(1.85);
      expect(extent).toBeLessThan(head.radius * 1.3);
    });
  }
}
