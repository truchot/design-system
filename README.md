# @truchot/design-system

L’interface commune d’Owlic, du LMS et des applications à venir : primitives (Radix + Tailwind 4),
composants d’affichage, de navigation et de mise en page, iconographie (Phosphor), et deux éditeurs
riches construits sur TipTap 3 : l’éditeur d’e-mails et l’éditeur de modèles de documents.

## Installer

```bash
npm install @truchot/design-system
```

Pairs : `react` et `react-dom` 19, `tailwindcss` 4.

Dans la feuille Tailwind de l’application :

```css
@import "@truchot/design-system/styles.css";

:root {
  /* La police de marque est celle de l'application : elle la charge et la nomme ici. */
  --font-family-brand: "Ma Police", ui-sans-serif, system-ui, sans-serif;
}
```

Les coins passent par le plugin PostCSS du design system, après `@tailwindcss/postcss` :

```js
// postcss.config.mjs
import tailwindcss from '@tailwindcss/postcss';
import cornerStyles from '@truchot/design-system/css/smooth-corners.cjs';

export default { plugins: [tailwindcss(), cornerStyles()] };
```

La valeur d'un rayon et son style sont deux choses distinctes :

- la **valeur** : les paliers `rounded-*` (`--radius-sm` à `--radius-xl`) ;
- le **style** : `squircle` (coin lissé, par défaut) ou `round` (arrondi classique), choisi par
  `data-corner-style` sur n'importe quel élément, pour tout ce qu'il contient :

```html
<html data-corner-style="round">
```

## Points d’entrée

| Import | Contenu |
| --- | --- |
| `@truchot/design-system` | Primitives, overlays, navigation, données, mise en page, tokens |
| `@truchot/design-system/icons` | La façade d’icônes (Phosphor, rendu SSR) |
| `@truchot/design-system/email-editor` | L’éditeur d’e-mails, qui écrit dans le gabarit d’envoi |
| `@truchot/design-system/email-editor/content` | Le modèle du contenu d’un e-mail, sans React |
| `@truchot/design-system/document-editor` | L’éditeur de modèles de documents et son moteur de formules |

## Éditeur d’e-mails

L’éditeur rédige **dans le gabarit réel** de l’e-mail : l’application le sert à une adresse de même
origine, l’éditeur le charge dans une iframe et se monte dans sa carte (`<préfixe>-card`).

```tsx
import { EmailEditorCanvas } from '@truchot/design-system/email-editor';

<EmailEditorCanvas
  previewUrl="/emails/apercu"
  content={content}
  onUpdate={setContent}
  reloadToken={0}
  features={{ buttonTargets: 'https', variables: [{ key: 'firstName', label: 'Prénom' }] }}
  toolbarLabel="Mise en forme de l’e-mail"
  theme={{ classPrefix: 'acme', accentColor: '#4338CA', variableBackground: '#E0E7FF', buttonBackground: '#4338CA' }}
/>
```

L’allure des blocs (marges, bouton, phrase de secours) vient du gabarit lui-même, qui en donne un exemplaire par bloc :
voir « Thème du gabarit d’e-mail » dans Storybook. Le thème ne règle que les liens et les pastilles.

Pour déclarer le thème une seule fois, au-dessus de tous les écrans : `<EmailTemplateThemeProvider theme={…}>`.
Sans `theme` ni provider, les classes attendues sont `email-card`, `email-button`, `email-link` et `email-variable`,
et le bouton est noir sur blanc (celui d’Owlic).

## Éditeur de documents

Pages A4 paginées, pied de page répété, bloc logo, blocs signature, variables en pastilles et
formules calculées. Tout ce qui est métier vient de l’application :

```tsx
import { DocumentEditor } from '@truchot/design-system/document-editor';

<DocumentEditor
  content={document}
  onUpdate={save}
  variables={[{ key: 'org_name', label: 'Nom de l’organisme' }]}
  logoUrl={organisation.logoUrl}
  calculations={{
    saved,                                   // les formules déjà enregistrées
    catalog: { variables, exampleValues },   // les données chiffrées et leurs valeurs d'exemple
    save: (input) => saveFormula(input),     // → { ok: true, calculation } | { ok: false, message }
    update: (input) => updateFormula(input),
  }}
/>
```

Les noms de nœuds enregistrés (`page`, `pageFooter`, `organizationLogo`, `templateVariable`) sont ceux
d’Owlic : les documents déjà enregistrés s’ouvrent tels quels.

## Développer

```bash
npm install
npm run storybook      # http://localhost:6007
npm test               # vitest
npm run type:check
npm run build          # dist/ : ESM, déclarations, CSS
```

## Licence

MIT
