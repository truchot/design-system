import {
  EMAIL_EDITOR_NODE,
  EMAIL_URL_PREFIX,
  type EmailContentBlock,
  type EmailInlineRun,
} from './EmailContentBlock';
import { emailVariablePlaceholder, splitEmailVariables } from './emailVariables';

/** Nœud d'un document TipTap, tel que l'éditeur le sérialise et le relit. */
export interface EmailTiptapNode {
  type: string;
  attrs?: Record<string, string | number>;
  marks?: { type: string; attrs?: Record<string, string> }[];
  text?: string;
  content?: EmailTiptapNode[];
}

export interface EmailTiptapDocument {
  type: 'doc';
  content: EmailTiptapNode[];
}

/**
 * Règle des cibles de lien et de bouton.
 *
 * Par défaut, une adresse `https` et rien d'autre. Un modèle d'e-mail système y
 * ajoute ses variables de lien (`{{magicLinkUrl}}`), que l'application remplit
 * à l'envoi.
 */
export interface EmailContentPolicy {
  isAllowedHref: (href: string) => boolean;
}

export const HTTPS_ONLY_POLICY: EmailContentPolicy = {
  isAllowedHref: (href) => href.startsWith(EMAIL_URL_PREFIX),
};

export interface EmailTiptapDocumentOptions {
  /**
   * Clés des variables que l'éditeur affiche en pastilles. Un `{{clé}}` du
   * texte devient alors un nœud variable ; une clé absente de la liste reste du
   * texte.
   */
  variableKeys?: readonly string[];
}

/**
 * Contenu d'un e-mail : une suite de blocs normalisés, immuable.
 *
 * C'est la **forme canonique**. Le navigateur envoie un document TipTap, que
 * `fromTiptapDocument` ramène aux quatre blocs autorisés ; le dépôt persiste ces
 * blocs et `fromBlocks` les relit. La normalisation est donc refaite côté
 * serveur à chaque enregistrement : l'éditeur n'est jamais la source de vérité
 * sur ce qui est un bloc autorisé.
 *
 * La normalisation est **purement structurelle** : aucun contrôle de sécurité de
 * texte ici, il vit dans la couche application de chaque usage (ADR-13), qui
 * l'applique sur la forme plate et connue que produit cette classe.
 */
export class EmailContent {
  private readonly value: EmailContentBlock[];

  private constructor(blocks: EmailContentBlock[]) {
    this.value = blocks.map(cloneBlock);
  }

  /** Contenu sans aucun bloc. */
  static empty(): EmailContent {
    return new EmailContent([]);
  }

  /**
   * Relit la forme persistée. Refuse toute structure non conforme (`null`)
   * plutôt que de la réparer : une ligne illisible est une erreur, pas un
   * contenu approximatif. Chaque usage en fait sa propre erreur de domaine.
   */
  static fromBlocks(value: unknown, policy: EmailContentPolicy = HTTPS_ONLY_POLICY): EmailContent | null {
    if (!Array.isArray(value)) {
      return null;
    }

    const blocks: EmailContentBlock[] = [];

    for (const raw of value) {
      const block = readBlock(raw, policy);

      if (block === null) {
        return null;
      }

      blocks.push(block);
    }

    return new EmailContent(blocks);
  }

  /**
   * Ramène un document TipTap aux quatre blocs autorisés. Ne peut pas échouer :
   * ce qui n'est pas représentable est ramené ou retiré, jamais refusé.
   */
  static fromTiptapDocument(doc: unknown, policy: EmailContentPolicy = HTTPS_ONLY_POLICY): EmailContent {
    const root = asRecord(doc);
    const blocks: EmailContentBlock[] = [];

    for (const node of root === null ? [] : childrenOf(root)) {
      blocks.push(...normalizeBlockNode(node, policy));
    }

    return new EmailContent(blocks);
  }

  /** Copie en lecture seule : personne ne modifie le contenu à travers elle. */
  get blocks(): readonly EmailContentBlock[] {
    return this.value.map(cloneBlock);
  }

  get isEmpty(): boolean {
    return this.value.length === 0;
  }

  /** Reconstruit le document que l'éditeur ouvrira, marques et variables comprises. */
  toTiptapDocument(options: EmailTiptapDocumentOptions = {}): EmailTiptapDocument {
    const variableKeys = new Set(options.variableKeys ?? []);
    return { type: 'doc', content: this.value.map((block) => toTiptapNode(block, variableKeys)) };
  }

  /**
   * Rangs des blocs image dépourvus de texte alternatif, en base 1 et comptés
   * parmi les seules images. L'application en fait un refus d'enregistrement ;
   * le contenu ne fait que les désigner.
   */
  imagesMissingAltText(): number[] {
    const ranks: number[] = [];
    let rank = 0;

    for (const block of this.value) {
      if (block.type !== 'image') {
        continue;
      }

      rank += 1;

      if (block.alt.trim().length === 0) {
        ranks.push(rank);
      }
    }

    return ranks;
  }
}

// ── Lecture de la forme persistée ──────────────────────────────────────────

function readBlock(raw: unknown, policy: EmailContentPolicy): EmailContentBlock | null {
  const record = asRecord(raw);

  if (record === null) {
    return null;
  }

  switch (typeOf(record)) {
    case 'heading':
    case 'paragraph': {
      if (!hasOnlyKeys(record, ['type', 'content'])) {
        return null;
      }

      const content = readRuns(record.content, policy);

      if (content === null) {
        return null;
      }

      return { type: typeOf(record) === 'heading' ? 'heading' : 'paragraph', content };
    }

    case 'list': {
      if (!hasOnlyKeys(record, ['type', 'ordered', 'items']) || typeof record.ordered !== 'boolean') {
        return null;
      }

      if (!Array.isArray(record.items) || record.items.length === 0) {
        return null;
      }

      const items: EmailInlineRun[][] = [];

      for (const rawItem of record.items) {
        const item = readRuns(rawItem, policy);

        if (item === null) {
          return null;
        }

        items.push(item);
      }

      return { type: 'list', ordered: record.ordered, items };
    }

    case 'button': {
      if (!hasOnlyKeys(record, ['type', 'label', 'href'])) {
        return null;
      }

      if (typeof record.label !== 'string' || record.label.trim().length === 0) {
        return null;
      }

      if (!isAllowedHref(record.href, policy)) {
        return null;
      }

      return { type: 'button', label: record.label, href: record.href };
    }

    case 'image': {
      if (!hasOnlyKeys(record, ['type', 'src', 'alt'])) {
        return null;
      }

      if (!isHttpsUrl(record.src) || typeof record.alt !== 'string') {
        return null;
      }

      return { type: 'image', src: record.src, alt: record.alt };
    }

    default:
      return null;
  }
}

/** Segments d'un bloc texte ou d'un élément de liste : au moins un, tous conformes. */
function readRuns(raw: unknown, policy: EmailContentPolicy): EmailInlineRun[] | null {
  if (!Array.isArray(raw) || raw.length === 0) {
    return null;
  }

  const runs: EmailInlineRun[] = [];

  for (const rawRun of raw) {
    const run = readRun(rawRun, policy);

    if (run === null) {
      return null;
    }

    runs.push(run);
  }

  return runs;
}

function readRun(raw: unknown, policy: EmailContentPolicy): EmailInlineRun | null {
  const record = asRecord(raw);

  if (record === null || !hasOnlyKeys(record, ['text', 'bold', 'italic', 'strike', 'href'])) {
    return null;
  }

  if (typeof record.text !== 'string' || record.text.length === 0) {
    return null;
  }

  // Une marque absente n'existe pas ; présente, elle vaut `true` et rien d'autre.
  if (
    ('bold' in record && record.bold !== true) ||
    ('italic' in record && record.italic !== true) ||
    ('strike' in record && record.strike !== true)
  ) {
    return null;
  }

  if ('href' in record && !isAllowedHref(record.href, policy)) {
    return null;
  }

  const run: EmailInlineRun = { text: record.text };

  if (record.bold === true) {
    run.bold = true;
  }

  if (record.italic === true) {
    run.italic = true;
  }

  if (record.strike === true) {
    run.strike = true;
  }

  if (typeof record.href === 'string') {
    run.href = record.href;
  }

  return run;
}

// ── Normalisation d'un document TipTap ─────────────────────────────────────

function normalizeBlockNode(node: Record<string, unknown>, policy: EmailContentPolicy): EmailContentBlock[] {
  switch (typeOf(node)) {
    case 'heading':
      return asList(textBlock('heading', childrenOf(node), policy));

    case 'paragraph':
      return asList(textBlock('paragraph', childrenOf(node), policy));

    // Les anciens noms de l'éditeur de newsletter restent lus : un onglet
    // ouvert avant le déploiement les envoie encore, et un nœud inconnu sans
    // texte serait retiré sans bruit, image ou bouton compris.
    case EMAIL_EDITOR_NODE.image:
    case 'emailingCampaignImage':
      return imageBlock(node);

    case EMAIL_EDITOR_NODE.button:
    case 'emailingCampaignButton':
      return buttonBlock(node, policy);

    case 'bulletList':
    case 'orderedList':
      return listBlock(node, policy);

    default:
      return reduceToParagraphs(node, policy);
  }
}

/**
 * Ramène un nœud inconnu — tableau, citation, bloc de code — à des
 * paragraphes : chacun de ses descendants porteurs de texte en devient un, dans
 * l'ordre. Un nœud sans texte est retiré.
 */
function reduceToParagraphs(node: Record<string, unknown>, policy: EmailContentPolicy): EmailContentBlock[] {
  const children = childrenOf(node);
  const blocks: EmailContentBlock[] = [];
  const inline = children.filter(isInlineNode);

  if (inline.length > 0) {
    blocks.push(...asList(textBlock('paragraph', inline, policy)));
  }

  for (const child of children) {
    if (!isInlineNode(child)) {
      blocks.push(...reduceToParagraphs(child, policy));
    }
  }

  return blocks;
}

function textBlock(
  type: 'heading' | 'paragraph',
  children: Record<string, unknown>[],
  policy: EmailContentPolicy
): EmailContentBlock | null {
  const content = inlineRunsOf(children, policy);

  // Un bloc vide ou fait de seuls espaces n'apporte rien : il est retiré.
  if (content.length === 0 || content.every((run) => run.text.trim().length === 0)) {
    return null;
  }

  return { type, content };
}

/**
 * Liste à puces ou numérotée. Chaque élément garde le texte de ses blocs, joints
 * par un retour à la ligne ; une liste imbriquée est ramenée à ses éléments,
 * à la suite, au même niveau. Un élément vide est retiré, et la liste avec
 * lui s'il n'en reste aucun.
 */
function listBlock(node: Record<string, unknown>, policy: EmailContentPolicy): EmailContentBlock[] {
  const items = listItemsOf(node, policy);
  return items.length === 0 ? [] : [{ type: 'list', ordered: typeOf(node) === 'orderedList', items }];
}

function listItemsOf(list: Record<string, unknown>, policy: EmailContentPolicy): EmailInlineRun[][] {
  const items: EmailInlineRun[][] = [];

  for (const item of childrenOf(list)) {
    const runs: EmailInlineRun[] = [];
    const nested: EmailInlineRun[][] = [];

    for (const child of childrenOf(item)) {
      if (typeOf(child) === 'bulletList' || typeOf(child) === 'orderedList') {
        nested.push(...listItemsOf(child, policy));
        continue;
      }

      const childRuns = isInlineNode(child) ? inlineRunsOf([child], policy) : inlineRunsOf(childrenOf(child), policy);

      if (childRuns.length > 0 && runs.length > 0) {
        pushRun(runs, { text: '\n' });
      }

      for (const run of childRuns) {
        pushRun(runs, run);
      }
    }

    if (runs.some((run) => run.text.trim().length > 0)) {
      items.push(runs);
    }

    items.push(...nested);
  }

  return items;
}

function imageBlock(node: Record<string, unknown>): EmailContentBlock[] {
  const attrs = attrsOf(node);

  // `http:`, `data:` — donc le base64 — et `javascript:` partent avec le bloc.
  if (!isHttpsUrl(attrs.src)) {
    return [];
  }

  return [{ type: 'image', src: attrs.src, alt: typeof attrs.alt === 'string' ? attrs.alt : '' }];
}

function buttonBlock(node: Record<string, unknown>, policy: EmailContentPolicy): EmailContentBlock[] {
  const attrs = attrsOf(node);
  const label = buttonLabelOf(node).trim();

  if (label.length === 0 || !isAllowedHref(attrs.href, policy)) {
    return [];
  }

  return [{ type: 'button', label, href: attrs.href }];
}

/**
 * Texte d'un bouton : son contenu, que l'éditeur fait taper dans le bouton.
 *
 * Un onglet ouvert avant que le texte devienne modifiable envoie encore un
 * bouton sans contenu, le texte dans l'attribut `label` : il est lu, faute de
 * quoi ce bouton serait retiré sans bruit. Un bouton vidé dans l'éditeur n'a
 * ni l'un ni l'autre, et il est retiré comme une ligne vide.
 */
function buttonLabelOf(node: Record<string, unknown>): string {
  const children = childrenOf(node);

  if (children.length > 0) {
    return children.map((child) => (typeOf(child) === 'text' && typeof child.text === 'string' ? child.text : '')).join('');
  }

  const { label } = attrsOf(node);
  return typeof label === 'string' ? label : '';
}

const INLINE_TYPES = new Set<string>(['text', 'hardBreak', EMAIL_EDITOR_NODE.variable]);

function isInlineNode(node: Record<string, unknown>): boolean {
  return INLINE_TYPES.has(typeOf(node));
}

const VARIABLE_KEY = /^[a-zA-Z0-9_.]+$/;

function inlineRunsOf(children: Record<string, unknown>[], policy: EmailContentPolicy): EmailInlineRun[] {
  const runs: EmailInlineRun[] = [];

  for (const child of children) {
    if (typeOf(child) === 'hardBreak') {
      pushRun(runs, { text: '\n' });
      continue;
    }

    const text = inlineTextOf(child);

    if (text === null) {
      continue;
    }

    const marks = marksOf(child, policy);
    const run: EmailInlineRun = { text };

    if (marks.bold) {
      run.bold = true;
    }

    if (marks.italic) {
      run.italic = true;
    }

    if (marks.strike) {
      run.strike = true;
    }

    if (marks.href !== null) {
      run.href = marks.href;
    }

    pushRun(runs, run);
  }

  return runs;
}

/**
 * Texte porté par un nœud en ligne : celui d'un nœud texte, ou `{{clé}}` pour
 * une variable. Une variable à la clé mal formée est retirée.
 */
function inlineTextOf(node: Record<string, unknown>): string | null {
  if (typeOf(node) === EMAIL_EDITOR_NODE.variable) {
    const key = attrsOf(node).key;
    return typeof key === 'string' && VARIABLE_KEY.test(key) ? emailVariablePlaceholder(key) : null;
  }

  if (typeOf(node) !== 'text' || typeof node.text !== 'string' || node.text.length === 0) {
    return null;
  }

  return node.text;
}

/** Fusionne un segment au précédent quand les deux portent les mêmes marques. */
function pushRun(runs: EmailInlineRun[], run: EmailInlineRun): void {
  const previous = runs[runs.length - 1];

  if (
    previous !== undefined &&
    previous.bold === run.bold &&
    previous.italic === run.italic &&
    previous.strike === run.strike &&
    previous.href === run.href
  ) {
    previous.text += run.text;
    return;
  }

  runs.push(run);
}

/**
 * Ne retient que `bold`, `italic`, `strike` et un `link` dont la cible respecte
 * la règle. Toute autre marque — couleur, police, souligné, code — est retirée
 * en conservant le texte, et un lien `http:`, `mailto:` ou `javascript:` perd
 * sa marque.
 */
function marksOf(
  node: Record<string, unknown>,
  policy: EmailContentPolicy
): {
  bold: boolean;
  italic: boolean;
  strike: boolean;
  href: string | null;
} {
  const result: { bold: boolean; italic: boolean; strike: boolean; href: string | null } = {
    bold: false,
    italic: false,
    strike: false,
    href: null,
  };

  if (!Array.isArray(node.marks)) {
    return result;
  }

  for (const raw of node.marks) {
    const mark = asRecord(raw);

    if (mark === null) {
      continue;
    }

    if (typeOf(mark) === 'bold') {
      result.bold = true;
    } else if (typeOf(mark) === 'italic') {
      result.italic = true;
    } else if (typeOf(mark) === 'strike') {
      result.strike = true;
    } else if (typeOf(mark) === 'link') {
      const href = attrsOf(mark).href;

      if (isAllowedHref(href, policy)) {
        result.href = href;
      }
    }
  }

  return result;
}

// ── Reconstruction du document TipTap ──────────────────────────────────────

function toTiptapNode(block: EmailContentBlock, variableKeys: ReadonlySet<string>): EmailTiptapNode {
  switch (block.type) {
    case 'heading':
      return { type: 'heading', attrs: { level: 2 }, content: inlineNodesOf(block.content, variableKeys) };

    case 'paragraph':
      return { type: 'paragraph', content: inlineNodesOf(block.content, variableKeys) };

    case 'image':
      return { type: EMAIL_EDITOR_NODE.image, attrs: { src: block.src, alt: block.alt } };

    case 'button':
      return { type: EMAIL_EDITOR_NODE.button, attrs: { href: block.href }, content: [{ type: 'text', text: block.label }] };

    case 'list':
      return {
        type: block.ordered ? 'orderedList' : 'bulletList',
        content: block.items.map((runs) => ({
          type: 'listItem',
          content: [{ type: 'paragraph', content: inlineNodesOf(runs, variableKeys) }],
        })),
      };
  }
}

function inlineNodesOf(runs: readonly EmailInlineRun[], variableKeys: ReadonlySet<string>): EmailTiptapNode[] {
  const nodes: EmailTiptapNode[] = [];

  for (const run of runs) {
    const marks: { type: string; attrs?: Record<string, string> }[] = [];

    if (run.bold === true) {
      marks.push({ type: 'bold' });
    }

    if (run.italic === true) {
      marks.push({ type: 'italic' });
    }

    if (run.strike === true) {
      marks.push({ type: 'strike' });
    }

    if (run.href !== undefined) {
      marks.push({ type: 'link', attrs: { href: run.href } });
    }

    const withMarks = (node: EmailTiptapNode): EmailTiptapNode => (marks.length > 0 ? { ...node, marks } : node);

    // Un `\n` redevient le `hardBreak` dont il vient : l'éditeur retrouve le
    // retour à la ligne, et la relecture refusionne les segments en un run.
    run.text.split('\n').forEach((line, index) => {
      if (index > 0) {
        nodes.push({ type: 'hardBreak' });
      }

      for (const segment of splitEmailVariables(line, variableKeys)) {
        nodes.push(
          withMarks(
            segment.kind === 'variable'
              ? { type: EMAIL_EDITOR_NODE.variable, attrs: { key: segment.key } }
              : { type: 'text', text: segment.text }
          )
        );
      }
    });
  }

  return nodes;
}

// ── Lecture défensive de structures inconnues ──────────────────────────────

function asRecord(value: unknown): Record<string, unknown> | null {
  return typeof value === 'object' && value !== null && !Array.isArray(value)
    ? (value as Record<string, unknown>)
    : null;
}

function typeOf(node: Record<string, unknown>): string {
  return typeof node.type === 'string' ? node.type : '';
}

function childrenOf(node: Record<string, unknown>): Record<string, unknown>[] {
  if (!Array.isArray(node.content)) {
    return [];
  }

  return node.content
    .map(asRecord)
    .filter((child): child is Record<string, unknown> => child !== null);
}

function attrsOf(node: Record<string, unknown>): Record<string, unknown> {
  return asRecord(node.attrs) ?? {};
}

function isHttpsUrl(value: unknown): value is string {
  return typeof value === 'string' && value.startsWith(EMAIL_URL_PREFIX);
}

function isAllowedHref(value: unknown, policy: EmailContentPolicy): value is string {
  return typeof value === 'string' && policy.isAllowedHref(value);
}

function hasOnlyKeys(record: Record<string, unknown>, allowed: string[]): boolean {
  return Object.keys(record).every((key) => allowed.includes(key));
}

function asList(block: EmailContentBlock | null): EmailContentBlock[] {
  return block === null ? [] : [block];
}

function cloneBlock(block: EmailContentBlock): EmailContentBlock {
  switch (block.type) {
    case 'heading':
    case 'paragraph':
      return { type: block.type, content: block.content.map((run) => ({ ...run })) };

    case 'list':
      return { type: 'list', ordered: block.ordered, items: block.items.map((runs) => runs.map((run) => ({ ...run }))) };

    default:
      return { ...block };
  }
}
