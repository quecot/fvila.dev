import type { Project } from './projects';
import { copy, phrasedCopy } from './site';

export const adria: Project = {
  slug: 'adria-ruval',
  lastmod: '2026-12-14',
  name: 'Adrià Ruval',
  year: 2026,
  category: copy('Photography & film', 'Fotografía y vídeo', '写真・映像'),
  focus: '53% 41%',
  alt: copy(
    'Lola Lolita in a red dress on a dark green sofa, photographed by Adrià Ruval',
    'Lola Lolita con un vestido rojo sobre un sofá verde oscuro, fotografiada por Adrià Ruval',
    '深緑のソファに赤いドレス姿で横たわるLola Lolita。撮影はAdrià Ruval。',
  ),
  intro: phrasedCopy(
    'Adrià shoots portraits, directs films and edits them too. A single row of thumbnails shows his role in each project.',
    'Adrià hace retratos, dirige y monta vídeos. En su portfolio, una sola fila de miniaturas muestra qué hizo en cada proyecto.',
    [
      'Adriàは', 'ポートレートを', '撮り、', '映像の監督や', '編集も', '手がけます。', '作品ごとに',
      '何を担当したのか、', '横一列の', 'サムネイルから', 'わかるように', 'しました。',
    ],
  ),
  story: phrasedCopy(
    'Drag the portraits in Ans sideways and the first one comes around again. I kept the index in place above the photos so you can jump straight into a film like Mizuno.',
    'Desliza los retratos de Ans y al pasar el último vuelves al primero. Dejé el índice fijo sobre las fotos para que puedas saltar en cualquier momento a un vídeo como el de Mizuno.',
    [
      '「Ans」の写真を', '横に', 'スワイプしていくと、', '最後の一枚の', 'あとに', '最初の一枚が', 'また現れます。',
      '画面上部には', '常に作品一覧が', 'あるので、', 'どの写真を', '見ていても', '「Mizuno」の映像に',
      'すぐに移れます。',
    ],
  ),
  credits: phrasedCopy(
    'I built the site at Vila Subias. Design by the studio. Photography by Adrià Ruval.',
    'Desarrollé la web en Vila Subias. Diseño del estudio y fotografías de Adrià Ruval.',
    [
      'Vila Subiasで', '僕が開発を', '担当しました。', 'デザインは', 'スタジオ、', '写真は',
      'Adrià Ruvalです。',
    ],
  ),
  actions: [{ label: copy('Visit website', 'Visitar web', 'サイトを見る'), href: 'https://adriaruval.xyz/' }],
  main: {
    src: 'adria-ruval-preview',
    video: 'adria-ruval',
    duration: '0:16',
    caption: phrasedCopy(
      'Portraits from Ans, followed by a GHD campaign and a film for Mizuno.',
      'Los retratos de Ans, la campaña de GHD y el vídeo para Mizuno.',
      ['「Ans」の', 'ポートレートに', '続いて、', 'GHDの', 'キャンペーンと', 'Mizunoの映像が', '流れます。'],
    ),
  },
  extra: {
    src: 'adria-ruval-ghd',
    mobile: {
      src: 'adria-mobile',
      alt: copy(
        'A portrait from GHD below the mobile index.',
        'Retrato de GHD bajo el índice móvil.',
        'スマホの作品一覧の下に表示されたGHDのポートレート。',
      ),
    },
    caption: phrasedCopy(
      'The first three photographs from the Lolalolita × GHD campaign.',
      'Las tres primeras fotos de la campaña de Lolalolita × GHD.',
      ['「Lolalolita × GHD」の', 'キャンペーン写真から、', '最初の3枚。'],
    ),
  },
};
