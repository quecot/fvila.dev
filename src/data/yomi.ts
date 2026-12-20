import type { Project } from './projects';
import { copy, phrasedCopy } from './site';

export const yomi: Project = {
  slug: 'yomi',
  lastmod: '2026-12-20',
  name: 'Yomi',
  year: 2026,
  category: copy('Lyrics for Spotify', 'Letras para Spotify', 'Spotifyの歌詞アプリ'),
  focus: '50% 50%',
  alt: copy(
    'A miniature train circles a record beside two phones showing Yomi’s lyrics and a sunset over Mount Fuji.',
    'Un tren en miniatura rodea un vinilo junto a dos móviles con la letra de una canción y un atardecer en el monte Fuji.',
    'レコードの周りを走る小さな電車と、歌詞と夕暮れの富士山をそれぞれ映した2台のスマホ。',
  ),
  intro: phrasedCopy(
    'I kept pausing Spotify to look up kanji. I made Yomi to show the reading above each one so I could keep singing.',
    'Cada vez que no sabía leer un kanji, paraba Spotify para buscarlo. Con Yomi veo la pronunciación justo encima y puedo seguir cantando.',
    [
      '日本語の歌を', '歌っていると、', '読めない漢字が', '出てくるたびに', '曲を止めていました。',
      'そこで、', 'Spotifyで', '聴いている曲の', '歌詞に', 'ふりがなを付ける', '「Yomi」を', '作りました。',
    ],
  ),
  story: phrasedCopy(
    'For Japanese speakers learning other languages, I did it the other way round. Yomi spells out English, Spanish and Catalan lyrics in katakana. Above “Sing with me” you’ll see “シング ウィズ ミー”, even in the middle of a Japanese verse.',
    'Para los japoneses que quieren aprender otros idiomas, lo hice al revés. Yomi escribe en katakana cómo suenan las letras en inglés, castellano y catalán. Encima de «Sing with me» aparece «シング ウィズ ミー», incluso en mitad de un verso en japonés.',
    [
      '外国語を学ぶ', '日本人のために、', '今度は逆のことを', 'してみました。', '英語やスペイン語、', 'カタルーニャ語の',
      '歌詞に', 'カタカナで', '読み方を付けています。', '日本語の歌詞の途中でも、', '「Sing with me」の上には', '「シング ウィズ ミー」と', '表示されます。',
    ],
  ),
  credits: phrasedCopy(
    'I built a PWA you can host yourself. I used Lyria 4 for the music and vocals in “Spring Express”.',
    'Desarrollé una PWA que puedes alojar tú mismo. Para la música y la voz de «Spring Express» usé Lyria 4.',
    ['自分でホストできる', 'PWAを作りました。', '「Spring Express」の', '伴奏と歌声には', 'Lyria 4を使いました。'],
  ),
  actions: [{
    label: copy('View on GitHub', 'Ver en GitHub', 'GitHubで見る'),
    href: 'https://github.com/quecot/yomi#readme-ov-file',
  }],
  main: {
    src: 'yomi-season-cues',
    video: 'yomi-season-cues',
    hasAudio: true,
    duration: '0:13',
    caption: phrasedCopy(
      'Summer arrives the moment 夏 lights up.',
      'El verano llega justo cuando se ilumina 夏.',
      ['歌詞の「夏」が', '光ると、', '車窓の景色も', '夏に変わります。'],
    ),
  },
  spreads: [
    {
      figures: [
        {
          src: 'yomi-readings',
          alt: copy(
            'Furigana above 日本語で歌う二人, two riders on a tandem and シング ウィズ ミー above “Sing with me”.',
            'Furigana sobre 日本語で歌う二人, dos personas en tándem y シング ウィズ ミー sobre «Sing with me».',
            '「日本語で歌う二人」の上にふりがな、下に二人乗りの自転車。「Sing with me」には「シング ウィズ ミー」とある。',
          ),
          caption: phrasedCopy(
            '二人 means “two people”. I added the reading ふたり and gave them a tandem.',
            '二人 se lee ふたり y significa «dos personas». Lo del tándem fue por gusto.',
            ['「二人」に', '「ふたり」と', 'ふりがなを付けたら、', '二人乗りの自転車も', '走らせたくなりました。'],
          ),
        },
        {
          src: 'yomi-words',
          video: 'yomi-words',
          hasAudio: true,
          duration: '0:17',
          caption: phrasedCopy(
            'Turn on the sound to hear the chorus of “Spring Express” in four languages.',
            'Activa el sonido para escuchar el estribillo de «Spring Express» en cuatro idiomas.',
            ['音をオンにして、', '4か国語で歌う', '「Spring Express」の', 'サビをどうぞ。'],
          ),
        },
        {
          src: 'yomi-illustrations',
          alt: copy(
            'A star on a skateboard, a cat, a boombox, a frog in an umbrella, a cat dreaming of fish and a sleeping moon, each with its Japanese word and reading.',
            'Una estrella en monopatín, un gato, una radio, una rana en un paraguas, un gato soñando con un pez y una luna dormida, con su palabra y lectura en japonés.',
            'スケートボードに乗った星、猫、ラジカセ、傘に乗ったカエル、魚の夢を見る猫、眠る月。それぞれの下に漢字とふりがな。',
          ),
          caption: phrasedCopy(
            'The lyrics light up word by word. Turn on animations and a star skates past when you sing 星.',
            'La letra se ilumina palabra a palabra. Con los efectos activados, al cantar 星 pasa una estrella en monopatín.',
            ['歌に合わせて', '言葉が光ります。', 'アニメーションをオンにすると、', '「星」のところで', '星がスケートボードに乗って', '通り過ぎます。'],
          ),
        },
      ],
      after: phrasedCopy(
        'Tap a line to hear it again, or tap beside it to switch views. Hide the lyrics and you’ll see the train I drew for instrumental tracks. Drag it back a little to catch the chorus again.',
        'Si tocas un verso, vuelves a escucharlo. Si tocas al lado, cambias de vista. Puedes dejar solo el tren que dibujé para las canciones instrumentales y arrastrarlo hacia atrás para repetir el estribillo.',
        ['歌詞をタップすると、', 'その行から', 'もう一度聴けます。', '余白をタップして', '歌詞を隠すと、', '歌のない曲のために', '描いた電車が走ります。', 'サビをもう一度聴くなら、', '電車を指で', '少し戻します。'],
      ),
    },
    {
      figures: [
        {
          src: 'yomi-scrub',
          video: 'yomi-scrub',
          hasAudio: true,
          duration: '0:10',
          caption: phrasedCopy(
            'The train doubles as a playback slider.',
            'El tren también hace de barra de progreso.',
            ['電車がそのまま', '再生バーになります。'],
          ),
        },
        {
          src: 'yomi-passengers',
          alt: copy(
            'Six train windows frame a koala in a spacesuit, a chick with dango, a panda with a camera, a fox, a golden kappa and a bat in headphones.',
            'Seis ventanillas con un koala astronauta, un pollito con dango, un panda fotógrafo, un zorro, un kappa dorado y un murciélago con auriculares.',
            '電車の窓から顔を出す宇宙服のコアラ、団子を持つひよこ、カメラを持つパンダ、キツネ、金色のカッパ、ヘッドホンをしたコウモリ。',
          ),
          caption: phrasedCopy(
            '30 passengers, 160 looks and one golden kappa.',
            '30 pasajeros, 160 diseños y un kappa dorado.',
            ['乗客は30人。', '装いは160種類。', '中には金色のカッパも。'],
          ),
        },
      ],
      after: phrasedCopy(
        'The first time you meet a passenger, you get a ticket in your passport. It tells you the date and which song you were listening to. A new outfit earns another ticket.',
        'La primera vez que te cruzas con un pasajero, se guarda un billete en tu pasaporte con la fecha y la canción que sonaba. Si vuelve con otro atuendo, te llevas otro billete.',
        ['初めて会う乗客がいると、', 'パスポートに', '切符が1枚加わります。', '切符には、', '出会った日と', 'そのとき聴いていた曲の名前が', '入ります。', '同じ乗客でも', '装いが違えば、', 'もう1枚。'],
      ),
    },
  ],
  extra: {
    src: 'yomi-passport',
    video: 'yomi-passport',
    hasAudio: true,
    duration: '0:14',
    caption: phrasedCopy(
      'The chick with a skewer of dango only rides during cherry blossom season.',
      'El pollito con la brocheta de dango solo sube al tren cuando florecen los cerezos.',
      ['お団子を持った', 'ひよこが', '電車に乗るのは、', '桜の季節だけです。'],
    ),
  },
};
