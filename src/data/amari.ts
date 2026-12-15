import type { Project } from './projects';
import { copy, phrasedCopy } from './site';

export const amari: Project = {
  slug: 'amari-kogyo',
  lastmod: '2026-12-14',
  name: 'Amari Kogyo',
  year: 2026,
  category: copy('Industrial website', 'Web industrial', '設備保全会社のサイト'),
  focus: '50% 50%',
  alt: copy(
    'Amari Kogyo’s orange and black crane hook against a dark dial',
    'Gancho de grúa de Amari Kogyo en naranja y negro sobre una esfera graduada',
    '円形の目盛りを背景にした、甘利工業のオレンジと黒のクレーンフック',
  ),
  intro: phrasedCopy(
    'Here in Aichi, Amari Kogyo looks after the overhead cranes in steel mills. I redesigned their Japanese website for the people who run those mills and the people who want to join the crew.',
    'Aquí en Aichi, Amari Kogyo se ocupa de los puentes grúa de las acerías. Rediseñé su web en japonés pensando en quienes dirigen esas plantas y en quienes quieren aprender el oficio.',
    [
      '僕が暮らす', '愛知県で、', '甘利工業は', '製鋼所の', '天井クレーンを', '整備しています。', '工場の',
      '設備担当者と、', 'これから', 'クレーンの整備を', '仕事にしたい', '人に向けて、', 'サイトを',
      'リニューアルしました。',
    ],
  ),
  story: phrasedCopy(
    'You can turn the crane hook with one finger. I packed its 3D model and textures into 80 kB so it loads quickly on a phone. Scroll down and a gate valve comes apart to show how the pieces fit together.',
    'Puedes girar el gancho de la grúa con un dedo. Para que cargara rápido en el móvil, reduje el modelo 3D y sus texturas a 80 kB. Al bajar por la página, una válvula de compuerta se desmonta pieza a pieza.',
    [
      '指一本で', 'くるりと回せる', 'クレーンフック。', 'スマホでも', 'すぐに', '表示できるよう、', '3Dモデルと',
      'テクスチャを', '合わせて', '約80KBに', '収めました。', '下に', 'スクロールすると', '仕切弁が', '分解され、',
      'ボルトの', '位置までわかります。',
    ],
  ),
  credits: phrasedCopy(
    'I designed and built the site for Amari Kogyo and edited the Japanese copy.',
    'Me encargué del diseño, el desarrollo y la revisión de los textos en japonés para Amari Kogyo.',
    ['甘利工業の', 'サイトの', 'デザインと開発、', '日本語の', '原稿の調整を', '担当しました。'],
  ),
  actions: [
    {
      label: copy('Preview the site', 'Ver versión previa', 'プレビューを見る'),
      href: 'https://amari-kogyo-preview.francescvilasubias.workers.dev/',
    },
  ],
  main: {
    src: 'amari-kogyo-preview',
    video: 'amari-kogyo',
    duration: '0:18',
    caption: phrasedCopy(
      'From the rotating models on the homepage to the crew on the steel mill floor.',
      'De los modelos 3D de la portada al equipo que trabaja en la acería.',
      ['トップページで', '回転する', '3Dモデルから、', '製鋼所で', '働く人たちの', '姿まで。'],
    ),
  },
  extra: {
    src: 'amari-kogyo-map',
    mobile: {
      src: 'amari-mobile',
      alt: copy(
        'The mobile homepage with a crane hook above the Japanese headline.',
        'Portada en móvil con el gancho de la grúa sobre el titular en japonés.',
        '見出しの上にクレーンフックを配置したスマホ版のトップページ。',
      ),
    },
    caption: phrasedCopy(
      'A relief map of Mikawa marks the team’s bases in Hekinan and Handa, on opposite sides of Kinuura Port.',
      'El mapa en relieve de Mikawa sitúa las bases de Hekinan y Handa a ambos lados del puerto de Kinuura.',
      ['三河周辺の', '地形図に、', '衣浦港を挟んで', '向かい合う', '碧南市と', '半田市の拠点を', '示しました。'],
    ),
  },
};
