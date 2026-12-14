export const emotions = [
  {
    id: 'alegria', name: 'Alegría', color: '#ffcc32',
    description: 'A veces la alegría se nota en las ganas de hacer cosas. Otras veces se parece más a estar a gusto donde estás.',
    prompt: '¿Qué momento de hoy te gustaría repetir?',
  },
  {
    id: 'sorpresa', name: 'Sorpresa', color: '#ff9cbe',
    description: 'La sorpresa aparece cuando algo se sale de lo que esperabas. Puede ser agradable, desconcertante o las dos cosas a la vez.',
    prompt: '¿Qué esperabas que pasara y qué pasó al final?',
  },
  {
    id: 'miedo', name: 'Miedo', color: '#b19af2',
    description: 'Puedes sentir miedo ante algo que está pasando o al imaginar lo que podría pasar. A veces se nota como inquietud.',
    prompt: '¿Qué te ayudaría a sentir más seguridad ahora?',
  },
  {
    id: 'tristeza', name: 'Tristeza', color: '#739ef5',
    description: 'La tristeza puede acompañar a una pérdida, a una decepción o al simple hecho de echar de menos a alguien.',
    prompt: '¿Qué echas de menos en este momento?',
  },
  {
    id: 'ira', name: 'Ira', color: '#ff644b',
    description: 'La ira puede ir desde una pequeña molestia hasta un enfado intenso. A veces señala algo que te parece injusto.',
    prompt: 'Si pudieras cambiar una cosa de lo que ha pasado, ¿cuál sería?',
  },
  {
    id: 'anticipacion', name: 'Anticipación', color: '#ffa54a',
    description: 'Al pensar en algo que está por venir puedes sentir ilusión y a la vez cierta inquietud. Las dos caben en la anticipación.',
    prompt: '¿Qué parte de lo que viene ocupa más espacio en tu cabeza?',
  },
  {
    id: 'confianza', name: 'Confianza', color: '#a6ce58',
    description: 'La confianza se puede notar en una decisión pequeña, en lo que te ves capaz de hacer o en la tranquilidad de contar con alguien.',
    prompt: '¿En qué te has apoyado para tomar una decisión reciente?',
  },
  {
    id: 'asco', name: 'Asco', color: '#4eb9a2',
    description: 'El asco es una sensación de rechazo. Puede aparecer ante un olor, una textura o algo que te resulta desagradable.',
    prompt: '¿Has sentido ganas de apartarte de algo hoy?',
  },
] as const;

export type Emotion = (typeof emotions)[number];
export type EmotionId = Emotion['id'];
