import type { Project } from './projects';
import { copy, phrasedCopy } from './site';

export const nicolau: Project = {
  slug: 'nicolau-alvarez',
  lastmod: '2026-12-14',
  name: 'Nicolau Alvarez',
  year: 2025,
  category: copy('Film & photography', 'Cine y fotografía', '映像と写真'),
  focus: '50% 67%',
  alt: copy(
    'A performer in sunglasses lifts her arms in FLO, directed by Nicolau Alvarez',
    'Una mujer con gafas de sol levanta los brazos en FLO, de Nicolau Alvarez',
    'Nicolau Alvarez監督の「FLO」で、サングラスをかけた女性が両腕を上げる場面',
  ),
  intro: phrasedCopy(
    'Nicolau shoots films and photos for fashion brands. His archive puts both on the same screen.',
    'En el archivo de Nicolau, las fotos y los vídeos que hace para marcas de moda comparten pantalla.',
    [
      'Nicolauは', 'ファッションブランドの', '映像と写真を', '手がけています。', '両方の作品を', '一つの画面で',
      '見て回れるように', 'しました。',
    ],
  ),
  story: phrasedCopy(
    'On a computer, move the pointer down either column. The background changes from a film clip to a photograph as you cross from one list to the other. On a phone, I put each preview beside its title so you can see it as you scroll.',
    'En el ordenador, pasa el cursor de una columna a otra. El fondo cambia de un fragmento de vídeo a una foto sin que pierdas de vista la lista. En el móvil puse cada vista previa junto al título para que aparezca al hacer scroll.',
    [
      'パソコンでは、', '左右のリストの間で', 'カーソルを', '動かすと、', '一覧を', '表示したまま', '背景が',
      '映像から写真に', '切り替わります。', 'スマホでは、', 'スクロールするだけで', '各作品の', 'プレビューが',
      '見えるように、', 'タイトルの横に', '並べました。',
    ],
  ),
  credits: phrasedCopy(
    'I developed the site at Vila Subias. Design by Josep Vila. Film direction and photography by Nicolau Alvarez.',
    'Desarrollé la web en Vila Subias. Diseño de Josep Vila. Dirección y fotografía de Nicolau Alvarez.',
    [
      'Vila Subiasで', '僕が開発を', '担当しました。', 'デザインは', 'Josep Vila、', '映像の監督と',
      '写真の撮影は', 'Nicolau Alvarezです。',
    ],
  ),
  actions: [
    { label: copy('Visit website', 'Visitar web', 'サイトを見る'), href: 'https://nicolaualvarez.com/' },
  ],
  main: {
    src: 'nicolau-alvarez-preview',
    video: 'nicolau-alvarez',
    duration: '0:17',
    caption: phrasedCopy(
      'Film previews in the index, then the photography archive.',
      'Los vídeos del índice y el salto al archivo fotográfico.',
      ['一覧に流れる', '映像が、', '写真の', 'アーカイブへと', '切り替わります。'],
    ),
  },
  extra: {
    src: 'nicolau-alvarez-flo',
    mobile: {
      src: 'nicolau-mobile',
      alt: copy(
        'Three mobile views of the film and photography archive.',
        'Tres vistas del archivo de cine y fotografía en móvil.',
        '映像と写真のアーカイブをスマホで表示した3画面。',
      ),
    },
    caption: phrasedCopy(
      'FLO for Meller, with the film on the left and the credits and stills on the right.',
      'FLO para Meller, con el vídeo a la izquierda y los créditos y fotogramas a la derecha.',
      [
        'Mellerのために', '制作された', '「FLO」のページ。', '左に映像、', '右にクレジットと', 'スチルを',
        '配置しました。',
      ],
    ),
  },
};
