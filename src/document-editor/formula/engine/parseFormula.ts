import { Result } from './Result';
import { FormulaError } from './FormulaError';
import type { FormulaNode, FormulaOperator, FormulaVariable } from './formulaTree';

/**
 * Lit une formule telle que l'auteur du modèle l'écrit dans un modèle :
 * `{{training_hours}} ÷ 7`, `({{training_cost}} − {{advance_payment}}) ÷ {{training_attendees_count}}`.
 *
 * Une donnée s'écrit `{{clé}}` (c'est ce que l'éditeur insère quand on la
 * choisit), un nombre à la française (`7`, `7,5`), les opérations `+ − × ÷`
 * (ou `- * /`), avec des parenthèses. Rien d'autre : pas de fonction, et rien
 * n'est jamais exécuté comme du code. Le résultat est un arbre, ou l'erreur
 * qui dit à l'auteur quoi corriger.
 */
export function parseFormula(
  source: string,
  variables: readonly FormulaVariable[],
): Result<FormulaNode, FormulaError> {
  try {
    return Result.success(new Parser(tokenize(source), variables, source.length).parse());
  } catch (error) {
    if (error instanceof FormulaError) return Result.failure(error);
    throw error;
  }
}

/** Un morceau d'une formule tel qu'on le montre : une donnée, un nombre, une opération, une parenthèse, ou un mot inconnu. */
export interface FormulaSegment {
  kind: 'data' | 'number' | 'operator' | 'parenthesis' | 'word';
  text: string;
  /** Index du morceau dans la formule. */
  at: number;
  /** La clé de la donnée, pour un morceau `data`. */
  key?: string;
}

/** Les morceaux d'une formule, même fausse, dans l'ordre : de quoi la colorer ou la relire. */
export function formulaSegments(source: string): FormulaSegment[] {
  return tokenize(source).map((token) => {
    switch (token.type) {
      case 'variable':
        return { kind: 'data', text: token.text, at: token.at, key: token.key };
      case 'number':
        return { kind: 'number', text: token.text, at: token.at };
      case 'operator':
        return { kind: 'operator', text: token.text, at: token.at };
      case 'open':
      case 'close':
        return { kind: 'parenthesis', text: token.text, at: token.at };
      case 'word':
        return { kind: 'word', text: token.text, at: token.at };
    }
  });
}

type Token =
  | { type: 'number'; value: number; text: string; at: number }
  | { type: 'variable'; key: string; text: string; at: number }
  | { type: 'operator'; operator: FormulaOperator; text: string; at: number }
  | { type: 'open' | 'close'; text: string; at: number }
  | { type: 'word'; text: string; at: number };

const OPERATORS: Record<string, FormulaOperator> = {
  '+': '+',
  '-': '-',
  '−': '-',
  '×': '*',
  '*': '*',
  '÷': '/',
  '/': '/',
};

const VARIABLE = /^\{\{([a-z][a-z0-9_]*)\}\}/;
const NUMBER = /^\d+(?:[,.]\d+)?/;
/** Un mot s'arrête à une opération, une parenthèse ou une donnée. */
const WORD = /^(?:(?!\{\{)[^+\-−×*÷/()])+/;

function tokenize(source: string): Token[] {
  const tokens: Token[] = [];
  let at = 0;
  while (at < source.length) {
    const rest = source.slice(at);
    const space = rest.match(/^\s+/);
    if (space) {
      at += space[0].length;
      continue;
    }
    const char = rest[0];
    const variable = rest.match(VARIABLE);
    const number = rest.match(NUMBER);
    if (variable) {
      tokens.push({ type: 'variable', key: variable[1], text: variable[0], at });
      at += variable[0].length;
    } else if (number && !/^[^\s+\-−×*÷/()]/.test(rest.slice(number[0].length))) {
      tokens.push({ type: 'number', value: Number(number[0].replace(',', '.')), text: number[0], at });
      at += number[0].length;
    } else if (char in OPERATORS) {
      tokens.push({ type: 'operator', operator: OPERATORS[char], text: char, at });
      at += 1;
    } else if (char === '(' || char === ')') {
      tokens.push({ type: char === '(' ? 'open' : 'close', text: char, at });
      at += 1;
    } else {
      const word = rest.match(WORD)?.[0] ?? char;
      tokens.push({ type: 'word', text: word.trim(), at });
      at += word.length;
    }
  }
  return tokens;
}

class Parser {
  private index = 0;

  constructor(
    private readonly tokens: Token[],
    private readonly variables: readonly FormulaVariable[],
    private readonly end: number,
  ) {}

  parse(): FormulaNode {
    if (this.tokens.length === 0) {
      throw new FormulaError('FORMULA_EMPTY', 'La formule est vide.', 0);
    }
    const tree = this.sum();
    const extra = this.peek();
    if (extra?.type === 'close') {
      throw new FormulaError('FORMULA_UNBALANCED_PARENTHESES', 'Une parenthèse fermante n’a pas été ouverte.', extra.at);
    }
    if (extra) throw this.missingOperator(extra);
    return tree;
  }

  private sum(): FormulaNode {
    let left = this.product();
    for (let token = this.peek(); token?.type === 'operator' && (token.operator === '+' || token.operator === '-'); token = this.peek()) {
      this.index += 1;
      left = { kind: 'binary', operator: token.operator, left, right: this.operandAfter(token, () => this.product()) };
    }
    return left;
  }

  private product(): FormulaNode {
    let left = this.factor();
    for (let token = this.peek(); token?.type === 'operator' && (token.operator === '*' || token.operator === '/'); token = this.peek()) {
      this.index += 1;
      const right = this.operandAfter(token, () => this.factor());
      if (token.operator === '/' && right.kind === 'number' && right.value === 0) {
        throw new FormulaError('FORMULA_DIVISION_BY_ZERO', 'On ne peut pas diviser par 0.', token.at);
      }
      left = { kind: 'binary', operator: token.operator, left, right };
    }
    return left;
  }

  /** Ce qui suit une opération : il faut un nombre, une donnée ou une parenthèse. */
  private operandAfter(operator: Token, read: () => FormulaNode): FormulaNode {
    const next = this.peek();
    if (next === undefined || next.type === 'close' || (next.type === 'operator' && next.operator !== '-')) {
      throw new FormulaError(
        'FORMULA_INCOMPLETE',
        `Il manque un nombre ou une donnée après « ${operator.text} ».`,
        next?.at ?? this.end,
      );
    }
    return read();
  }

  private factor(): FormulaNode {
    const token = this.next();
    if (token === undefined) {
      throw new FormulaError('FORMULA_INCOMPLETE', 'Il manque un nombre ou une donnée à la fin.', this.end);
    }
    switch (token.type) {
      case 'number':
        return { kind: 'number', value: token.value };
      case 'variable':
        return this.variable(token.key, token.at);
      case 'word':
        throw this.unknownData(token.text, token.at);
      case 'open': {
        const inside = this.operandAfter(token, () => this.sum());
        const close = this.next();
        if (close?.type !== 'close') {
          throw new FormulaError('FORMULA_UNBALANCED_PARENTHESES', 'Il manque une parenthèse fermante.', close?.at ?? this.end);
        }
        return inside;
      }
      case 'operator':
        if (token.operator === '-') return { kind: 'negate', operand: this.operandAfter(token, () => this.factor()) };
        throw new FormulaError('FORMULA_INCOMPLETE', `Il manque un nombre ou une donnée avant « ${token.text} ».`, token.at);
      case 'close':
        throw new FormulaError('FORMULA_UNBALANCED_PARENTHESES', 'Une parenthèse fermante n’a pas été ouverte.', token.at);
    }
  }

  private variable(key: string, at: number): FormulaNode {
    const variable = this.variables.find((known) => known.key === key);
    if (variable === undefined) throw this.unknownData(key, at);
    if (!variable.numeric) {
      throw new FormulaError('FORMULA_NOT_A_NUMBER', `« ${variable.label} » n’est pas un nombre.`, at);
    }
    return { kind: 'variable', key };
  }

  private unknownData(name: string, at: number): FormulaError {
    const closest = closestLabel(name, this.variables.filter((variable) => variable.numeric));
    const suggestion = closest === null ? '' : ` Vouliez-vous dire « ${closest} » ?`;
    return new FormulaError('FORMULA_UNKNOWN_DATA', `« ${name} » n’est pas une donnée connue.${suggestion}`, at);
  }

  private missingOperator(token: Token): FormulaError {
    return new FormulaError(
      'FORMULA_MISSING_OPERATOR',
      `Il manque une opération (+, −, × ou ÷) avant « ${this.display(token)} ».`,
      token.at,
    );
  }

  private display(token: Token): string {
    if (token.type !== 'variable') return token.text;
    return this.variables.find((known) => known.key === token.key)?.label ?? token.key;
  }

  private peek(): Token | undefined {
    return this.tokens[this.index];
  }

  private next(): Token | undefined {
    const token = this.tokens[this.index];
    this.index += 1;
    return token;
  }
}

/** Le libellé le plus proche d'un nom tapé à la main, s'il ne s'en écarte que d'une faute ou deux. */
function closestLabel(name: string, variables: readonly FormulaVariable[]): string | null {
  const typed = normalize(name);
  let best: { label: string; distance: number } | null = null;
  for (const { label } of variables) {
    const distance = editDistance(typed, normalize(label));
    if (best === null || distance < best.distance) best = { label, distance };
  }
  if (best === null) return null;
  const tolerated = Math.max(2, Math.floor(typed.length / 4));
  return best.distance <= tolerated ? best.label : null;
}

function normalize(text: string): string {
  return text
    .normalize('NFD')
    .replace(/\p{Diacritic}/gu, '')
    .replace(/[’']/g, "'")
    .toLowerCase()
    .trim();
}

function editDistance(a: string, b: string): number {
  let previous = Array.from({ length: b.length + 1 }, (_, index) => index);
  for (let i = 1; i <= a.length; i += 1) {
    const current = [i];
    for (let j = 1; j <= b.length; j += 1) {
      current[j] = Math.min(previous[j] + 1, current[j - 1] + 1, previous[j - 1] + (a[i - 1] === b[j - 1] ? 0 : 1));
    }
    previous = current;
  }
  return previous[b.length];
}
