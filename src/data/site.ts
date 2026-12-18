export const languages = ['en', 'es', 'ja'] as const;
export type Language = (typeof languages)[number];
export type Copy = Record<Language, string> & { jaPhrases?: string[][] };
export const copy = (en: string, es: string, ja: string): Copy => ({ en, es, ja });

// Each array is one paragraph. Only the typeset page needs the Japanese break points.
export const phrasedCopy = (en: string, es: string, ...jaPhrases: string[][]): Copy => ({
  en, es, ja: jaPhrases.map(parts => parts.join('')).join('\n\n'), jaPhrases,
});
export const languageNames = copy('English', 'Español', '日本語');
export const home = (lang: Language) => (lang === 'en' ? '/' : '/' + lang + '/');
export const workPath = (lang: Language, slug: string) => home(lang) + 'work/' + slug + '/';
export const ordinal = (n: number) => String(n).padStart(2, '0');

export const mail = 'francesc@vilasubias.studio';
export const cv = 'https://cv.fvila.dev/';
export const youtube = 'https://www.youtube.com/channel/UCHgjbN8DD3U5-UGW6RLG8sQ';
export const social = [
  ['YouTube', youtube],
  ['GitHub', 'https://github.com/quecot/'],
  ['LinkedIn', 'https://www.linkedin.com/in/francesc-vila-full-stack-engineer/'],
];

// Keep Japanese phrases together on the homepage. Metadata and search use plain text.
export const introJa = [
  '日本を拠点に', '活動する', 'ジェネラリストです。', 'ウェブサイトや', '業務ツールを',
  'フルスタックで', '開発し、', '試作には', 'AIを使っています。',
];

export const ui = {
  title: copy(
    'Francesc Vila Subias · Digital generalist',
    'Francesc Vila Subias · Generalista digital',
    'Francesc Vila Subias｜日本を拠点に活動するジェネラリスト',
  ),
  intro: copy(
    'I’m a digital generalist based in Japan. I build websites and tools across the full stack and use AI to prototype ideas.',
    'Soy generalista digital y vivo en Japón. Combino desarrollo full-stack e IA para crear webs y herramientas a medida.',
    introJa.join(''),
  ),
  skip: copy('Skip to content', 'Saltar al contenido', '本文へ移動'),
  nav: copy('Main navigation', 'Navegación principal', 'メインメニュー'),
  work: copy('Work', 'Proyectos', '実績'),
  about: copy('About', 'Sobre mí', '自己紹介'),
  cv: copy('View CV', 'Ver CV en inglés', '経歴を見る（英語）'),
  contact: copy('Contact', 'Contacto', '連絡先'),
  place: copy('Aichi, Japan', 'Aichi, Japón', '愛知県'),
  placeMap: copy('Aichi, Japan · Open in Google Maps', 'Aichi, Japón · Abrir en Google Maps', '愛知県をGoogle マップで開く'),
  language: copy('Language', 'Idioma', '言語'),
  collection: copy('Selected work', 'Proyectos destacados', '主な制作実績'),
  experiments: copy('Recent experiments', 'Experimentos recientes', '最近の実験'),
  selectExperiment: copy('Select an experiment', 'Elige un experimento', '実験を選ぶ'),
  nextExperiment: copy('Next experiment', 'Siguiente experimento', '次の実験'),
  layout: copy('Project view', 'Vista de proyectos', '表示形式'),
  gallery: copy('Gallery', 'Galería', 'ギャラリー'),
  grid: copy('Grid', 'Cuadrícula', 'グリッド'),
  list: copy('List', 'Lista', 'リスト'),
  previous: copy('Previous project', 'Proyecto anterior', '前のプロジェクト'),
  next: copy('Next project', 'Siguiente proyecto', '次のプロジェクト'),
  select: copy('Select a project', 'Elige un proyecto', 'プロジェクトを選ぶ'),
  back: copy('All projects', 'Todos los proyectos', '制作実績一覧'),
  open: copy('View project', 'Ver proyecto', '詳細を見る'),
  play: copy('Play clip', 'Reproducir vídeo', '動画を再生'),
  loadingVideo: copy('Loading video', 'Cargando vídeo', '動画を読み込んでいます'),
  videoError: copy('Couldn’t load the video.', 'No se pudo cargar el vídeo.', '動画を読み込めませんでした。'),
  retryVideo: copy('Retry', 'Reintentar', '再試行'),
  pause: copy('Pause video', 'Pausar vídeo', '動画を一時停止'),
  unmute: copy('Turn sound on', 'Activar sonido', '音声をオンにする'),
  mute: copy('Mute', 'Silenciar', 'ミュートする'),
  seek: copy('Seek', 'Posición del vídeo', '再生位置'),
  fullscreen: copy('Full screen', 'Pantalla completa', '全画面表示'),
  exitFullscreen: copy('Exit full screen', 'Salir de pantalla completa', '全画面表示を終了'),
  pauseGallery: copy('Pause gallery previews', 'Pausar vídeos de la galería', 'ギャラリーのプレビューを一時停止'),
  resumeGallery: copy('Play gallery previews', 'Reproducir vídeos de la galería', 'ギャラリーのプレビューを再生'),
  close: copy('Close video', 'Cerrar vídeo', '動画を閉じる'),
  top: copy('Back to top', 'Volver arriba', 'ページ上部へ'),
  emailCopy: copy('Copy email address', 'Copiar correo', 'メールアドレスをコピー'),
  copied: copy('Copied!', '¡Copiado!', 'コピーしました'),
  emailError: copy(
    'Select the address to copy it',
    'Selecciona la dirección para copiarla',
    'メールアドレスを選択してコピーしてください',
  ),
  credits: copy('Credits', 'Créditos', '制作・担当'),
  write: copy('Get in touch', 'Escríbeme', 'お問い合わせ'),
  home: copy('Home', 'Inicio', 'ホーム'),
  social: copy('CV and social profiles', 'CV y redes', '経歴とSNS'),
};
