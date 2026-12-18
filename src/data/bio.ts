import { youtube, type Language } from './site';

type Paragraph = (string | { label: string; href: string })[];

export const lead: Record<Language, string[]> = {
  en: ['I can build', 'a website', 'from a rough idea', 'or a finished design.'],
  es: ['Desarrollo webs', 'a partir de una idea', 'o de un diseño final.'],
  ja: ['大まかな', 'アイデアや', '完成した', 'デザインを', 'もとに、', 'ウェブサイトを', '作っています。'],
};

const channel = { label: 'フラン太郎', href: youtube };
export const experimentIntro: Record<Language, Paragraph> = {
  en: ['I build small apps and browser games with AI agents. I document the games in Japanese on my YouTube channel, ', channel, '.'],
  es: ['Hago pequeñas aplicaciones y juegos de navegador con agentes de IA. En mi canal de YouTube, ', channel, ', cuento en japonés cómo hago los juegos.'],
  ja: ['最近は', 'AIエージェントと', '一緒に', '小さなアプリや', 'ブラウザゲームを', '作っています。', 'ゲームの制作過程は', 'YouTubeチャンネル', '「', channel, '」で', '紹介しています。'],
};

export const biography: Record<Language, Paragraph[]> = {
  en: [
    [lead.en.join(' ')],
    ['Sometimes my job is figuring out how a photo should move under your thumb. Sometimes it’s building the editor someone will use to replace it.'],
    ['In my spare time, I’ve built tools for studying Japanese, comparing colours and analysing interviews, among other things.'],
    [
      'I also run ',
      { label: 'Vila Subias', href: 'https://vilasubias.studio/en/' },
      ' with my brother Josep, a designer based in Barcelona.',
    ],
  ],
  es: [
    [lead.es.join(' ')],
    ['A veces acabo trabajando en cómo se mueve una foto al deslizar el dedo. Otras, en el editor que alguien usará para cambiarla.'],
    ['En mi tiempo libre he creado herramientas para estudiar japonés, comparar colores y analizar entrevistas, entre otras cosas.'],
    [
      'También llevo ',
      { label: 'Vila Subias', href: 'https://vilasubias.studio/es/' },
      ' con mi hermano Josep, diseñador en Barcelona.',
    ],
  ],
  ja: [
    [lead.ja.join('')],
    [
      '写真を指で', 'スワイプしたときの', '動きを調整する', '日もあれば、',
      'その写真を', 'お客さまが自分で', '差し替えられるように、', '編集ツールを', 'つくる日もあります。',
    ],
    ['空いた時間には、', '日本語の勉強や', '色の比較、', 'インタビューの', '分析などに', '使えるツールも', '作ってきました。'],
    [
      'バルセロナで', 'デザイナーを', 'している', 'Josepと兄弟で、',
      { label: 'Vila Subias', href: 'https://vilasubias.studio/ja/' },
      'というスタジオも', '運営しています。',
    ],
  ],
};
