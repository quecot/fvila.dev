import { copy, type Copy } from './site';

export const portraitAlt = copy(
  'Francesc Vila’s name and black-and-white portrait on a dark background.',
  'Nombre y retrato en blanco y negro de Francesc Vila sobre fondo oscuro.',
  '黒い背景にFrancesc Vilaの名前とモノクロのポートレート。',
);

// Compact social previews. The page description still comes from each project's introduction.
export const socialText: Record<string, Copy> = {
  'vila-subias': copy(
    'I built our studio website and the editor we use to publish projects from Barcelona and Aichi.',
    'Desarrollé la web de nuestro estudio y el editor que usamos para publicar proyectos desde Barcelona y Aichi.',
    'バルセロナと愛知のどちらからでも制作実績を公開できるよう、スタジオのサイトと編集ツールを開発しました。',
  ),
  'salmon-visuals': copy(
    'I built a custom video player for Salmøn Visuals. Press pause to see previews of the previous and next films.',
    'Desarrollé un reproductor a medida para Salmøn Visuals. Al darle a pausa aparecen avances del proyecto anterior y del siguiente.',
    'Salmøn Visuals専用の動画プレーヤーを作りました。一時停止すると、前後の作品のプレビューが表示されます。',
  ),
  'colors-co': copy(
    'A print shop where you can choose from 10,000 colours and order a print with your name on it.',
    'Elige entre 10.000 colores y encarga una lámina personalizada con tu nombre.',
    '1万色から好きな色を選び、自分の名前を入れた一枚を注文できるオンラインショップです。',
  ),
  'adria-ruval': copy(
    'A portfolio of Adrià’s portraits and films, showing which ones he directed or edited.',
    'Un portfolio para explorar los retratos de Adrià y ver qué vídeos ha dirigido o montado.',
    'Adriàのポートレートと映像作品を、監督や編集などの担当ごとに見て回れるサイトです。',
  ),
  'viernes-studio': copy(
    'A website for a Barcelona design studio that gives each product the full screen.',
    'En la web de este estudio de diseño de Barcelona, cada producto ocupa toda la pantalla.',
    'バルセロナのデザインスタジオ、Viernesの製品を画面いっぱいに見せるサイトです。',
  ),
  'amari-kogyo': copy(
    'I redesigned the Japanese website for an Aichi company that maintains overhead cranes in steel mills.',
    'Rediseñé en japonés la web de una empresa de Aichi que mantiene los puentes grúa de las acerías.',
    '愛知県で製鋼所の天井クレーンを整備する甘利工業のウェブサイトをリニューアルしました。',
  ),
  'blaze': copy(
    'A website that works like a desktop. Each project opens in a window over a photo of the space BLAZE created.',
    'La web funciona como un escritorio. Cada proyecto se abre en una ventana sobre una foto del espacio que creó BLAZE.',
    'パソコンのデスクトップのように、BLAZEが手がけた空間の写真の上に作品ごとのウィンドウが開きます。',
  ),
  'nicolau-alvarez': copy(
    'An archive that puts Nicolau Alvarez’s fashion photography and films on the same screen.',
    'Un archivo que reúne las fotos y los vídeos de Nicolau Alvarez para marcas de moda en una misma pantalla.',
    'Nicolau Alvarezがファッションブランドのために撮った写真と映像を、一つの画面で見られるアーカイブです。',
  ),
  'yomi': copy(
    'Sing along on Spotify with furigana above the kanji and a little train that follows the seasons in the lyrics.',
    'Sigue las canciones de Spotify con la pronunciación sobre cada kanji y un tren que cambia de paisaje al ritmo de la letra.',
    'Spotifyで聴いている曲の歌詞にふりがなを付けるアプリ。歌詞に合わせて、電車が走る景色の季節も変わります。',
  ),
  'hook': copy(
    'A claw machine simulator where you can rewind a miss, change one move and compare the two attempts.',
    'Un simulador de máquinas de gancho donde puedes volver atrás, cambiar un movimiento y comparar los dos intentos.',
    'クレーンゲームで失敗したところまで巻き戻し、操作を一つだけ変えて結果を比べられるシミュレーターです。',
  ),
  'sunshine-kart': copy(
    'I gave Gemini and Codex the same kart game brief in Japanese, then let each read the other’s code.',
    'Pedí a Gemini y a Codex el mismo juego de karts en japonés. Después, cada uno pudo leer el código del otro.',
    'GeminiとCodexに同じ日本語の指示でカートゲームを作ってもらい、次にお互いのコードを読んでもらいました。',
  ),
  'fuji-torii-shrine': copy(
    'Carve, paint and place torii gates to rebuild a shrine at the foot of Mount Fuji.',
    'Un juego donde tallas, pintas y colocas puertas torii para reconstruir un santuario al pie del monte Fuji.',
    '木を削り、色を塗って鳥居を建て、富士山の麓の神社を再建するゲームです。',
  ),
  'magaruneko': copy(
    'A take on Snake where a cat grows longer with every strawberry. I made it without editing any code by hand.',
    'Una versión de Snake en la que un gato se alarga al comer fresas. La hice sin editar el código a mano.',
    'イチゴを食べるたびに猫の体が伸びるゲームです。コードは一行も手で直さずに作りました。',
  ),
};
