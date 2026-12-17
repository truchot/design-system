'use client';

import { useLayoutEffect, useRef, useState, type PointerEvent as ReactPointerEvent } from 'react';
import { NodeViewWrapper, type NodeViewProps } from '@tiptap/react';
import { Button } from '../../primitives/button';
import { Upload } from '../../icons';
import { IMAGE_DEFAULT_BOX, IMAGE_GAP, boundedImageWidth } from '../model/imageGeometry';
import { PX_PER_PT } from '../model/PageGeometry';
import { ImageFileInput, uploadWithNotice, useImageEditing } from '../imageEditing';
import type { ImageAttributes } from './ImageBlock';

const DEFAULT_BOX = { width: IMAGE_DEFAULT_BOX.width * PX_PER_PT, height: IMAGE_DEFAULT_BOX.height * PX_PER_PT };
/** Une image en longueur, la forme la plus courante d'un logo : l'exemple montré tant qu'aucune image n'est déposée. */
const EXAMPLE = { width: DEFAULT_BOX.width, height: DEFAULT_BOX.width / 5 };

/** Nom accessible des poignées de redimensionnement, suivi du coin : « Redimensionner l'image (coin bas droit) ». */
export const RESIZE_HANDLE_LABEL = 'Redimensionner l’image';

/**
 * Les quatre coins du cadre, comme dans Figma. `towardsWidth` : le sens où la
 * souris agrandit l'image (à droite pour un coin droit, à gauche pour un coin gauche).
 */
const CORNERS = [
  { name: 'haut gauche', className: 'is-top is-left', towardsWidth: -1 },
  { name: 'haut droit', className: 'is-top is-right', towardsWidth: 1 },
  { name: 'bas gauche', className: 'is-bottom is-left', towardsWidth: -1 },
  { name: 'bas droit', className: 'is-bottom is-right', towardsWidth: 1 },
] as const;

/** « 150 × 55 » : la taille imprimée, en points, comme Figma l'affiche sous un calque sélectionné. */
function sizeLabel(width: number, ratio: number | null): string {
  return `${Math.round(width)} × ${ratio === null ? '–' : Math.round(width * ratio)}`;
}

/**
 * Le bloc Image dans l'éditeur, à la taille où il s'imprime : l'image de sa
 * variable ou de son fichier ; vide, il propose ses sources. Sélectionné, il
 * montre, comme Figma, un cadre fin, une poignée carrée à chaque coin et sa
 * taille dessous : glisser un coin change la largeur, la hauteur suit
 * (homothétie) ; un double-clic sur une poignée rend la taille par défaut.
 */
export function ImageBlockView({ node, updateAttributes, selected, editor }: NodeViewProps) {
  const { variable, src, width, align } = node.attrs as ImageAttributes;
  const images = useImageEditing();
  const picture = useRef<HTMLImageElement>(null);
  const [dragWidth, setDragWidth] = useState<number | null>(null);
  // Hauteur / largeur de l'image, et sa largeur dessinée à la taille par défaut : pour la taille affichée.
  const [ratio, setRatio] = useState<number | null>(null);
  const [defaultWidth, setDefaultWidth] = useState<number | null>(null);

  const imageVariable = variable ? images.variables.find((candidate) => candidate.key === variable) : undefined;
  const url = variable ? imageVariable?.url : src;
  const shownWidth = dragWidth ?? width;
  const resizable = editor.isEditable && selected && Boolean(url);

  const startResize = (towardsWidth: 1 | -1) => (event: ReactPointerEvent<HTMLButtonElement>) => {
    event.preventDefault();
    event.stopPropagation();
    const handle = event.currentTarget;
    handle.setPointerCapture?.(event.pointerId);
    const startX = event.clientX;
    const measured = (picture.current?.getBoundingClientRect().width ?? 0) / PX_PER_PT;
    const startWidth = width ?? (measured > 0 ? measured : IMAGE_DEFAULT_BOX.width);
    let next = startWidth;

    const move = (moved: PointerEvent) => {
      next = boundedImageWidth(startWidth + (towardsWidth * (moved.clientX - startX)) / PX_PER_PT);
      setDragWidth(next);
    };
    const end = () => {
      handle.removeEventListener('pointermove', move);
      handle.removeEventListener('pointerup', end);
      handle.removeEventListener('pointercancel', end);
      setDragWidth(null);
      updateAttributes({ width: next });
    };
    handle.addEventListener('pointermove', move);
    handle.addEventListener('pointerup', end);
    handle.addEventListener('pointercancel', end);
  };

  const labelWidth = shownWidth ?? defaultWidth;

  // À droite, l'image dit sa place (variables CSS) : le bloc suivant garde sa
  // ligne libre à droite et au moins la hauteur de l'image. Les variables vont
  // sur le parent de l'éditeur, que ProseMirror n'observe pas : modifier un de
  // ses nœuds (la page) le ferait redessiner, et la vue avec, sans fin.
  const frame = useRef<HTMLDivElement>(null);
  useLayoutEffect(() => {
    const wrapper = frame.current;
    const page = editor.view.dom.parentElement;
    if (!wrapper || !page || align !== 'right') return;
    const measure = () => {
      const box = wrapper.getBoundingClientRect();
      page.style.setProperty('--image-beside-width', `${box.width + IMAGE_GAP * PX_PER_PT}px`);
      page.style.setProperty('--image-beside-height', `${box.height}px`);
    };
    measure();
    const observer = typeof ResizeObserver === 'undefined' ? null : new ResizeObserver(measure);
    observer?.observe(wrapper);
    return () => {
      observer?.disconnect();
      page.style.removeProperty('--image-beside-width');
      page.style.removeProperty('--image-beside-height');
    };
  });

  return (
    <NodeViewWrapper
      ref={frame}
      className="image-block"
      data-type="image"
      data-align={align ?? undefined}
      contentEditable={false}
      style={align === 'right' ? undefined : { marginBottom: IMAGE_GAP * PX_PER_PT }}
    >
      {!variable && !src ? (
        <EmptyImage onVariable={(key) => updateAttributes({ variable: key, src: null })} onFile={(address) => updateAttributes({ src: address, variable: null })} />
      ) : url ? (
        <span className={dragWidth === null ? 'image-block-frame' : 'image-block-frame is-resizing'}>
          <img
            ref={picture}
            src={url}
            alt={imageVariable?.label ?? 'Image du document'}
            draggable={false}
            onLoad={(event) => {
              const loaded = event.currentTarget;
              if (loaded.naturalWidth > 0) setRatio(loaded.naturalHeight / loaded.naturalWidth);
              const drawn = loaded.getBoundingClientRect().width / PX_PER_PT;
              if (drawn > 0) setDefaultWidth(drawn);
            }}
            style={
              shownWidth === null
                ? { display: 'block', maxWidth: DEFAULT_BOX.width, maxHeight: DEFAULT_BOX.height, width: 'auto', height: 'auto' }
                : { display: 'block', width: `${shownWidth * PX_PER_PT}px`, height: 'auto' }
            }
          />
          {resizable && (
            <>
              {CORNERS.map((corner) => (
                <button
                  key={corner.name}
                  type="button"
                  aria-label={`${RESIZE_HANDLE_LABEL} (coin ${corner.name})`}
                  title="Glissez pour redimensionner (double-clic : taille par défaut)"
                  className={`image-block-handle ${corner.className}`}
                  onPointerDown={startResize(corner.towardsWidth)}
                  onDoubleClick={() => updateAttributes({ width: null })}
                />
              ))}
              {labelWidth !== null && (
                <span role="status" className="image-block-size">
                  {sizeLabel(labelWidth, ratio)}
                </span>
              )}
            </>
          )}
        </span>
      ) : (
        <div
          className="image-block-example"
          style={{ width: shownWidth === null ? EXAMPLE.width : shownWidth * PX_PER_PT, height: EXAMPLE.height }}
          title={url === null ? `Aucune image pour « ${imageVariable?.label ?? 'cette variable'} » : déposez-la pour qu’elle s’imprime ici.` : undefined}
        >
          {imageVariable?.label ?? 'Image'}
        </div>
      )}
    </NodeViewWrapper>
  );
}

/** Le bloc vide : les variables image de l'application, et le dépôt d'un fichier. */
function EmptyImage({ onVariable, onFile }: { onVariable: (key: string) => void; onFile: (url: string) => void }) {
  const { variables, uploadImage } = useImageEditing();
  const input = useRef<HTMLInputElement>(null);
  const [sending, setSending] = useState(false);

  return (
    <div className="image-block-empty">
      <p className="image-block-empty-title">Choisissez une image</p>
      <div className="image-block-empty-choices">
        {variables.map((candidate) => (
          <Button key={candidate.key} type="button" variant="outline" size="sm" onClick={() => onVariable(candidate.key)}>
            {candidate.label}
          </Button>
        ))}
        {uploadImage && (
          <>
            <Button type="button" variant="outline" size="sm" disabled={sending} onClick={() => input.current?.click()}>
              <Upload className="size-4" />
              Déposer une image
            </Button>
            <ImageFileInput
              ref={input}
              onFile={async (file) => {
                setSending(true);
                try {
                  const address = await uploadWithNotice(uploadImage, file);
                  if (address) onFile(address);
                } finally {
                  setSending(false);
                }
              }}
            />
          </>
        )}
      </div>
    </div>
  );
}
