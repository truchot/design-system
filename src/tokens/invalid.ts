/**
 * Le style d'un contrôle en erreur, partagé par tous les champs.
 *
 * Deux sources, un seul aspect :
 * - `aria-invalid`, posé par l'application (validation de formulaire, réponse du serveur) ;
 * - `native-invalid`, la validation du navigateur (`required`, `type="email"`, `pattern`…), une fois
 *   que la personne a quitté le champ (`:user-invalid`, voir la variante dans `tokens.css`).
 */
export const invalidRing =
  "aria-invalid:border-destructive aria-invalid:ring-destructive/20 dark:aria-invalid:ring-destructive/40 native-invalid:border-destructive native-invalid:ring-destructive/20 dark:native-invalid:ring-destructive/40";
