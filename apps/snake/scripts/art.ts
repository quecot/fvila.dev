import { createCanvas } from '@napi-rs/canvas';
import { draw } from '../src/draw';
import { createSnake } from '../src/motion';

const sheet = createCanvas(1200,630);
const canvas = sheet.getContext('2d');
canvas.fillStyle = '#f8f6ef';
canvas.fillRect(0,0,1200,630);
canvas.fillStyle = '#d7d7cb';
for (let x = 15; x < 1200; x += 30) {
  for (let y = 15; y < 630; y += 30) {
    canvas.beginPath();
    canvas.arc(x,y,1.6,0,Math.PI*2);
    canvas.fill();
  }
}

// Give the small link card a single open loop, with the head in front.
// The control points run from tail to head, opposite to the joint order.
function curl([start, ...curves]: number[][]) {
  const snake = createSnake(1200, 630);
  const count = snake.joints.length - 1;
  snake.gap *= 2.15;
  for (const [i, joint] of snake.joints.entries()) {
    const progress = (1 - i / count) * curves.length;
    const segment = Math.min(Math.floor(progress), curves.length - 1);
    const [x, y] = segment ? curves[segment - 1].slice(4) : start;
    const [ax, ay, bx, by, cx, cy] = curves[segment];
    const t = progress - segment, u = 1 - t;
    joint.x = u ** 3 * x + 3 * u * t * (u * ax + t * bx) + t ** 3 * cx;
    joint.y = u ** 3 * y + 3 * u * t * (u * ay + t * by) + t ** 3 * cy;
    joint.radius *= 2.15;
  }
  const [head, neck] = snake.joints;
  snake.direction = Math.atan2(head.y - neck.y, head.x - neck.x);
  return snake;
}

const pose = curl([
  [118, 296],
  [223, 433, 442, 492, 589, 320],
  [745, 137, 428, 18, 424, 220],
  [418, 437, 730, 610, 825, 378],
  [874, 258, 959, 154, 1030, 144],
]);
draw(canvas as unknown as CanvasRenderingContext2D, pose, 0, false, false);
await Bun.write('public/cover.png', sheet.toBuffer('image/png'));
