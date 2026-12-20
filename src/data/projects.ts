import { copy, phrasedCopy, type Copy } from './site';
import { adria } from './adria';
import { amari } from './amari';
import { colors } from './colors';
import { nicolau } from './nicolau';
import { yomi } from './yomi';

interface Action {
  label: Copy;
  href: string;
}

interface Figure {
  src: string;
  caption: Copy;
  alt?: Copy;
  video?: string;
  hasAudio?: boolean;
  duration?: string;
  mobile?: { src: string; alt: Copy };
}

export interface Project {
  slug: string;
  name: string;
  year: number;
  // Update only when this case study's content or links change.
  lastmod: `${number}-${number}-${number}`;
  category: Copy;
  alt: Copy;
  focus: string;
  intro: Copy;
  story: Copy;
  credits: Copy;
  actions: Action[];
  youtube?: string[];
  main: Figure;
  // A pair, or a portrait clip between two landscape details in reading order.
  spreads?: {
    figures: [Figure, Figure] | [Figure, Figure, Figure];
    after: Copy;
  }[];
  extra?: Figure;
}

const web = copy('Visit website', 'Visitar web', 'サイトを見る');
const play = copy('Play the game', 'Jugar', 'ゲームで遊ぶ');
const watch = copy('Watch on YouTube', 'Ver en YouTube', 'YouTubeで見る');
export const seriesLabel = copy(watch.en + ':', watch.es + ':', watch.ja + '：');

export function youtubeLinks({ youtube = [] }: Project): Action[] {
  return youtube.map((id, index) => ({
    label: youtube.length > 1
      ? copy(`Part ${index + 1}`, `Parte ${index + 1}`, `第${index + 1}回`)
      : watch,
    href: 'https://www.youtube.com/watch?v=' + id,
  }));
}

const builtAtStudio = phrasedCopy(
  'I built the site at Vila Subias. Design by Josep Vila.',
  'Desarrollé la web en Vila Subias. Diseño de Josep Vila.',
  ['Vila Subiasで', '僕が開発を', '担当しました。', 'デザインは', 'Josep Vilaです。'],
);

export const projects: Project[] = [
  {
    slug: 'vila-subias',
    lastmod: '2026-12-14',
    name: 'Vila Subias',
    year: 2026,
    category: copy('Studio website & CMS', 'Web y CMS del estudio', 'スタジオサイトとCMS'),
    alt: copy(
      'Four project videos floating on the Vila Subias homepage',
      'Cuatro vídeos de proyectos flotan en la portada de Vila Subias',
      'Vila Subiasのトップページに浮かぶ4つのプロジェクト映像',
    ),
    focus: '50% 50%',
    intro: phrasedCopy(
      'We run the studio from Barcelona and Aichi, Japan. Now either of us can publish a project without waiting for the other to wake up.',
      'Llevamos el estudio entre Barcelona y Aichi, Japón. Ahora cualquiera de los dos puede publicar un proyecto sin esperar a que el otro se despierte.',
      [
        'バルセロナと', '愛知県で', 'スタジオを', '運営しています。', '今では二人とも、', '相手が', '起きるのを',
        '待たずに', 'サイトに', '新しい実績を', '載せられます。',
      ],
    ),
    story: phrasedCopy(
      'I built a content editor our clients use to update their websites. As they change a heading or move a photo, they can see what the page will look like.\n\nYou can also use it from ChatGPT or Claude via MCP.',
      'Desarrollé un editor de contenido que nuestros clientes usan para actualizar sus webs. Si cambian un título o mueven una foto, ven al momento cómo queda la página.\n\nTambién puedes usarlo desde ChatGPT o Claude a través de MCP.',
      [
        'お客さまが', 'ご自身のサイトを', '更新できるように、', 'コンテンツエディターを', '開発しました。', '見出しを',
        '書き換えたり', '写真を', '並べ替えたりすると、', 'その場で', '仕上がりを', '確認できます。',
      ],
      ['MCPを使えば、', 'ChatGPTや', 'Claudeからも', '編集できます。'],
    ),
    credits: builtAtStudio,
    actions: [
      {
        label: copy('Explore the studio', 'Visitar el estudio', 'スタジオを見る'),
        href: 'https://vilasubias.studio/',
      },
    ],
    main: {
      src: 'vila-subias-preview',
      video: 'vila-subias',
      duration: '0:14',
      caption: phrasedCopy(
        'The homepage opens with four films. Switch views and you can pan across a wall of images and zoom in on the details.',
        'La portada abre con cuatro vídeos. Al cambiar de vista puedes recorrer un mosaico de imágenes y acercarte a los detalles.',
        [
          'トップページに', '並ぶ4つの映像。', '表示を切り替えると、', '画像の一覧を', 'ドラッグして', '移動したり、',
          '気になる部分を', '拡大したりできます。',
        ],
      ),
    },
    extra: {
      src: 'studio-info',
      caption: phrasedCopy(
        'The studio’s About page in Spanish.',
        'La página de presentación del estudio en español.',
        ['スペイン語版サイトの', 'スタジオ紹介ページです。'],
      ),
    },
  },
  {
    slug: 'salmon-visuals',
    lastmod: '2026-12-15',
    name: 'Salmøn Visuals',
    year: 2026,
    category: copy('Film portfolio', 'Portfolio audiovisual', '映像ポートフォリオ'),
    focus: '50% 37%',
    alt: copy(
      'A close-up of a face framed by green woodland in the Salmøn Visuals reel',
      'Primer plano de un rostro entre los árboles en el reel de Salmøn Visuals',
      'Salmøn Visualsのリールから、森を背景にした顔のクローズアップ',
    ),
    intro: phrasedCopy(
      'Salmøn Visuals produces music videos and campaigns for artists and brands including Bad Gyal, Julieta, FC Barcelona and Nude Project. I built the site so you can browse their work through the videos themselves.',
      'Salmøn Visuals produce videoclips y campañas para artistas y marcas como Bad Gyal, Julieta, el Barça y Nude Project. Desarrollé una web en la que los propios vídeos sirven para navegar entre proyectos.',
      [
        'Salmøn Visualsは、', 'Bad Gyalや', 'Julietaの', 'ミュージックビデオ、', 'FCバルセロナや',
        'Nude Projectの', '広告映像を', '手がけています。', '映像そのものを', 'たどって、',
        '次の作品へ', '移れるサイトを', '作りました。',
      ],
    ),
    story: phrasedCopy(
      'One of my favourite parts of the project was building a custom video player. Press pause and you’ll see previews of the previous and next films. You can also check the credits while you watch or go back to the list and pick up where you left off.',
      'Una de las partes que más disfruté fue desarrollar un reproductor de vídeo a medida. Al darle a pausa aparecen avances del proyecto anterior y del siguiente. También puedes consultar los créditos durante la reproducción o volver al listado y continuar donde lo dejaste.',
      [
        '特に楽しかったのは、', 'このサイト専用の', '動画プレーヤーを', '作ることでした。',
        '一時停止すると、', '前後の作品の', 'プレビューが', '表示されます。', '再生中に',
        'クレジットを', '確認したり、', '一覧に戻って', '続きを見たり', 'できます。',
      ],
    ),
    credits: phrasedCopy(
      'I built the site at Vila Subias. Design by Josep Vila. Films by Salmøn Visuals.',
      'Desarrollé la web en Vila Subias. Diseño de Josep Vila. Vídeos de Salmøn Visuals.',
      [
        'Vila Subiasで', '僕が開発を', '担当しました。', 'デザインは', 'Josep Vila、', '映像は',
        'Salmøn Visualsです。',
      ],
    ),
    actions: [{ label: web, href: 'https://salmonvisuals.com/' }],
    main: {
      src: 'salmon-visuals-preview',
      video: 'salmon-visuals',
      duration: '0:20',
      caption: phrasedCopy(
        'The clip opens with the reel, then shows the horizontal filmstrip, index and player.',
        'El reel de portada da paso a la tira de películas, el índice y el reproductor.',
        ['冒頭の映像に', '続いて、', '横並びのフィルム、', '作品一覧、', '再生画面が', '順に映ります。'],
      ),
    },
    extra: {
      src: 'salmon-page',
      mobile: {
        src: 'salmon-mobile',
        alt: copy(
          'The mobile filmstrip on the Salmøn Visuals homepage.',
          'La tira de películas de Salmøn Visuals en móvil.',
          'Salmøn Visualsのスマホ版トップページに並ぶ映像。',
        ),
      },
      caption: phrasedCopy(
        'Film credits over the full-screen player.',
        'Ficha de créditos sobre el reproductor a pantalla completa.',
        ['全画面で', '再生中の映像に', 'クレジットを', '重ねて表示します。'],
      ),
    },
  },
  colors,
  adria,
  {
    slug: 'viernes-studio',
    lastmod: '2026-12-14',
    name: 'Viernes Studio',
    year: 2026,
    category: copy('Industrial design website', 'Web de diseño industrial', '工業デザインのサイト'),
    alt: copy(
      'A white motorboat lit by a single spotlight',
      'Una lancha blanca bajo un foco',
      '一筋のスポットライトに照らされた白いモーターボート',
    ),
    focus: '53% 50%',
    intro: phrasedCopy(
      'Viernes designs physical products in Barcelona. We gave the objects the whole screen, then had to find a place for the studio’s open calls.',
      'Viernes diseña productos en Barcelona. Dimos toda la pantalla a los objetos y luego nos tocó encontrar sitio para las convocatorias del estudio.',
      [
        'Viernesは', 'バルセロナの', 'プロダクトデザイン', 'スタジオです。', '製品を', '画面いっぱいに',
        '見せることにしたら、', '今度は', '募集のお知らせを', 'どこに置くかが', '課題になりました。',
      ],
    ),
    story: phrasedCopy(
      'I built a stack of notices that opens over the changing product renders. The team can now write a call, put it on the homepage and send applicants straight to the right form.',
      'Construí una pila de avisos que se despliega sobre los renders de producto. El equipo puede redactar una convocatoria, destacarla en portada y llevar a los candidatos directamente al formulario.',
      [
        '次々と', '切り替わる', '製品のCGの上に、', 'お知らせの', 'カードを重ねて、', 'クリックで', '広げられるように',
        'しました。', 'スタジオの', 'メンバーが', '自分で', '募集記事を書き、', 'トップページに', '載せて、',
        '応募者を直接', 'フォームに案内できます。',
      ],
    ),
    credits: builtAtStudio,
    actions: [{ label: web, href: 'https://viernesdesign.com/' }],
    main: {
      src: 'viernes-studio-preview',
      video: 'viernes-studio',
      duration: '0:18',
      caption: phrasedCopy(
        'Homepage announcements and the product gallery.',
        'Los avisos de portada y la galería de productos.',
        ['トップページの', 'お知らせと', '製品ギャラリー。'],
      ),
    },
    extra: {
      src: 'viernes-home',
      mobile: {
        src: 'viernes-mobile',
        alt: copy(
          'The same circuit board in the mobile layout.',
          'La misma placa en la versión móvil.',
          'スマホ版で見る同じ回路基板。',
        ),
      },
      caption: phrasedCopy(
        'A circuit board fills the homepage. Product imagery by Viernes Studio.',
        'Una placa electrónica ocupa la portada. Imágenes de producto de Viernes Studio.',
        ['トップページいっぱいに', '広がる電子基板。', '製品画像は', 'Viernes Studioに', 'よるものです。'],
      ),
    },
  },
  amari,
  {
    slug: 'blaze',
    lastmod: '2026-12-14',
    name: 'BLAZE Prodstuff',
    year: 2026,
    category: copy('Events website', 'Web de eventos', 'イベント会社のサイト'),
    alt: copy(
      'Grey sofas in a concrete lounge by BLAZE Prodstuff',
      'Sofás grises en un salón de hormigón de BLAZE Prodstuff',
      'BLAZE Prodstuffが手がけたコンクリートのラウンジに並ぶグレーのソファ',
    ),
    focus: '48% 60%',
    intro: phrasedCopy(
      'For a Barcelona production studio, I built a website that works like a desktop. Each project opens in a window over photographs of the spaces BLAZE creates.',
      'Para este estudio de producción de Barcelona construí una web que funciona como un escritorio. Cada proyecto se abre en una ventana sobre las fotos de los espacios que crea BLAZE.',
      [
        'バルセロナの', 'イベント制作会社', 'BLAZEのために、', 'パソコンの', 'デスクトップのように', '使えるサイトを',
        '作りました。', 'BLAZEが', '手がけた空間の', '写真を背景に、', '案件ごとに', 'ウィンドウが', '開きます。',
      ],
    ),
    story: phrasedCopy(
      'The photographs came in very different shapes. I let each one keep its proportions inside the windows and built a distortion effect that blends one background into the next.',
      'Las fotos tenían formatos muy distintos. Hice que cada una conservara sus proporciones dentro de las ventanas y creé un efecto de distorsión para fundir una imagen de fondo con la siguiente.',
      [
        '写真の縦横比は', '一枚ごとに', '違います。', 'ウィンドウの中では', '元の比率を保ち、', '背景では', '写真が',
        'ゆがみながら', '次の一枚に', '溶け込むように', 'しました。',
      ],
    ),
    credits: phrasedCopy(
      'I developed the BLAZE Prodstuff site at Vila Subias.',
      'Desarrollé la web en Vila Subias para BLAZE Prodstuff.',
      ['Vila Subiasで', 'BLAZE Prodstuffの', 'サイト開発を', '担当しました。'],
    ),
    actions: [{ label: web, href: 'https://blaze-prodstuff.xyz/' }],
    main: {
      src: 'blaze-preview',
      video: 'blaze',
      duration: '0:16',
      caption: phrasedCopy(
        'The lounge comes into focus behind the project windows.',
        'El salón aparece detrás de las ventanas del archivo.',
        ['ラウンジの', '写真を背景に', '開くプロジェクトの', 'ウィンドウ。'],
      ),
    },
    extra: {
      src: 'blaze-page',
      mobile: {
        src: 'blaze-mobile',
        alt: copy(
          'The Cháriot catering service and its mobile photo carousel.',
          'El servicio de catering Cháriot y su carrusel de fotos en móvil.',
          'スマホ版のケータリングサービス「Cháriot」と写真のカルーセル。',
        ),
      },
      caption: phrasedCopy(
        'The catering page alongside the project archive.',
        'La página de catering junto al archivo de proyectos.',
        ['ケータリングの', 'ページと', '過去の案件一覧を', '並べて', '表示したところです。'],
      ),
    },
  },
  nicolau,
];

export const experiments: Project[] = [
  yomi,
  {
    slug: 'hook',
    lastmod: '2026-12-14',
    name: 'HOOK!',
    year: 2026,
    category: copy('Arcade simulator', 'Simulador de recreativa', 'クレーンゲームシミュレーター'),
    alt: copy(
      'A swinging red ring above an arcade prize surrounded by cups of ramen',
      'Una anilla roja sobre el gancho de una recreativa entre vasos de ramen',
      'カップ麺に囲まれた景品の上で揺れるクレーンゲームの赤いリング',
    ),
    focus: '40% 45%',
    intro: phrasedCopy(
      'How can two tries at a Japanese crane game land in the same place and only one win a prize? I built a simulator so I could rewind a miss and change one move.',
      '¿Por qué, si paras la grúa dos veces en el mismo sitio, solo consigues el premio una vez? Hice un simulador para rebobinar un intento fallido y cambiar un solo movimiento.',
      [
        'クレーンゲームで', 'アームを', '2回とも', '同じ位置に', '止めたのに、', '景品が取れたのは', '1回だけ。',
        'なぜでしょう？', '失敗したところまで', '巻き戻して、', '操作を', '一つだけ', '変えられる',
        'シミュレーターを作りました。',
      ],
    ),
    story: phrasedCopy(
      'In these two replays I held both buttons for exactly the same length of time. I just waited a little longer between them. That fraction of a second changed the angle of the swinging ring as it met the hook.',
      'En estas dos repeticiones mantuve pulsados los botones exactamente el mismo tiempo. Solo cambié la espera entre uno y otro. Esa fracción de segundo cambió el ángulo con el que la anilla llegó al gancho.',
      [
        'この二つの', 'リプレイを', '見比べてみてください。', 'どちらのボタンも、', '押していた', '時間は',
        '2回とも', '同じです。', '変えたのは', '次のボタンを', '押すまでの', '間だけ。', 'ほんの一瞬の差で、',
        '揺れるリングが', 'フックに当たる', '角度が変わりました。',
      ],
    ),
    credits: phrasedCopy(
      'A personal project. I modelled the swing from arcade footage and built the physics and replay tools for the browser.',
      'Proyecto personal. Estudié el balanceo en vídeos de recreativas y desarrollé la simulación física y el sistema de repeticiones para el navegador.',
      [
        '個人制作です。', 'ゲームセンターでの', 'プレイ映像をもとに', 'リングの揺れを', '再現し、', 'ブラウザで動く',
        '物理シミュレーションと', 'リプレイ機能を', '作りました。',
      ],
    ),
    actions: [
      {
        label: copy('Try the simulator', 'Probar el simulador', 'シミュレーターを試す'),
        href: 'https://hook-crane.pages.dev/',
      },
    ],
    youtube: ['x2Ydswnwa24'],
    main: {
      src: 'hook',
      video: 'hook',
      duration: '0:06',
      caption: phrasedCopy(
        'A successful catch at quarter speed.',
        'Una jugada ganadora a un cuarto de velocidad.',
        ['リングが', 'フックに掛かる', '瞬間を、', '通常の4分の1の', '速さで', '再生しています。'],
      ),
    },
    extra: {
      src: 'hook-comparison',
      video: 'hook-comparison',
      caption: phrasedCopy(
        'Left, a 0.350 s wait. Right, a 0.817 s wait. Both at half speed.',
        'A la izquierda, 0,350 s de espera. A la derecha, 0,817 s. Ambas a media velocidad.',
        [
          '次のボタンを', '押すまでの間は', '左が0.350秒、', '右が0.817秒。', 'どちらも', '半分の速さで',
          '再生しています。',
        ],
      ),
    },
  },
  {
    slug: 'sunshine-kart',
    lastmod: '2026-12-14',
    name: 'Sunshine Kart',
    year: 2026,
    category: copy('3D racing game', 'Juego de carreras 3D', '3Dレースゲーム'),
    alt: copy(
      'A red kart drifting through a bend by the sea',
      'Un kart rojo derrapa en una curva junto al mar',
      '海沿いのカーブをドリフトする赤いカート',
    ),
    focus: '50% 55%',
    intro: phrasedCopy(
      'I gave Gemini and Codex the same brief in Japanese for a kart racer you could play in a browser. For the second round, I let each one read the other’s code.',
      'Les pedí a Gemini y a Codex un juego de karts para el navegador. Les pasé las mismas instrucciones en japonés y, en la segunda ronda, dejé que cada uno leyera el código del otro.',
      [
        'Geminiと', 'Codexに', '「ブラウザで', '遊べる', 'カートレースを', '作ってほしい」と、', '同じ日本語の',
        '依頼文を', '送りました。', '2回目は、', 'お互いの', 'コードを', '読んでから', '作ってもらいました。',
      ],
    ),
    story: phrasedCopy(
      'I kept coming back to Sunshine Kart. As the turbo kicks in at the start, the camera pulls back and the field of view widens. You can feel the acceleration without looking at the speedometer.',
      'Me quedo con Sunshine Kart. Cuando entra el turbo en la salida, la cámara se aleja y se abre el campo de visión. Se nota el acelerón sin mirar el velocímetro.',
      [
        '何度も', '遊びたくなったのは', 'Sunshine Kartの', 'ほうでした。', 'スタートダッシュが', '決まると',
        'カメラが', '後ろに引いて、', '画角がぐっと', '広がります。', 'スピードメーターを', '見なくても、', '加速が',
        '伝わってきます。',
      ],
    ),
    credits: phrasedCopy(
      'I set the brief, directed the second round and tested both games. Gemini built Sunshine Kart and Codex built Sunset Kart.',
      'Planteé el reto, dirigí la segunda ronda y probé los dos juegos. Gemini creó Sunshine Kart y Codex, Sunset Kart.',
      [
        '僕が最初の', '依頼文を作り、', '2回目の', '進め方を決め、', '両方を', 'テストしました。',
        'Sunshine Kartを', '作ったのはGemini、', 'Sunset Kartを', '作ったのはCodexです。',
      ],
    ),
    actions: [
      {
        label: copy('Play Sunshine Kart', 'Jugar a Sunshine Kart', 'Sunshine Kartで遊ぶ'),
        href: 'https://sunshine-kart-gemini.pages.dev/',
      },
      {
        label: copy('Try Sunset Kart', 'Probar Sunset Kart', 'Sunset Kartを試す'),
        href: 'https://sunset-kart-codex.pages.dev/',
      },
    ],
    youtube: ['RuBZS8ltub4'],
    main: {
      src: 'sunshine-kart-preview',
      video: 'sunshine-kart',
      duration: '0:11',
      caption: phrasedCopy(
        'Sunshine Kart by Gemini. A rocket start, a drift and the dash across the bridge.',
        'Sunshine Kart, de Gemini. Salida con turbo, derrape y recta sobre el puente.',
        [
          'Geminiが作った', 'Sunshine Kart。', 'スタートダッシュを', '決め、', 'ドリフトで', 'カーブを抜けて',
          '橋を渡ります。',
        ],
      ),
    },
    extra: {
      src: 'sunset-kart-preview',
      video: 'sunset-kart',
      duration: '0:08',
      caption: phrasedCopy(
        'Sunset Kart by Codex. The final straight along the coast at sunset.',
        'Sunset Kart, de Codex. La última recta junto al mar al atardecer.',
        ['Codexが作った', 'Sunset Kart。', '夕暮れの', '海沿いを走る', '最終ストレートです。'],
      ),
    },
  },
  {
    slug: 'fuji-torii-shrine',
    lastmod: '2026-12-15',
    name: 'Fuji Torii Shrine',
    year: 2026,
    category: copy('3D simulation game', 'Juego de simulación 3D', '3Dシミュレーション'),
    alt: copy(
      'Concept art of a path of red gates leading towards Mount Fuji',
      'Ilustración conceptual de un camino de puertas rojas hacia el monte Fuji',
      '富士山に向かう参道に赤い鳥居が連なるコンセプトアート',
    ),
    focus: '50% 25%',
    intro: phrasedCopy(
      'You carve, paint and place torii gates to rebuild a shrine at the foot of Mount Fuji. My first version looked like the trees, buildings and characters came from three different games.',
      'Tallas, pintas y colocas puertas torii para reconstruir un santuario al pie del monte Fuji. En mi primera versión parecía que los árboles, las casas y los personajes venían de tres juegos distintos.',
      [
        '木を削り、', '色を塗って', '鳥居を建て、', '富士山の麓の', '神社を再建する', 'ゲームです。', '最初の',
        'バージョンでは、', '木も建物も', '登場人物も、', 'まるで別々の', 'ゲームから', '持ってきたようでした。',
      ],
    ),
    story: phrasedCopy(
      'I made four reference sheets with Nano Banana and gave them to Pillowfort. Then I added a model viewer inside the game. Seeing all five gate designs together made it easy to spot which ones needed another pass.',
      'Preparé cuatro referencias visuales con Nano Banana y se las di a Pillowfort. Después añadí un visor de modelos dentro del juego. Al ver los cinco diseños de torii juntos, saltaba a la vista cuáles había que retocar.',
      [
        'Nano Bananaで', '作った4枚の', '設定画を', 'Pillowfortに渡し、', 'ゲーム内に', '3Dモデルを',
        '見比べる機能を', '追加しました。', '5種類の鳥居を', '並べてみると、', 'どれを', '手直しすればいいか',
        '一目でわかりました。',
      ],
    ),
    credits: phrasedCopy(
      'I made this game with Google Labs Pillowfort. I asked for changes to the artwork and checked each one as I played.',
      'Hice el juego con Pillowfort, de Google Labs. Cada vez que pedía un cambio en el diseño, volvía a jugar para ver cómo quedaba.',
      [
        'Google Labsの', 'Pillowfortを使った', '個人制作です。', '見た目の修正を', '指示し、', 'その都度',
        'プレイしながら', '仕上がりを', '確認しました。',
      ],
    ),
    actions: [
      { label: play, href: 'https://labs.google.com/pillowfort/title/23bd1c5f-ac7d-462e-b7c9-d6492247c263' },
    ],
    youtube: ['iMZlW12b6QY', 'vYRomOwfCvI', 'JFRCjivlUro'],
    main: {
      src: 'fuji-torii-shrine-preview',
      video: 'fuji-torii-shrine',
      duration: '0:07',
      caption: phrasedCopy(
        'In the game, villagers carry a torii up the path at sunset.',
        'En el juego, los aldeanos transportan un torii al atardecer.',
        ['夕暮れの参道を', '村人たちが', '鳥居を担いで', '上っていく', 'ゲーム内の場面です。'],
      ),
    },
    extra: {
      src: 'fuji-sheet',
      caption: phrasedCopy(
        'One of four visual references. The workshop, tools and props.',
        'Una de las cuatro referencias visuales con el taller, las herramientas y los objetos.',
        ['4枚の設定画のうち、', '工房と道具、', '小物を描いた', '一枚です。'],
      ),
    },
  },
  {
    slug: 'magaruneko',
    lastmod: '2026-12-14',
    name: 'Magaruneko',
    year: 2026,
    category: copy('Arcade game', 'Juego arcade', 'アーケードゲーム'),
    alt: copy(
      'A cream-coloured cat turning on a neon grid',
      'Un gato de color crema gira sobre una cuadrícula de neón',
      'ネオンの格子の上で方向を変えるクリーム色の猫',
    ),
    focus: '46% 57%',
    intro: phrasedCopy(
      'A cat that gets longer with every strawberry. I set myself one rule for this take on Snake. Even if something broke, I couldn’t fix a single line of code by hand.',
      'Un gato que se alarga con cada fresa. Para esta versión de Snake me puse una regla. Aunque algo fallara, no podía arreglar ni una línea de código a mano.',
      [
        'イチゴを', '食べるたびに', '体が伸びる猫。', '定番の', 'ヘビゲームを', 'アレンジするに', 'あたって、',
        '一つだけ', 'ルールを', '決めました。', '何が壊れても、', '自分の手では', 'コードを一行も', '直さないことです。',
      ],
    ),
    story: phrasedCopy(
      'I had to describe what eating a strawberry should feel like. You can follow the little bulge as it travels down the cat’s body and feel it through the controller. I added a replay camera to get close enough to see it.',
      'Tuve que explicar cómo quería que se sintiera cada bocado. Puedes seguir el bultito de la fresa mientras recorre el cuerpo del gato y sentirlo en el mando. Añadí una cámara de repetición para verlo de cerca.',
      [
        '猫が', 'イチゴを', '食べる瞬間に', 'どんな手応えが', 'ほしいか、', '言葉で', '伝える必要が', 'ありました。',
        '飲み込んだ', 'イチゴの', '小さな膨らみが', '体を伝っていく', '様子は、', '目で追えるだけでなく、',
        'コントローラーの', '振動でも', '感じられます。', '間近で', '見られるように、', 'リプレイ用の', 'カメラも',
        '追加しました。',
      ],
    ),
    credits: phrasedCopy(
      'I directed and playtested the game with AI coding tools. I documented the process in Japanese.',
      'Dirigí y probé el juego con herramientas de programación asistida por IA. Documenté el proceso en japonés.',
      [
        'AIコーディングツールに', '指示を出し、', '実際に遊びながら', 'ゲームを', '仕上げました。', '制作の過程を',
        '日本語で', '記録しています。',
      ],
    ),
    actions: [{ label: play, href: 'https://magaruneko.pages.dev/' }],
    youtube: ['jbkArYPpPJI'],
    main: {
      src: 'magaruneko-preview',
      video: 'magaruneko',
      duration: '0:08',
      caption: phrasedCopy(
        'The replay camera follows the cat in for a close-up.',
        'La cámara de repetición se acerca al gato.',
        ['リプレイ用の', 'カメラが', '猫を追いかけ、', 'ぐっと近づきます。'],
      ),
    },
    extra: {
      src: 'magaruneko-play',
      caption: phrasedCopy(
        'An earlier test of the eating animation.',
        'Una prueba anterior de la animación al comer.',
        ['イチゴを食べる', 'アニメーションを', '試していた頃の', '画面です。'],
      ),
    },
  },
];
