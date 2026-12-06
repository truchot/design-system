/** Import du texte brut d'une feuille de style (`?raw` de Vite), pour Storybook. */
declare module '*.css?raw' {
  const css: string;
  export default css;
}
