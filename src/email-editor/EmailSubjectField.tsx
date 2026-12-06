'use client';

import * as React from 'react';
import { Button, cn, inputClassName, DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuTrigger } from '../index';
import { Variable } from '../icons';

import type { EmailEditorVariable } from './emailEditorFeatures';
import { EmailSubjectInput, type EmailSubjectInputHandle } from './EmailSubjectInput';

export interface EmailSubjectFieldProps {
  /** Objet de départ, ses variables écrites `{{clé}}`. Lu au montage seulement. */
  value: string;
  /** Appelé à chaque frappe, avec l'objet écrit `{{clé}}` pour chaque pastille. */
  onChange: (value: string) => void;
  /** Variables proposées dans le menu et affichées en pastilles. */
  variables: readonly EmailEditorVariable[];
  /** Identifiant de l'étiquette du champ, qui lui donne son nom accessible. */
  labelledBy: string;
  placeholder?: string;
}

/**
 * L'objet d'un e-mail et le menu « Variables » qui y insère une pastille, tels
 * que les rédactions d'e-mail les posent dans leur ligne « Objet ».
 *
 * Le bouton des variables est superposé au champ, tout à droite : le champ
 * garde une marge pour que le texte ne passe pas dessous.
 */
export function EmailSubjectField({ value, onChange, variables, labelledBy, placeholder }: EmailSubjectFieldProps) {
  const inputRef = React.useRef<EmailSubjectInputHandle>(null);

  return (
    <div className="relative">
      <EmailSubjectInput
        ref={inputRef}
        value={value}
        onChange={onChange}
        variables={variables}
        labelledBy={labelledBy}
        placeholder={placeholder}
        className={variables.length > 0 ? 'pr-11' : undefined}
      />
      {variables.length > 0 && (
        <DropdownMenu>
          <DropdownMenuTrigger asChild>
            <Button
              type="button"
              variant="ghost"
              size="icon"
              aria-label="Variables"
              title="Insérer une variable"
              className="absolute top-1/2 right-1 size-8 -translate-y-1/2 text-muted-foreground"
            >
              <Variable className="size-4" />
            </Button>
          </DropdownMenuTrigger>
          {/* Le focus ne revient pas au bouton : il reste dans l'objet, après la pastille. */}
          <DropdownMenuContent align="end" onCloseAutoFocus={(event) => event.preventDefault()}>
            {variables.map((variable) => (
              <DropdownMenuItem key={variable.key} onSelect={() => inputRef.current?.insertVariable(variable.key)}>
                {variable.label}
              </DropdownMenuItem>
            ))}
          </DropdownMenuContent>
        </DropdownMenu>
      )}
    </div>
  );
}

export interface EmailSubjectValueProps {
  /** L'objet tel qu'il partira, variables remplies. */
  children: React.ReactNode;
  /** Identifiant de l'étiquette « Objet ». */
  labelledBy: string;
}

/**
 * L'objet rendu, à la place du champ quand on relit l'e-mail : même boîte,
 * même taille de texte et même retrait que `EmailSubjectField`, sans bordure
 * ni fond. Passer de la rédaction à l'aperçu ne déplace rien.
 */
export function EmailSubjectValue({ children, labelledBy }: EmailSubjectValueProps) {
  return (
    <div
      role="textbox"
      aria-readonly="true"
      aria-labelledby={labelledBy}
      className={cn(inputClassName, 'block whitespace-pre-wrap break-words border-transparent bg-transparent pr-11 dark:bg-transparent')}
    >
      {children}
    </div>
  );
}
