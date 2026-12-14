export const productionOrigin = 'https://www.fvila.dev';
export const previewOrigin = 'https://francesc-vila-portfolio-preview.francescvilasubias.workers.dev';

export const contentSignal = (origin?: string) =>
  `search=${origin === productionOrigin ? 'yes' : 'no'}, ai-input=yes, ai-train=no`;
