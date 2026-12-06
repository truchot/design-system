import type { Meta, StoryObj } from '@storybook/react-vite';
import { useState } from 'react';
import { ContentSheet } from './content-sheet';
import { SheetHeader, SheetBody, SheetFooter } from './sheet';
import { Button } from '../primitives/button';
import { Megaphone, Check, Loader2 } from '../icons';

const meta = {
  title: 'Organismes/ContentSheet',
  component: ContentSheet,
  tags: ['autodocs'],
  parameters: { layout: 'centered' },
} satisfies Meta;

export default meta;
type Story = StoryObj;

/**
 * Pattern réel d'utilisation : header (icône + titre en ligne),
 * body scrollable, footer avec boutons d'action.
 * Reproduit le pattern QualiopiSheet tel qu'utilisé dans l'application.
 */
function ContentSheetDemo() {
  const [open, setOpen] = useState(false);

  return (
    <>
      <Button variant="outline" onClick={() => setOpen(true)}>
        Ouvrir le panneau
      </Button>
      <ContentSheet isOpen={open} onOpenChange={setOpen} title="Informer ses prospects">
        <SheetHeader className="flex flex-row items-center gap-2 bg-transparent">
          <Megaphone className="size-5" />
          <h3 className="text-xl font-medium">Informer ses prospects</h3>
        </SheetHeader>

        <SheetBody>
          <div className="space-y-4">
            <div className="rounded-md border p-4">
              <h3 className="font-medium">Informations générales</h3>
              <p className="mt-1 text-sm text-muted-foreground">
                Durée : 3 jours · Participants : 12 max · Niveau : Avancé
              </p>
            </div>
            <div className="rounded-md border p-4">
              <h3 className="font-medium">Programme</h3>
              <p className="mt-1 text-sm text-muted-foreground">
                Hooks avancés, Patterns de composition, Performance, Testing.
              </p>
            </div>
            {Array.from({ length: 5 }, (_, i) => (
              <div key={i} className="rounded-md border p-4">
                <h3 className="font-medium">Section {i + 3}</h3>
                <p className="mt-1 text-sm text-muted-foreground">
                  Contenu scrollable pour démontrer le défilement vertical.
                </p>
              </div>
            ))}
          </div>
        </SheetBody>

        <SheetFooter className="bg-transparent">
          <div className="flex justify-end gap-3">
            <Button variant="ghost" onClick={() => setOpen(false)}>
              Annuler
            </Button>
            <Button className="bg-black text-white hover:bg-gray-800">
              <Check className="size-4 opacity-50" />
              Enregistrer les informations
            </Button>
          </div>
        </SheetFooter>
      </ContentSheet>
    </>
  );
}

export const Default: Story = {
  render: () => <ContentSheetDemo />,
};

function LeftSideDemo() {
  const [open, setOpen] = useState(false);

  return (
    <>
      <Button variant="outline" onClick={() => setOpen(true)}>
        Ouvrir à gauche
      </Button>
      <ContentSheet isOpen={open} onOpenChange={setOpen} title="Navigation" side="left">
        <SheetBody>
          <h2 className="mb-4 text-lg font-semibold">Menu</h2>
          <nav className="space-y-2">
            {['Accueil', 'Formations', 'Formateurs', 'Documents', 'Paramètres'].map((item) => (
              <div key={item} className="rounded-md p-2 text-sm hover:bg-accent cursor-pointer">
                {item}
              </div>
            ))}
          </nav>
        </SheetBody>
      </ContentSheet>
    </>
  );
}

export const LeftSide: Story = {
  render: () => <LeftSideDemo />,
};

/**
 * Second panneau ouvert depuis le premier (`stacked`) : il s'empile par-dessus,
 * un peu plus étroit sur desktop et plus bas sur mobile, pour laisser voir le
 * panneau d'origine. Le fermer ramène au premier.
 */
function StackedContentSheetDemo() {
  const [open, setOpen] = useState(false);
  const [stackedOpen, setStackedOpen] = useState(false);

  return (
    <>
      <Button variant="outline" onClick={() => setOpen(true)}>
        Ouvrir le panneau
      </Button>
      <ContentSheet isOpen={open} onOpenChange={setOpen} title="Formateurs et intervenants">
        <SheetHeader className="flex flex-row items-center gap-2 bg-transparent">
          <h3 className="text-xl font-medium">Formateurs et intervenants</h3>
        </SheetHeader>
        <SheetBody>
          <div className="rounded-md border p-4">
            <h3 className="font-medium">Camille Martin</h3>
            <p className="mt-1 text-sm text-muted-foreground">Intervenante externe</p>
            <Button className="mt-3" variant="outline" onClick={() => setStackedOpen(true)}>
              Préparer le contrat
            </Button>
          </div>
        </SheetBody>
        <ContentSheet isOpen={stackedOpen} onOpenChange={setStackedOpen} title="Contrat de sous-traitance" stacked>
          <SheetHeader className="flex flex-row items-center gap-2 bg-transparent">
            <h3 className="text-xl font-medium">Contrat de sous-traitance de Camille Martin</h3>
          </SheetHeader>
          <SheetBody>
            <p className="text-sm text-muted-foreground">Le panneau des intervenants reste visible dessous.</p>
          </SheetBody>
          <SheetFooter className="bg-transparent">
            <div className="flex justify-end gap-3">
              <Button variant="ghost" onClick={() => setStackedOpen(false)}>
                Annuler
              </Button>
            </div>
          </SheetFooter>
        </ContentSheet>
      </ContentSheet>
    </>
  );
}

export const Stacked: Story = {
  render: () => <StackedContentSheetDemo />,
};
