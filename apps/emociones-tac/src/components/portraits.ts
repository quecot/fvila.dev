import { emotions, type EmotionId, type Emotion } from '../data/emotions';

// Self-contained SVG fragments, all in the same 240 × 240 coordinate space.
const ink = '#211f1b';
const milk = '#fffcf2';
const line = (d: string, width = 5, stroke = ink) =>
  `<path d="${d}" stroke="${stroke}" stroke-width="${width}" fill="none" stroke-linecap="round" stroke-linejoin="round"/>`;
const ellipse = (x: number, y: number, rx: number, ry: number, fill = ink) =>
  `<ellipse cx="${x}" cy="${y}" rx="${rx}" ry="${ry}" fill="${fill}"/>`;
const shape = (d: string, fill = ink) => `<path d="${d}" fill="${fill}"/>`;
const eyes = (x: number, y: number, gap: number, w: number, h: number, dx = 0, dy = 0, size = .56) =>
  `<g class="eyes">${[-1, 1].map(s => ellipse(x + gap * s, y, w, h, milk)).join('')}
   <g class="pupils">${[-1, 1].map(s => ellipse(x + gap * s + dx, y + dy, w * size, w * size * 1.18)).join('')}</g></g>`;

function sun() {
  const points = Array.from({ length: 28 }, (_, i) => {
    const theta = Math.PI * i / 14;
    const radius = (i % 2 ? 86 : 117) + 3 * Math.sin(5 * theta);
    return [120 + Math.sin(theta) * radius, 120 - Math.cos(theta) * radius];
  });
  function between(p: number[], q: number[], t: number) {
    return p.map((x, i) => (x + (q[i] - x) * t).toFixed(1)).join(' ');
  }
  return points.map((p, i) => {
    const a = points[(i + 27) % 28];
    const b = points[(i + 1) % 28];
    const round = i % 2 ? .14 : .23;
    return (i ? 'L' : 'M') + between(p, a, round) + ' Q' + between(p,p,0) + ' ' + between(p,b,round);
  }).join(' ') + ' Z';
}

const drawings: Record<EmotionId, { body: string; face: string }> = {
  alegria: {
    body: sun(),
    face:
      '<g class="eyes">' + ellipse(91, 102, 8.6, 16) + ellipse(149, 102, 8.6, 16) + '</g>' +
      shape('M73 129 Q119 141 166 125 Q170 124 169 130 C164 158 146 176 122 176 C96 176 78 158 70 134 Q69 128 73 129') +
      shape('M97 166 C104 151 136 151 147 164 C134 176 111 177 97 166','#ff7959') +
      ellipse(63,124,12,6,'#ff9252') + ellipse(178,120,12,6,'#ff9252'),
  },
  sorpresa: {
    body:'M64 43 C77 1 134 -2 154 36 C193 14 232 48 219 84 C254 108 236 152 210 158 C217 199 172 223 142 202 C114 245 62 227 61 192 C22 206 -4 168 16 135 C-15 107 6 65 36 66 Q41 44 64 43Z',
    face: eyes(114,100,23,21,26,4,-4,.52) +
      '<g class="gasp">' + ellipse(117,152,13,18) + '</g>' + line('M75 64 Q85 54 96 56 M131 52 Q146 47 153 57',4.5),
  },
  miedo: {
    body:'M9 192 C21 151 11 113 31 66 C49 19 81 8 121 10 C181 10 208 50 211 103 Q212 155 229 183 C249 215 210 235 183 209 C170 200 168 227 144 228 C121 229 117 207 105 215 C79 237 64 220 53 209 C43 201 23 231 8 213 Q2 207 9 192Z',
    face:eyes(121,93,22,19.7,23,-4,4,.46) +
      line('M80 66 Q93 67 100 53 M139 52 Q144 65 160 67',5) +
      shape('M97 138 C99 114 143 112 145 138 Q145 149 132 144 Q122 140 111 145 C101 148 96 146 97 138'),
  },
  confianza: {
    body:'M23 175 C-4 131 13 76 48 41 C80 10 122 1 153 12 C188 26 206 43 215 79 C224 112 239 174 217 193 C192 216 155 226 109 226 C61 225 38 207 23 175Z',
    face:'<g class="eyes">'+line('M60 101 Q75 121 91 99 M132 97 Q151 115 165 92',6.5)+'</g>' +
      line('M81 134 C99 155 133 158 153 128',6) + line('M145 128 Q154 131 161 125',4),
  },
  tristeza: {
    body:'M108 10 C113 2 121 2 129 10 C159 39 222 98 221 145 C218 205 175 234 116 232 C63 231 15 203 15 147 C14 103 80 36 108 10Z',
    face: eyes(113,126,24,20,20,-2,6,.52) +
      line('M71 100 Q86 103 95 89 M133 88 Q140 99 156 99',5) + line('M99 171 Q115 155 133 171',5.5) +
      '<g class="tear">' + shape('M74 146 C72 154 64 160 64 168 A9 9 0 0 0 82 168 C82 162 77 153 74 146',milk) + '</g>',
  },
  ira: {
    body:'M23 142 L3 108 Q-1 99 10 96 L43 89 L28 41 Q25 28 38 34 L82 54 L94 11 Q97 1 104 8 L135 42 L163 11 Q173 2 173 15 L175 61 L221 49 Q235 45 229 59 L207 103 L231 118 Q240 124 230 132 L210 147 L227 182 Q232 194 220 194 L179 191 L169 224 Q164 235 154 226 L126 205 L89 232 Q80 239 78 228 L70 196 L30 207 Q18 210 22 198 L34 167 L9 159 Q-1 155 10 148Z',
    face:eyes(127,118,25,18,21,-6,3,.55) +
      line('M76 92 L116 112 M138 110 L172 88',8) + line('M105 168 Q126 144 150 166',6),
  },
  anticipacion: {
    body:'M6 153 Q13 112 38 74 Q64 33 99 18 C159 -9 215 57 231 127 Q242 176 216 197 Q192 219 148 223 L63 222 Q-6 218 6 153Z',
    face:eyes(116,119,25,22,29,4,-9,.48) +
      line('M78 82 Q86 73 100 77 M137 74 Q147 69 159 81',4.5) + line('M105 162 Q122 171 142 155',5.5),
  },
  asco: {
    body:'M29 58 Q57 20 96 46 Q119 15 156 30 Q176 36 186 54 C224 48 250 89 223 115 C245 148 220 187 193 185 Q176 226 136 206 Q100 240 64 207 Q23 213 19 173 Q-10 151 14 116 Q-5 78 29 58Z',
    face:'<g class="eyes">'+line('M71 96 L97 108 L69 115 M163 94 L139 106 L163 113',6.5)+'</g>'+
      '<g class="tongue">' + shape('M100 141 Q107 151 117 145 Q128 139 136 147 L137 157 C137 182 107 187 104 166Z','#ff98aa') +
      line('M118 146 L120 159',3.7) + '</g>' + line('M84 141 Q92 132 103 141 T122 141 T141 141 T158 140',5.5),
  },
};

export function portrait(e: Emotion) {
  const d = drawings[e.id];
  return shape(d.body, e.color) + d.face;
}

// Keep the gesture in the face's local coordinate space, independent of the chart.
export function character(e: Emotion) {
  return `<g class="pal pal-${e.id}"><g class="pose">${portrait(e)}</g></g>`;
}

// Back to front. The uneven composition leaves all eight expressions legible.
const group: [EmotionId, number, number, number, number][] = [
  ['miedo',306,125,234,-7], ['sorpresa',152,186,229,-14], ['confianza',470,183,219,13],
  ['tristeza',118,326,221,-13], ['ira',500,327,217,12],
  ['asco',409,447,238,9], ['anticipacion',216,437,221,-11], ['alegria',312,283,257,6],
];

export function gathering(interactive = false) {
  const decorations = line('M52 63l16 21 M35 92l18 5 M90 46l3 17 M561 416l18 12 M555 435l7 17',5)
    + shape('M469 9 Q474 40 501 43 Q475 46 469 75 Q465 46 439 44 Q464 39 469 9')
    + shape('M73 441 Q76 466 96 468 Q75 470 71 494 Q69 470 47 467 Q68 465 73 441')
    + ellipse(541,60,5,5) + ellipse(104,485,4,4);
  return decorations + group.map(([id,x,y,size,angle]) => {
    const e=emotions.find(item=>item.id===id)!;
    const art = character(e);
    // Keep hit testing on the still silhouette, even when the visible character moves.
    const friend = interactive ? `<g data-friend="${id}" role="button" tabindex="0" aria-label="${e.name}">
      <path class="silhouette" fill="transparent" d="${drawings[id].body}"/>${art}</g>` : art;
    return `<g transform="translate(${x} ${y}) rotate(${angle}) scale(${size/240}) translate(-120 -120)">${friend}</g>`;
  }).join('');
}
