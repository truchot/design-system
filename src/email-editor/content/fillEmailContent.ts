import type { EmailContentBlock, EmailInlineRun } from './EmailContentBlock';

/**
 * Remplit les variables d'un contenu en blocs, au moment de l'envoi.
 *
 * `fill` reçoit chaque texte qui peut porter une variable — texte d'un
 * segment (d'un bloc texte ou d'un élément de liste), libellé et cible d'un
 * bouton, cible d'un lien — et rend le texte
 * final. Ce qu'une variable vide laisse sans objet disparaît, comme une ligne
 * vide : segment sans texte, lien sans cible (le texte reste), bouton sans
 * libellé ou sans cible, bloc texte sans plus rien de lisible.
 */
export function fillEmailContent(
  blocks: readonly EmailContentBlock[],
  fill: (text: string) => string
): EmailContentBlock[] {
  const filled: EmailContentBlock[] = [];

  for (const block of blocks) {
    switch (block.type) {
      case 'heading':
      case 'paragraph': {
        const content = block.content.map((run) => fillRun(run, fill)).filter((run) => run.text.length > 0);

        if (content.some((run) => run.text.trim().length > 0)) {
          filled.push({ type: block.type, content });
        }
        break;
      }

      case 'list': {
        // Un élément que ses variables laissent vide disparaît, comme une ligne vide.
        const items = block.items
          .map((runs) => runs.map((run) => fillRun(run, fill)).filter((run) => run.text.length > 0))
          .filter((runs) => runs.some((run) => run.text.trim().length > 0));

        if (items.length > 0) {
          filled.push({ type: 'list', ordered: block.ordered, items });
        }
        break;
      }

      case 'button': {
        const label = fill(block.label).trim();
        const href = fill(block.href).trim();

        if (label.length > 0 && href.length > 0) {
          filled.push({ type: 'button', label, href });
        }
        break;
      }

      case 'image':
        filled.push({ type: 'image', src: block.src, alt: fill(block.alt) });
        break;
    }
  }

  return filled;
}

function fillRun(run: EmailInlineRun, fill: (text: string) => string): EmailInlineRun {
  const filled: EmailInlineRun = { ...run, text: fill(run.text) };

  if (run.href !== undefined) {
    const href = fill(run.href).trim();

    if (href.length > 0) {
      filled.href = href;
    } else {
      delete filled.href;
    }
  }

  return filled;
}
