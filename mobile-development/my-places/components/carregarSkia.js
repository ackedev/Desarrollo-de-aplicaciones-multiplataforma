import ImatgeSkia from './ImatgeSkia';

// iOS / Android: Skia ya viene compilado dentro de la app, se puede importar directamente.
export const componentCarregat = () => ImatgeSkia;
export const carregarImatgeSkia = () => Promise.resolve(ImatgeSkia);
