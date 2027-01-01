import { resolve } from 'node:path';
import tailwindcss from '@tailwindcss/postcss';
import { fireEvent, render } from '@testing-library/react';
import postcss, { type Root, type Rule } from 'postcss';
import { Field, FieldDescription, FieldError, FieldLabel } from '../../../../src/display/field';
import { Input } from '../../../../src/primitives/input';
import { Textarea } from '../../../../src/primitives/textarea';
import type { FieldKind, FieldOnScreen, FieldValidityDriver } from '../field-validity.driver';

const ROOT = resolve(__dirname, '../../../..');
const ERROR_COLOR = 'var(--destructive)';

// jsdom has no `:user-invalid`. The driver plays the browser's part: once the
// person has left the control, it carries this mark as long as it is invalid.
const USER_INVALID_MARK = 'data-browser-user-invalid';

/** The real stylesheet, limited to the classes on screen, nesting flattened as in production. */
async function compile(classes: string[]): Promise<Root> {
  const input = [
    '@import "tailwindcss/theme" layer(theme);',
    '@import "tailwindcss/utilities" layer(utilities) source(none);',
    '@import "./src/css/tokens.css";',
    '@import "./src/css/theme.css";',
    ...classes.map((name) => `@source inline(${JSON.stringify(name)});`),
  ].join('\n');
  const result = await postcss([tailwindcss({ base: ROOT, optimize: { minify: false } })]).process(input, {
    from: resolve(ROOT, 'field-validity.css'),
  });
  return postcss.parse(result.css.replaceAll(':user-invalid', `[${USER_INVALID_MARK}]`));
}

/** The value the stylesheet gives to a property: the last rule that matches the element wins. */
function styleOf(element: Element, property: string, stylesheet: Root): string | undefined {
  let value: string | undefined;
  stylesheet.walkDecls(property, (declaration) => {
    const rule = declaration.parent as Rule;
    if (rule.type !== 'rule' || rule.selector.includes('::')) return;
    if (element.matches(rule.selector)) value = declaration.value;
  });
  return value;
}

export class UiFieldValidityDriver implements FieldValidityDriver {
  private unmount = () => {};
  private show: (rejected: boolean) => void = () => {};

  async open({ kind, checkedBy }: { kind: FieldKind; checkedBy: 'browser' | 'application' }): Promise<void> {
    const form = (rejected: boolean) => (
      <form noValidate={checkedBy === 'application'}>
        <Field>
          <FieldLabel htmlFor="field">Un champ</FieldLabel>
          {kind === 'email' ? (
            <Input id="field" type="email" required aria-invalid={rejected} />
          ) : (
            <Textarea id="field" required aria-invalid={rejected} />
          )}
          <FieldDescription>Une description.</FieldDescription>
          <FieldError showWhen="user-invalid">Une erreur.</FieldError>
        </Field>
      </form>
    );
    const view = render(form(false));
    this.show = (rejected) => view.rerender(form(rejected));
    this.unmount = view.unmount;
  }

  async fillAndLeave(text: string): Promise<void> {
    const control = this.control();
    fireEvent.change(control, { target: { value: text } });
    fireEvent.blur(control);
    control.toggleAttribute(USER_INVALID_MARK, !control.validity.valid);
  }

  async rejectFromTheApplication(): Promise<void> {
    this.show(true);
  }

  async field(): Promise<FieldOnScreen> {
    const field = document.querySelector('[data-slot=field]')!;
    const elements = [field, ...field.querySelectorAll('*')];
    const stylesheet = await compile([...new Set(elements.flatMap((element) => [...element.classList]))]);

    const textIfShown = (slot: string) => {
      const element = [...field.querySelectorAll(`[data-slot^=${slot}]`)].find(
        (candidate) => styleOf(candidate, 'display', stylesheet) !== 'none',
      );
      return element?.textContent ?? null;
    };
    return {
      control: styleOf(this.control(), 'border-color', stylesheet) === ERROR_COLOR ? 'in error' : 'neutral',
      // The label inherits its colour from the field.
      label: styleOf(field, 'color', stylesheet) === ERROR_COLOR ? 'in error' : 'neutral',
      error: textIfShown('field-error'),
      description: textIfShown('field-description'),
    };
  }

  async close(): Promise<void> {
    this.unmount();
  }

  private control(): HTMLInputElement | HTMLTextAreaElement {
    return document.querySelector<HTMLInputElement | HTMLTextAreaElement>('#field')!;
  }
}
