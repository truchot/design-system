/**
 * RadioGroup — deux groupes d'une même page doivent rester indépendants.
 *
 * Le navigateur regroupe les boutons radio par `name`, et un libellé désigne
 * son bouton par `id` : ni l'un ni l'autre ne doit être partagé entre groupes.
 */

import { describe, it, expect, vi } from 'vitest';
import { render, screen, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import React from 'react';
import { RadioGroup, RadioGroupItem } from '../radio-group';

function TwoQuestions({
  onFirstChange,
  onSecondChange,
}: {
  onFirstChange: (value: string) => void;
  onSecondChange: (value: string) => void;
}) {
  return (
    <>
      <fieldset aria-label="Question 1">
        <RadioGroup onValueChange={onFirstChange}>
          <RadioGroupItem value="oui">Oui</RadioGroupItem>
          <RadioGroupItem value="non">Non</RadioGroupItem>
        </RadioGroup>
      </fieldset>
      <fieldset aria-label="Question 2">
        <RadioGroup onValueChange={onSecondChange}>
          <RadioGroupItem value="oui">Oui</RadioGroupItem>
          <RadioGroupItem value="non">Non</RadioGroupItem>
        </RadioGroup>
      </fieldset>
    </>
  );
}

function radiosOf(question: string): HTMLInputElement[] {
  return within(screen.getByRole('group', { name: question })).getAllByRole<HTMLInputElement>('radio');
}

describe('RadioGroup', () => {
  it('donne à chaque groupe son propre name, partagé par tous ses boutons', () => {
    render(<TwoQuestions onFirstChange={() => {}} onSecondChange={() => {}} />);

    const first = radiosOf('Question 1');
    const second = radiosOf('Question 2');

    expect(first[0].name).not.toBe('');
    expect(first[1].name).toBe(first[0].name);
    expect(second[1].name).toBe(second[0].name);
    expect(second[0].name).not.toBe(first[0].name);
  });

  it('coche le bouton du bon groupe quand on clique un libellé, même à valeurs identiques', async () => {
    const onFirstChange = vi.fn();
    const onSecondChange = vi.fn();
    render(<TwoQuestions onFirstChange={onFirstChange} onSecondChange={onSecondChange} />);

    const ids = screen.getAllByRole('radio').map((radio) => radio.id);
    expect(new Set(ids).size).toBe(ids.length);

    await userEvent.click(within(screen.getByRole('group', { name: 'Question 2' })).getByText('Oui'));

    expect(onSecondChange).toHaveBeenCalledWith('oui');
    expect(onFirstChange).not.toHaveBeenCalled();
  });

  it("garde l'id fourni par l'appelant", () => {
    render(
      <RadioGroup>
        <RadioGroupItem value="oui" id="question-oui">
          Oui
        </RadioGroupItem>
      </RadioGroup>
    );

    expect(screen.getByRole('radio', { name: 'Oui' }).id).toBe('question-oui');
  });
});
