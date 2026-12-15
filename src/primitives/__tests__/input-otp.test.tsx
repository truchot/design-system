import { render } from '@testing-library/react';
import { describe, expect, it } from 'vitest';
import { InputOTP, InputOTPGroup, InputOTPSlot } from '../input-otp';
import { inputClassName } from '../input';

function code(size?: 'default' | 'lg') {
  const { container } = render(
    <InputOTP maxLength={2} size={size} value="4" onChange={() => undefined}>
      <InputOTPGroup>
        <InputOTPSlot index={0} />
        <InputOTPSlot index={1} />
      </InputOTPGroup>
    </InputOTP>,
  );
  return [...container.querySelectorAll<HTMLElement>('[data-slot="input-otp-slot"]')];
}

describe('InputOTP', () => {
  it('donne à chaque case la bordure, le fond et le rayon du champ de saisie', () => {
    for (const slot of code()) {
      for (const token of ['border', 'border-border', 'bg-input', 'rounded-sm']) {
        expect(inputClassName.split(' ')).toContain(token);
        expect(slot.className.split(' ')).toContain(token);
      }
    }
  });

  it('pose sur la case active le même anneau de focus que le champ de saisie', () => {
    const [slot] = code();
    expect(slot.className).toContain('data-[active=true]:ring-2');
    expect(slot.className).toContain('data-[active=true]:ring-ring');
    expect(slot.className).toContain('data-[active=true]:ring-offset-2');
  });

  it('agrandit les cases et le texte en taille lg', () => {
    const [normal] = code();
    const [grande] = code('lg');
    expect(normal.dataset.size).toBe('default');
    expect(grande.dataset.size).toBe('lg');
    expect(grande.className).toContain('h-16');
    expect(grande.className).toContain('text-2xl');
    expect(normal.className).toContain('h-12.5');
  });
});
