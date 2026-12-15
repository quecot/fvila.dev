export type Point = { x: number; y: number };
export type Joint = Point & { angle: number; radius: number };
export type Snake = {
  joints: Joint[]; gap: number; scale: number; direction: number; speed: number;
  width: number; height: number;
};

export const clamp = (n: number, low: number, high: number) => Math.min(high, Math.max(low, n));
const diff = (a: number, b: number) => Math.atan2(Math.sin(a - b), Math.cos(a - b));
// Keep the 200 links independent of the thickness of the head.
const count = 200;

function restCurve() {
  // Control points run from the head to the tip of the tail.
  let x = 812, y = 177;
  let length = 0;
  const path = [{ x, y, length }];
  for (const [ax, ay, bx, by, cx, cy] of [
    [730, 212, 785, 374, 655, 374],
    [517, 374, 547, 154, 418, 154],
    [289, 154, 347, 364, 212, 333],
  ]) {
    const start = path.at(-1)!;
    for (let i = 1; i <= 100; i++) {
      const t = i / 100, u = 1 - t;
      const nx = u ** 3 * start.x + 3 * t * u * (u * ax + t * bx) + t ** 3 * cx;
      const ny = u ** 3 * start.y + 3 * t * u * (u * ay + t * by) + t ** 3 * cy;
      length += Math.hypot(nx - x, ny - y);
      x = nx;
      y = ny;
      path.push({ x, y, length });
    }
  }
  const gap = length / count;
  let cursor = 1;
  const points = Array.from({ length: count + 1 }, (_, i) => {
    const distance = i * gap;
    while (cursor < path.length - 1 && path[cursor].length < distance) cursor++;
    const a = path[cursor - 1], b = path[cursor];
    const ratio = (distance - a.length) / (b.length - a.length);
    return { x: a.x + (b.x - a.x) * ratio, y: a.y + (b.y - a.y) * ratio };
  });
  return { gap, points };
}

const pose = restCurve();

export function createSnake(width: number, height: number): Snake {
  const vertical = height > width;
  const scale = vertical ? Math.min(width / 530, height / 1280) : Math.min(width / 1060, height / 640);
  const radius = Math.min(42, scale * 32);
  const joints = pose.points.map(({ x, y }, i) => {
    const t = i / count;
    const dx = x - 530, dy = y - 265;
    return {
      x: width / 2 + (vertical ? -dy : dx) * scale,
      y: height / 2 + (vertical ? -dx - 55 : dy - 16) * scale,
      angle: 0,
      radius: radius * Math.max(1 / 6, 1 - t),
    };
  });
  angles(joints);
  const snake = { joints, direction: joints[0].angle, gap: pose.gap * scale, scale, speed: 0, width, height };
  constrain(snake);
  return snake;
}

function angles(joints: Joint[]) {
  joints.forEach((p, i) => {
    const a = joints[i - 1] ?? p, b = joints[i + 1] ?? p;
    p.angle = Math.atan2(a.y - b.y, a.x - b.x);
  });
}

export function constrain(snake: Snake) {
  const { joints, gap } = snake;
  // Same limits as procedural_snake.c. Each link can compress in a fold,
  // but can't stretch past its rest length or bend more than 30 degrees.
  const limit = Math.PI / 6;
  let parent = snake.direction;
  for (let i = 1; i < joints.length; i++) {
    const a = joints[i - 1], b = joints[i];
    const angle = Math.atan2(a.y - b.y, a.x - b.x);
    const length = Math.min(gap, Math.hypot(a.x - b.x, a.y - b.y));
    parent += clamp(diff(angle, parent), -limit, limit);
    b.x = a.x - length * Math.cos(parent);
    b.y = a.y - length * Math.sin(parent);
  }
  angles(joints);
  joints[0].angle = snake.direction;
}

export function inside(snake: Snake, x: number, y: number): Point {
  // Allow the neck to swing past the head during a U-turn along an edge.
  const margin = snake.joints[0].radius + 2.5 * snake.gap;
  return { x: clamp(x, margin, snake.width - margin), y: clamp(y, margin, snake.height - margin) };
}

export function advance(snake: Snake, target: Point, dt: number) {
  const head = snake.joints[0];
  const dx = target.x - head.x, dy = target.y - head.y;
  const distance = Math.hypot(dx, dy);

  const turn = diff(Math.atan2(dy, dx), snake.direction);
  // Keep following a sweep through the side of the head. Only a direct
  // reversal over the neck or a pointer at rest needs the wider stop zone.
  const reach = head.radius * 0.2;
  const resting = snake.speed === 0 && distance < head.radius + reach;
  const crossingNeck = Math.abs(turn) > 2.7 && distance < head.radius * 2.1;
  if (distance <= reach + 0.2 * snake.scale || resting || crossingNeck) {
    snake.speed = 0;
    return false;
  }
  snake.speed += (snake.scale * 400 - snake.speed) * (1 - Math.exp(-dt * 25));
  const approach = (distance - reach) * (1 - Math.exp(-dt * 28));
  const step = Math.min(snake.speed * dt, approach) * Math.max(0, Math.cos(turn));
  // Steering independently of forward speed lets a slow gesture draw a tight loop.
  snake.direction += clamp(turn, -dt * 16, dt * 16);
  const next = inside(snake, head.x + step * Math.cos(snake.direction), head.y + step * Math.sin(snake.direction));
  head.x = next.x;
  head.y = next.y;
  constrain(snake);
  return true;
}
