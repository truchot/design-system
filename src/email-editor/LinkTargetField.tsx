'use client';

import * as React from 'react';
import {
  Field,
  FieldLabel,
  Input,
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '../index';
import { EMAIL_URL_PREFIX } from './content/EmailContentBlock';
import { emailVariablePlaceholder } from './content/emailVariables';

import type { EmailEditorVariable } from './emailEditorFeatures';

export interface LinkTargetRules {
  /** Une adresse `https` saisie librement est acceptée. */
  allowHttps: boolean;
  /** Adresses construites par l'application, choisies et non tapées. */
  linkVariables: readonly EmailEditorVariable[];
}

/**
 * Message de refus d'une cible, ou `null` si elle est acceptée.
 *
 * Même règle que la normalisation, posée dans la fenêtre pour qu'un refus se
 * découvre à la saisie et non à l'enregistrement. Sans variable de lien, le
 * message est celui de toujours : rien ne change pour une campagne.
 */
export function linkTargetError(href: string, { allowHttps, linkVariables }: LinkTargetRules): string | null {
  if (linkVariables.some((variable) => emailVariablePlaceholder(variable.key) === href)) {
    return null;
  }

  if (allowHttps && href.startsWith(EMAIL_URL_PREFIX)) {
    return null;
  }

  if (!allowHttps) {
    return 'Choisissez une adresse du modèle.';
  }

  return linkVariables.length === 0
    ? 'Le lien doit commencer par https://.'
    : 'Choisissez une adresse du modèle, ou une adresse qui commence par https://.';
}

/** Valeur du choix « adresse web » : ne peut pas être confondue avec `{{clé}}`. */
const HTTPS_OPTION = 'https';

export interface LinkTargetFieldProps extends LinkTargetRules {
  label: string;
  value: string;
  onChange: (href: string) => void;
  invalid: boolean;
}

/**
 * Cible d'un lien ou d'un bouton.
 *
 * Sans variable de lien, c'est un simple champ d'adresse. Avec, la cible se
 * **choisit** dans une liste — une variable mal tapée ne serait jamais
 * remplie à l'envoi — et l'adresse web, si elle est permise, y figure comme
 * dernier choix, qui ouvre le champ de saisie.
 */
export function LinkTargetField({
  label,
  value,
  onChange,
  invalid,
  allowHttps,
  linkVariables,
}: LinkTargetFieldProps) {
  const selectId = React.useId();
  const inputId = React.useId();

  const httpsInput = (inputLabel: string) => (
    <Field data-invalid={invalid}>
      <FieldLabel htmlFor={inputId}>{inputLabel}</FieldLabel>
      <Input id={inputId} value={value} onChange={(event) => onChange(event.target.value)} aria-invalid={invalid} />
    </Field>
  );

  if (linkVariables.length === 0) {
    return httpsInput(label);
  }

  const selectedVariable = linkVariables.find((variable) => emailVariablePlaceholder(variable.key) === value);
  const selected = selectedVariable === undefined ? HTTPS_OPTION : value;

  return (
    <>
      <Field data-invalid={invalid}>
        <FieldLabel htmlFor={selectId}>{label}</FieldLabel>
        <Select
          value={selected}
          onValueChange={(next) => onChange(next === HTTPS_OPTION ? EMAIL_URL_PREFIX : next)}
        >
          <SelectTrigger id={selectId} aria-invalid={invalid}>
            <SelectValue />
          </SelectTrigger>
          <SelectContent>
            {linkVariables.map((variable) => (
              <SelectItem key={variable.key} value={emailVariablePlaceholder(variable.key)}>
                {variable.label}
              </SelectItem>
            ))}
            {allowHttps && <SelectItem value={HTTPS_OPTION}>Adresse web</SelectItem>}
          </SelectContent>
        </Select>
      </Field>
      {allowHttps && selected === HTTPS_OPTION && httpsInput('Adresse web')}
    </>
  );
}
