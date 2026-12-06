/**
 * Pastille d'une variable de modèle : une donnée dynamique, lisible comme un
 * emplacement et distincte du texte. Aucun poids imposé : elle prend celui du
 * texte autour.
 *
 * Classes et non composant : les éditeurs la posent sur du texte qu'ils
 * décorent, sans markup React. La pastille du corps d'un e-mail, rendue dans le
 * gabarit et non dans la page, reprend les mêmes valeurs dans sa propre feuille
 * (`EmailComposer.tsx`, règle `.email-variable`) : les deux sont à changer
 * ensemble.
 */
export const variablePillClassName = "rounded bg-variable-pill px-1.5 py-px whitespace-nowrap box-decoration-clone text-variable-pill-foreground"

/** Variable que le modèle ne connaît pas : souvent une faute de frappe, que l'envoi ne remplirait pas. */
export const unknownVariablePillClassName =
  "rounded bg-destructive/10 px-1.5 py-px whitespace-nowrap box-decoration-clone text-destructive underline decoration-wavy decoration-destructive/60"
