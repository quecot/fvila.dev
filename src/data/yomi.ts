import type { Project } from './projects';
import { copy, phrasedCopy } from './site';

export const yomi: Project = {
  slug: 'yomi',
  lastmod: '2026-12-18',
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
    'Once I had furigana working, I tried it the other way round. For songs in English, Spanish and Catalan, Yomi spells out the sounds in katakana. Above “Sing with me” you’ll see “シング ウィズ ミー”.\n\nTap a line to hear it again, or tap beside it to switch views. You can hide the lyrics and watch the train. As the song moves from spring to summer, the cherry blossoms give way to green leaves.',
    'Una vez que funcionaba el furigana, probé a hacerlo al revés. Para las canciones en inglés, español y catalán, Yomi escribe la pronunciación en katakana. Encima de «Sing with me» aparece «シング ウィズ ミー».\n\nSi tocas un verso, vuelves a escucharlo. Si tocas al lado, cambias de vista. Puedes dejar solo el tren y ver cómo cambia el paisaje con la letra, de los cerezos en flor al verde del verano.',
    [
      '日本語の歌詞に', 'ふりがなを', '付けられたので、', '今度は逆に、', '英語やスペイン語、', 'カタルーニャ語の',
      '歌詞にも', 'カタカナで', '読み方を', '付けてみました。', '例えば、', '「Sing with me」の', '上には', '「シング ウィズ ミー」と', '表示されます。',
    ],
    [
      '歌詞をタップすると、', 'その行から', 'もう一度聴けます。', '余白をタップして', '表示を切り替えると、',
      '電車が走る景色だけを', '楽しめます。', '歌の中で', '春から夏に移ると、', '満開の桜が', '葉桜になります。',
    ],
  ),
  credits: phrasedCopy(
    'I built a web app you can host yourself and an extension for Spotify on Mac. I used Lyria 4 for the music and vocals in the demo.',
    'Desarrollé una aplicación web que puedes alojar tú mismo y una extensión para Spotify en Mac. Para la música y la voz de la demo usé Lyria 4.',
    [
      '自分でホストできる', 'ウェブアプリと、', 'Mac版Spotifyの', '拡張機能を', '作りました。',
      'デモ曲の伴奏と', '歌声には', 'Lyria 4を', '使っています。',
    ],
  ),
  actions: [{
    label: copy('View on GitHub', 'Ver en GitHub', 'GitHubで見る'),
    href: 'https://github.com/quecot/yomi#readme-ov-file',
  }],
  main: {
    src: 'yomi-spring',
    video: 'yomi',
    hasAudio: true,
    duration: '0:24',
    caption: phrasedCopy(
      'Turn on the sound to hear the chorus of “Spring Express” in four languages.',
      'Activa el sonido para escuchar el estribillo de «Spring Express» en cuatro idiomas.',
      ['音をオンにすると、', '「Spring Express」の', 'サビを', '4か国語で', '聴けます。'],
    ),
  },
  extra: {
    src: 'yomi-seasons',
    caption: phrasedCopy(
      'The same stretch of track in spring, summer, autumn and winter.',
      'El mismo tramo de vía en primavera, verano, otoño e invierno.',
      ['同じ線路から', '見える、', '春夏秋冬の景色。'],
    ),
  },
};
