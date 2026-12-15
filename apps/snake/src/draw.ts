import type { Joint, Point, Snake } from './motion';

export const colors = [
  { name: 'Lagoon', skin: '#67d4db', shade: '#39a9ba' },
  { name: 'Tangerine', skin: '#ff9061', shade: '#e06047' },
  { name: 'Iris', skin: '#bcabff', shade: '#8b7bdb' },
  { name: 'Lemon', skin: '#ffd75a', shade: '#eca638' },
];
type Brush = CanvasRenderingContext2D;

function dot(c: Brush, x: number, y: number, radius: number, color: string) {
  c.fillStyle = color;
  c.beginPath();
  c.arc(x, y, radius, 0, 2 * Math.PI);
  c.fill();
}

// Sweep the round end of a tapered stroke towards the head. Adjacent
// discs are joined along their common tangents, even at a tight bend.
function sweep(c: Brush, joints: Joint[], i: number, inset: number, color: string, shadeRatio = 0) {
  const p = joints[i], q = joints[i + 1];
  const r = p.radius + inset;
  // Compress the lit layer vertically, keeping the top of every disc fixed.
  // In unscaled coordinates the same common tangents still join the discs.
  const height = 1 - shadeRatio;
  const y = p.y - r * shadeRatio;
  const back = q ? q.radius + inset : 0;
  const by = q ? q.y - back * shadeRatio : 0;
  const dx = q ? p.x - q.x : 0;
  const dy = (y - by) / height;
  const length = Math.hypot(dx, dy);
  c.fillStyle = color;
  c.beginPath();
  if (q && length > r - back) {
    const angle = Math.atan2(dy, dx);
    const half = Math.acos((back - r) / length);
    const a = angle - half, b = angle + half;
    c.moveTo(q.x + back * Math.cos(a), by + back * height * Math.sin(a));
    c.ellipse(p.x, y, r, r * height, 0, a, b);
    c.lineTo(q.x + back * Math.cos(b), by + back * height * Math.sin(b));
  } else {
    c.ellipse(p.x, y, r, r * height, 0, 0, 2 * Math.PI);
  }
  c.closePath();
  c.fill();
}

function body(c: Brush, snake: Snake, { skin, shade }: typeof colors[number]) {
  const { joints, direction, gap } = snake;
  const head = joints[0], unit = head.radius / 30;
  const halfLine = 1.5 * unit;
  // Stagger the three passes along the body. The underside follows the
  // outline by just under a radius and the lit surface by a full diameter.
  // This keeps adjacent links seamless without flattening the crossings.
  let fill = joints.length - 1, lit = fill;
  for (let i = fill; i >= 0; i--) {
    sweep(c, joints, i, halfLine, '#000');
    while (fill >= 0 && (i === 0 || (fill - i) * gap >= 0.4 * (joints[i].radius + joints[fill].radius))) {
      sweep(c, joints, fill--, -halfLine, shade);
    }
    while (lit >= 0 && (i === 0 || (lit - i) * gap >= joints[i].radius + joints[lit].radius)) {
      sweep(c, joints, lit--, -halfLine, skin, 0.26);
    }
  }
  for (const side of [-1, 1]) {
    const angle = direction + side * Math.PI / 4;
    dot(c, head.x + Math.cos(angle) * 18 * unit, head.y + Math.sin(angle) * 18 * unit, 5 * unit, '#000');
  }
}

function skeleton(c: Brush, snake: Snake, dark: boolean) {
  const { joints, scale } = snake;
  c.lineWidth = 2 * scale;
  c.strokeStyle = dark ? '#fffdf1' : '#172522';
  c.beginPath();
  for (const p of joints) c.lineTo(p.x, p.y);
  c.stroke();
  for (let i = 0; i < joints.length; i += 10) {
    const p = joints[i];
    c.beginPath();
    c.arc(p.x, p.y, p.radius, 0, Math.PI * 2);
    c.stroke();
    dot(c, p.x, p.y, 5 * scale, i ? '#fffdf1' : '#e62937');
    c.strokeStyle = '#172522';
    c.stroke();
    c.strokeStyle = dark ? '#fffdf1' : '#172522';
  }
}

export function draw(c: Brush, snake: Snake, palette: number, rig: boolean, dark: boolean, pointer?: Point) {
  c.save();
  c.lineJoin = c.lineCap = 'round';
  body(c, snake, colors[palette]);
  if (rig) {
    // Fade the finished silhouette once, so joins don't accumulate opacity.
    c.save();
    c.globalCompositeOperation = 'destination-in';
    c.fillStyle = 'rgba(0, 0, 0, 0.22)';
    c.fillRect(0, 0, snake.width, snake.height);
    c.restore();
    skeleton(c, snake, dark);
  }
  if (pointer) dot(c, pointer.x, pointer.y, snake.joints[0].radius / 6, '#e62937');
  c.restore();
}
