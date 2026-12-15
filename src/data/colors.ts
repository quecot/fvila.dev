import type { Project } from './projects';
import { copy, phrasedCopy } from './site';

export const colors: Project = {
  slug: 'colors-co',
  lastmod: '2026-12-14',
  name: 'Colors & Co',
  year: 2026,
  category: copy('Online print shop', 'Tienda de láminas', 'アートプリント販売'),
  focus: '50% 25%',
  alt: copy(
    'A framed Impulse Orange print between a wooden speaker and a monstera',
    'Lámina Impulse Orange enmarcada entre un altavoz de madera y una monstera',
    '木製スピーカーとモンステラの間に飾られた、額入りの「Impulse Orange」',
  ),
  intro: phrasedCopy(
    'The orange print on the wall is number IO-046. I built a shop where you can find that exact shade among 10,000 colours and order a print with your name on it.',
    'La lámina naranja de la pared lleva el código IO-046. Desarrollé una tienda donde puedes encontrar ese tono exacto entre 10.000 colores y pedir una lámina con tu nombre impreso.',
    [
      '壁に飾った', 'オレンジの', 'プリントの', '色番号は', '「IO-046」。', '1万色の中から', 'この色を',
      '探し出して、', '自分の', '名前入りの一枚を', '注文できる', 'ショップを', '作りました。',
    ],
  ),
  story: phrasedCopy(
    'Each of the 100 colour families has its own map. Pick a square in Impulse Orange and the page scrolls to that shade. You can compare it with its neighbours while the shop checks availability with Shopify.',
    'Cada una de las 100 familias tiene su propio mapa. Pulsa un cuadrado en Impulse Orange y la página te lleva hasta ese tono. Puedes compararlo con los de al lado mientras la tienda consulta la disponibilidad en Shopify.',
    [
      '100種類の', '色の系統ごとに、', '色見本を並べた', 'マップを', '用意しました。', '「Impulse Orange」の',
      'マップで', '気になる色を', '選ぶと、', 'その色まで', 'ページが', 'スクロールします。', 'ショップが',
      'Shopifyで', '在庫を', '確認する間も、', '隣の色と', '見比べられます。',
    ],
  ),
  credits: phrasedCopy(
    'I developed the online shop for Colors & Co.',
    'Me encargué del desarrollo de la tienda online de Colors & Co.',
    ['Colors & Coの', 'オンラインショップの', '開発を', '担当しました。'],
  ),
  actions: [
    {
      label: copy('Visit the shop', 'Visitar la tienda', 'ショップを見る'),
      href: 'https://colorsandco.es/',
    },
    {
      label: copy('Explore Impulse Orange', 'Explorar Impulse Orange', 'Impulse Orangeの色を見る'),
      href: 'https://colorsandco.es/colors/impulse-orange/',
    },
  ],
  main: {
    src: 'colors-co-preview',
    video: 'colors-co',
    duration: '0:16',
    caption: phrasedCopy(
      'Choosing IO-046 on the colour map and adding my name to the print.',
      'Elijo el tono IO-046 en el mapa de colores y añado mi nombre a la lámina.',
      ['カラーマップで', '「IO-046」を選び、', 'プリントに', '自分の名前を', '入れるまで。'],
    ),
  },
  extra: {
    src: 'colors-co-shades',
    mobile: {
      src: 'colors-mobile',
      alt: copy(
        'Two columns of Impulse Orange shades on mobile.',
        'Tonos de Impulse Orange en dos columnas en el móvil.',
        'スマホではImpulse Orangeの色見本が2列に並びます。',
      ),
    },
    caption: phrasedCopy(
      'The 100 shades of Impulse Orange. IO-046 is at the bottom left of the grid.',
      'Los 100 tonos de Impulse Orange. El IO-046 está abajo a la izquierda de la cuadrícula.',
      ['「Impulse Orange」の', '100色。', '大きな丸が', '並ぶ一覧の', '左下にあるのが', 'IO-046です。'],
    ),
  },
};
