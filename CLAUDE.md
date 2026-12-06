# CLAUDE.md

Règles du design system `@truchot/design-system`, à suivre pour tout composant construit ici.

## Coins

La **valeur** d'un rayon (les paliers `rounded-*`) et le **style** d'un coin (`squircle` ou `round`,
choisi par `data-corner-style`) sont deux choses distinctes : voir `src/css/tokens.css` et
`src/css/smooth-corners.cjs`. Jamais de `corner-shape` ni de rayon agrandi écrit à la main.

## Boutons pilules

Tout bouton pilule (`<Button shape="pill">`) suit ces trois règles :

1. **Icône concentrique** : une icône dans un cercle (`ButtonCircleIcon`) se loge dans l'extrémité
   ronde, avec le même écart en haut, en bas et sur le côté. On la ramène par une marge négative
   (padding-block − padding-inline).
2. **Extrémité optique** : la courbe mange les coins, le côté texte paraît donc plus serré. On y
   ajoute rayon × (1 − π/4), avec le vrai rayon (la moitié de la hauteur), jamais 999px.
3. **D'un côté, de l'autre ou d'aucun** : les deux écarts sont posés sur `:first-child` et
   `:last-child`, pour que les règles tiennent quand l'icône change de côté ou disparaît. Le texte
   nu est enveloppé dans un `span`, sans quoi `:first-child` et `:last-child` ne le voient pas.

Mise en œuvre : `src/primitives/button.tsx` (`PILL`). Une nouvelle taille de pilule déclare sa
hauteur `--pill-h`, sa marge de texte `--pill-pi` et le diamètre de l'icône `--pill-icon` ; une
variante à bordure déclare `--pill-border`.
