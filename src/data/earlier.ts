import { copy, phrasedCopy } from './site';
import { productionOrigin } from './publication';

export const snakeSite = 'https://snake.fvila.dev/';
export const snakePreview = 'https://snake-fvila-preview.francescvilasubias.workers.dev/';
export function earlierLink(href: string, site?: URL) {
  return href === snakeSite && site?.origin !== productionOrigin ? snakePreview : href;
}

export const earlierTitle = copy('Earlier projects', 'Proyectos anteriores', '過去のプロジェクト');

export const earlier = [
  {
    name: 'Procedural Snake',
    href: snakeSite,
    description: phrasedCopy(
      'Guide a snake and see how each joint follows the one ahead.',
      'Guía a la serpiente y observa cómo se mueve cada articulación.',
      ['ヘビを動かして、', '関節が順に', '曲がる様子を', '観察できます。'],
    ),
  },
  {
    name: 'Emociones TAC',
    href: 'https://emociones-tac.francescvilasubias.workers.dev/',
    description: phrasedCopy(
      'A questionnaire to help you describe how you feel.',
      'Un cuestionario para poner en palabras cómo te sientes.',
      ['今の気持ちを', '言葉にするための', 'アンケートです。'],
    ),
  },
  {
    name: 'Sudoku Solver',
    href: 'https://sudoku.fvila.dev/',
    description: phrasedCopy(
      'Watch a solver try numbers and retrace its steps.',
      'Observa cómo el algoritmo prueba números y vuelve sobre sus pasos.',
      ['数字を試し、', '行き詰まると', '前に戻って', '数独を解く様子が', '見られます。'],
    ),
  },
  {
    name: 'Minqda',
    href: 'https://minqda.fvila.dev/',
    description: phrasedCopy(
      'Highlight interview passages and compare themes in your browser.',
      'Marca fragmentos de entrevistas y compara temas en tu navegador.',
      ['ブラウザで', 'インタビューの', '一節に', 'コードを付け、', 'テーマごとに', '比較できます。'],
    ),
  },
  {
    name: 'EdgeDB Graph',
    href: 'https://edgedb-graph.francescvilasubias.workers.dev/',
    description: phrasedCopy(
      'Plot a function and compare it with curves of a similar shape.',
      'Dibuja una función y compárala con curvas de forma similar.',
      ['関数のグラフを', '描き、', '形の似た曲線と', '比べられます。'],
    ),
  },
];
