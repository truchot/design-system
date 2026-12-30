# CLAUDE.md

Règles du design system `@truchot/design-system`, à suivre pour tout composant construit ici.

## Coins

La **valeur** d'un rayon (les paliers `rounded-*`) et le **style** d'un coin (`squircle` ou `round`,
choisi par `data-corner-style`) sont deux choses distinctes : voir `src/css/tokens.css` et
`src/css/smooth-corners.cjs`. Jamais de `corner-shape` ni de rayon agrandi écrit à la main, sauf
pour un rayon concentrique (ci-dessous), qui lit lui-même `--corner-scale`.

**Tout rayon suit le thème.** Un contrôle (bouton, champ, case, interrupteur, loader, barre de
progression) prend un palier de rayon, jamais `rounded-full` ni un rayon en px : le réglage
« Arrondi » du theme builder doit le changer. Restent ronds les seuls vrais cercles et pastilles
(avatar, point d'état, badge, poignée).

**Un élément logé dans un autre lui est concentrique** : son rayon vaut le rayon dessiné du parent
(le palier × `--corner-scale`, au plus la moitié de sa hauteur) moins l'écart qui les sépare. Exemples :
l'icône ronde d'un bouton (`ButtonCircleIcon`), le curseur de l'interrupteur (`Switch`).

## Theme builder

Trois réglages font le thème, retenus pour leur portée : la **marque** (`--brand`, noire par défaut,
que lisent `--primary`, `--ring` et `--sidebar-primary`), l'**arrondi** (facteur sur `--radius-1…4`)
et la **police** (`--font-family-brand`). Logique : `src/tokens/_docs/theme-builder.ts` ; page
« Tokens/Theme builder » et menus Marque, Arrondi, Police de la barre d'outils de Storybook.

## Boutons

Tout bouton (`<Button>`) suit ces trois règles, quelle que soit sa taille et son rayon :

1. **Compensation optique du côté texte** : l'arrondi mange les coins, le côté texte paraît donc
   plus serré. On ajoute à sa marge rayon × (1 − π/4), avec le palier de rayon du bouton
   (`--btn-r`), jamais 999px. Elle s'applique de chaque côté où il y a du texte : icône à gauche,
   icône à droite ou pas d'icône.
2. **Côté icône** : une icône nue garde sa marge resserrée (`--btn-pi-icon`) ; une icône sur un
   fond (`ButtonCircleIcon`) se loge en bout, concentrique : même écart en haut, en bas et sur
   le côté, bordure comprise, et un rayon égal au rayon dessiné du bouton moins cet écart (carrée
   sur un bouton aux coins vifs, ronde sur un bouton pilule).
3. **D'un côté, de l'autre ou d'aucun** : les marges d'icône sont posées sur `:first-child` et
   `:last-child`, pour que les règles tiennent quand l'icône change de côté ou disparaît. Le texte
   nu est enveloppé dans un `span` (avec `asChild`, celui de l'élément enfant), sans quoi
   `:first-child` et `:last-child` ne le voient pas.

Il n'y a pas de bouton « pilule » à part : un bouton avec une icône ronde est un bouton comme un
autre. Mise en œuvre : `src/primitives/button.tsx` (`EDGES`). Une nouvelle taille déclare sa
hauteur `--btn-h`, son rayon `--btn-r`, sa marge de texte `--btn-pi`, sa marge d'icône
`--btn-pi-icon` et le diamètre de l'icône ronde `--btn-circle` ; une variante à bordure déclare
`--btn-border`.

## Clair et sombre

Le design system est prêt pour le mode sombre par construction : tout composant
doit s'afficher juste en clair comme en sombre, sans retouche de l'application.

- **Couleurs : des tokens, jamais de valeurs.** Pas de `bg-white`, `text-black`,
  `bg-red-500`, de hex ni de `rgb()` dans un composant. On utilise les tokens
  sémantiques (`bg-card`, `text-foreground`, `bg-destructive`, `bg-overlay/50`…).
  Une teinte d'état s'écrit `bg-<ton>/15 border-<ton>/30 text-<ton>-strong`.
- **Un token = deux valeurs.** Tout token de `:root, .light` a sa valeur dans
  `.dark` (`tokens.css`).
- **`.dark` sur un ancêtre** active le mode sombre ; **`.light`** force le clair
  dans un sous-arbre. Les pages imprimées (feuilles de l'éditeur de documents)
  et les e-mails envoyés restent en `.light`.
- Le test `src/css/__tests__/dark-mode-ready.test.ts` bloque toute couleur en dur
  hors de la courte liste de fichiers autorisés (tokens, thèmes d'e-mail et de
  document).
- Storybook : le bouton « Mode » de la barre d'outils montre par défaut les deux modes côte à côte ; « Clair » ou « Sombre » pour un seul. En mode côte à côte, les tooltips, menus, fenêtres et toasts prennent le mode de la moitié d'où ils s'ouvrent (`.storybook/preview.tsx`).

## Rangement dans Storybook

- **Atome** : un seul élément visible, qu'on ne peut pas décomposer (Button,
  Input, Toggle, Badge…).
- **Molécule** : plusieurs atomes visibles qui servent un seul but (un champ
  avec sa barre d'outils, un champ avec son bouton, une zone de dépôt avec sa
  progression). Dès qu'un composant importe un autre composant visible du
  design system, ce n'est plus un atome.
- **Organisme** : une section autonome faite de molécules (Dialog, Sidebar,
  Form, Table…).
  Les éditeurs (e-mails, documents) et leurs briques sont des organismes,
  rangés dans le dossier `Organismes/Éditeurs` : pas de catégorie à part.
