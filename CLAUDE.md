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

## Clair et sombre

Le design system est prêt pour le mode sombre par construction : tout composant
doit s'afficher juste en clair comme en sombre, sans retouche de l'application.

- **Couleurs : des tokens, jamais de valeurs.** Pas de `bg-white`, `text-black`,
  `bg-red-500`, de hex ni de `rgb()` dans un composant. On utilise les tokens
  sémantiques (`bg-card`, `text-foreground`, `bg-destructive`, `bg-overlay/50`…).
  Une teinte d'état s'écrit `bg-<ton>/15 border-<ton>/30 text-<ton>-dark`.
- **Un token = deux valeurs.** Tout token de `:root, .light` a sa valeur dans
  `.dark` (`tokens.css`).
- **`.dark` sur un ancêtre** active le mode sombre ; **`.light`** force le clair
  dans un sous-arbre. Les pages imprimées (feuilles de l'éditeur de documents)
  et les e-mails envoyés restent en `.light`.
- Le test `src/css/__tests__/dark-mode-ready.test.ts` bloque toute couleur en dur
  hors de la courte liste de fichiers autorisés (tokens, thèmes d'e-mail et de
  document).
- Storybook : le bouton « Mode » de la barre d'outils bascule clair / sombre.
