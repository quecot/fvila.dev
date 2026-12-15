import { expect, test } from 'bun:test';
import { createCanvas } from '@napi-rs/canvas';
import { colors, draw } from '../src/draw';
import { advance, createSnake } from '../src/motion';

test('the lower quarter stays shaded as the snake turns back on itself', () => {
  const snake = createSnake(1060, 640);
  const ctx = createCanvas(snake.width, snake.height).getContext('2d');
  for (const [palette, { skin, shade }] of colors.entries()) {
    for (const direction of [-1, 1]) {
      snake.joints.forEach((p, i) => {
        p.x = 530 + direction * (i - 100) * snake.gap;
        p.y = 320;
      });
      snake.direction = direction === 1 ? Math.PI : 0;
      ctx.clearRect(0, 0, snake.width, snake.height);
      draw(ctx as unknown as CanvasRenderingContext2D, snake, palette, false, false);
      for (const i of [24, 80, 130]) {
        const { x, y, radius } = snake.joints[i];
        const checkColor = (offset: number, hex: string) => {
          const pixel = ctx.getImageData(Math.floor(x), Math.floor(y + offset * (radius - 1.6)), 1, 1);
          // Antialiasing at a link boundary may round a channel up or down.
          Buffer.from(hex.slice(1), 'hex').forEach((channel, index) => {
            expect(Math.abs(pixel.data[index] - channel)).toBeLessThanOrEqual(2);
          });
        };
        checkColor(-0.75, skin);
        checkColor(0.3, skin);
        checkColor(0.75, shade);
      }
    }
  }
});

test('tight turns keep a solid core and a continuous silhouette', () => {
  const width = 530, height = 320;
  const snake = createSnake(width, height);
  const ctx = createCanvas(width, height).getContext('2d');
  const pen = ctx as unknown as CanvasRenderingContext2D;
  const outline = snake.joints[0].radius / 20;
  for (let i = 0; i < 600; i++) {
    const angle = i * Math.PI / 60;
    advance(snake, {x: 265 + 22 * Math.cos(angle), y: 160 + 20 * Math.sin(2 * angle)}, 1 / 120);
    if (i % 20) continue;
    ctx.clearRect(0, 0, width, height);
    draw(pen, snake, 0, false, false);
    const pixels = ctx.getImageData(0, 0, width, height).data;
    for (const joint of snake.joints) {
      // Sample around the circumference of every joint, including the joins
      // between sections where an incomplete arc used to leave a pinhole.
      for (let j = 0; j < 24; j++) {
        const a = j * Math.PI / 12;
        const r = joint.radius + outline - 1.5;
        const x = Math.floor(joint.x + Math.cos(a) * r);
        const y = Math.floor(joint.y + Math.sin(a) * r);
        if (pixels[4 * (y * width + x) + 3] < 230) throw new Error('Break at ' + [i,x,y]);
      }
    }
  }
});

test('the joints overlay dims the body uniformly', () => {
  const s = createSnake(530, 320);
  const ctx = createCanvas(s.width, s.height).getContext('2d');
  draw(ctx as unknown as CanvasRenderingContext2D, s, 0, true, false);
  const data = ctx.getImageData(0, 0, s.width, s.height).data;
  let translucent = 0;
  for (let i = 3; i < data.length; i += 4) if (data[i] === 56) translucent++;
  expect(translucent).toBeGreaterThan(2500);
});
