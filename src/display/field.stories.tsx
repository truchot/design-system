import type { Meta, StoryObj } from '@storybook/react-vite';
import {
  Field,
  FieldLabel,
  FieldDescription,
  FieldError,
  FieldGroup,
  FieldSet,
  FieldLegend,
  FieldSeparator,
  FieldContent,
  FieldTitle,
} from './field';
import { Input } from '../primitives/input';
import { Checkbox } from '../primitives/checkbox';
import { Switch } from '../primitives/switch';

/**
 * Champ de formulaire : libellé, contrôle, description et erreur.
 *
 * Règles :
 * - `data-invalid` sur `Field` met le libellé en rouge ; `aria-invalid` sur le contrôle met sa bordure en rouge.
 * - Une erreur affichée masque la description du même champ : les deux ne s'affichent jamais ensemble.
 * - `data-disabled` sur `Field` grise le libellé ; le contrôle reçoit `disabled`.
 */
const meta = {
  title: 'Molécules/Field',
  component: Field,
  tags: ['autodocs'],
  parameters: { layout: 'centered' },
} satisfies Meta<typeof Field>;

export default meta;
type Story = StoryObj<typeof meta>;

/** Libellé et champ, sans rien d'autre. */
export const Default: Story = {
  render: () => (
    <div className="w-80">
      <Field>
        <FieldLabel htmlFor="default-name">Nom de l’organisme</FieldLabel>
        <Input id="default-name" placeholder="Formation Excellence" />
      </Field>
    </div>
  ),
};

/** Une description aide à remplir le champ. */
export const WithDescription: Story = {
  render: () => (
    <div className="w-80">
      <Field>
        <FieldLabel htmlFor="description-siret">SIRET</FieldLabel>
        <Input id="description-siret" inputMode="numeric" placeholder="732 829 320 00074" />
        <FieldDescription>14 chiffres.</FieldDescription>
      </Field>
    </div>
  ),
};

/** Libellé, champ et description regroupés dans `FieldContent`. */
export const Vertical: Story = {
  render: () => (
    <div className="w-80">
      <Field orientation="vertical">
        <FieldLabel htmlFor="name">Nom complet</FieldLabel>
        <FieldContent>
          <Input id="name" placeholder="Jean Dupont" />
          <FieldDescription>Entrez votre nom tel qu'il apparaît sur vos documents officiels.</FieldDescription>
        </FieldContent>
      </Field>
    </div>
  ),
};

/** Erreur sans description. */
export const WithError: Story = {
  render: () => (
    <div className="w-80">
      <Field orientation="vertical" data-invalid="true">
        <FieldLabel htmlFor="required">Champ obligatoire</FieldLabel>
        <FieldContent>
          <Input id="required" aria-invalid />
          <FieldError>Ce champ est obligatoire.</FieldError>
        </FieldContent>
      </Field>
    </div>
  ),
};

/** L'erreur prend la place de la description : elle ne s'affiche plus tant que l'erreur est là. */
export const WithErrorReplacingDescription: Story = {
  render: () => (
    <div className="w-80">
      <Field orientation="vertical" data-invalid="true">
        <FieldLabel htmlFor="siret">SIRET</FieldLabel>
        <Input id="siret" aria-invalid defaultValue="1234" />
        <FieldDescription>14 chiffres.</FieldDescription>
        <FieldError>Le SIRET compte 14 chiffres. Vous le trouverez sur l’avis de situation INSEE de votre organisme.</FieldError>
      </Field>
    </div>
  ),
};

/** Plusieurs erreurs passées par `errors` : une liste, sans doublon. */
export const WithSeveralErrors: Story = {
  render: () => (
    <div className="w-80">
      <Field data-invalid="true">
        <FieldLabel htmlFor="password">Mot de passe</FieldLabel>
        <Input id="password" type="password" aria-invalid defaultValue="abc" />
        <FieldDescription>12 caractères au moins.</FieldDescription>
        <FieldError
          errors={[
            { message: 'Au moins 12 caractères.' },
            { message: 'Au moins un chiffre.' },
            { message: 'Au moins 12 caractères.' },
          ]}
        />
      </Field>
    </div>
  ),
};

/** Champ désactivé : libellé grisé, champ non modifiable. */
export const Disabled: Story = {
  render: () => (
    <div className="w-80">
      <Field data-disabled="true">
        <FieldLabel htmlFor="disabled-email">E-mail</FieldLabel>
        <Input id="disabled-email" disabled defaultValue="camille@example.fr" />
        <FieldDescription>Modifiable par le propriétaire de l’organisme.</FieldDescription>
      </Field>
    </div>
  ),
};

/** Libellé et champ sur une ligne. */
export const Horizontal: Story = {
  render: () => (
    <div className="w-96">
      <Field orientation="horizontal">
        <FieldLabel htmlFor="email">Email</FieldLabel>
        <FieldContent>
          <Input id="email" type="email" placeholder="jean@exemple.fr" />
        </FieldContent>
      </Field>
    </div>
  ),
};

/** Case à cocher ou interrupteur, avec description à côté du contrôle. */
export const HorizontalWithControl: Story = {
  render: () => (
    <div className="flex w-96 flex-col gap-6">
      <Field orientation="horizontal">
        <Checkbox id="convocation" defaultChecked />
        <FieldContent>
          <FieldLabel htmlFor="convocation">Envoyer la convocation</FieldLabel>
          <FieldDescription>Un e-mail part vers chaque apprenant.</FieldDescription>
        </FieldContent>
      </Field>
      <Field orientation="horizontal">
        <FieldContent>
          <FieldLabel htmlFor="notifications">Notifications</FieldLabel>
          <FieldDescription>Recevoir un e-mail à chaque signature.</FieldDescription>
        </FieldContent>
        <Switch id="notifications" />
      </Field>
      <Field orientation="horizontal" data-invalid="true">
        <Checkbox id="consent" aria-invalid />
        <FieldContent>
          <FieldLabel htmlFor="consent">J’accepte les conditions</FieldLabel>
          <FieldDescription>Obligatoire pour continuer.</FieldDescription>
          <FieldError>Cochez la case pour continuer.</FieldError>
        </FieldContent>
      </Field>
    </div>
  ),
};

/** Vertical sur petit écran, horizontal dès que le `FieldGroup` est assez large. */
export const Responsive: Story = {
  render: () => (
    <div className="w-[36rem]">
      <FieldGroup>
        <Field orientation="responsive">
          <FieldLabel htmlFor="responsive-city">Ville</FieldLabel>
          <Input id="responsive-city" placeholder="Lyon" />
        </Field>
      </FieldGroup>
    </div>
  ),
};

/** Carte de choix : le libellé entoure le champ, et se colore quand la case est cochée. */
export const ChoiceCard: Story = {
  render: () => (
    <div className="flex w-96 flex-col gap-3">
      <FieldLabel htmlFor="card-intra">
        <Field orientation="horizontal">
          <FieldContent>
            <FieldTitle>Intra-entreprise</FieldTitle>
            <FieldDescription>Une seule entreprise, ses salariés.</FieldDescription>
          </FieldContent>
          <Checkbox id="card-intra" defaultChecked />
        </Field>
      </FieldLabel>
      <FieldLabel htmlFor="card-inter">
        <Field orientation="horizontal">
          <FieldContent>
            <FieldTitle>Inter-entreprises</FieldTitle>
            <FieldDescription>Plusieurs entreprises dans la même session.</FieldDescription>
          </FieldContent>
          <Checkbox id="card-inter" />
        </Field>
      </FieldLabel>
    </div>
  ),
};

/** Groupe de champs sous une légende, avec un séparateur. */
export const FieldSetWithGroup: Story = {
  render: () => (
    <div className="w-80">
      <FieldSet>
        <FieldLegend>Informations personnelles</FieldLegend>
        <FieldGroup>
          <Field>
            <FieldTitle>Prénom</FieldTitle>
            <FieldContent>
              <Input defaultValue="Jean" />
            </FieldContent>
          </Field>
          <FieldSeparator>ou</FieldSeparator>
          <Field>
            <FieldTitle>Nom</FieldTitle>
            <FieldContent>
              <Input defaultValue="Dupont" />
            </FieldContent>
          </Field>
        </FieldGroup>
      </FieldSet>
    </div>
  ),
};

/** Légende au format d'un libellé, avec sa description (ici, une liste de cases). */
export const FieldSetLabelLegend: Story = {
  render: () => (
    <div className="w-80">
      <FieldSet>
        <FieldLegend variant="label">Modalités</FieldLegend>
        <FieldDescription>Cochez tout ce qui s’applique.</FieldDescription>
        <FieldGroup data-slot="checkbox-group">
          <Field orientation="horizontal">
            <Checkbox id="presentiel" defaultChecked />
            <FieldLabel htmlFor="presentiel">Présentiel</FieldLabel>
          </Field>
          <Field orientation="horizontal">
            <Checkbox id="distanciel" />
            <FieldLabel htmlFor="distanciel">Distanciel</FieldLabel>
          </Field>
        </FieldGroup>
      </FieldSet>
    </div>
  ),
};

/** Tous les états côte à côte. */
export const AllStates: Story = {
  parameters: { layout: 'padded' },
  render: () => (
    <div className="grid w-[56rem] grid-cols-3 gap-x-8 gap-y-10">
      <Field>
        <FieldLabel htmlFor="all-default">Par défaut</FieldLabel>
        <Input id="all-default" placeholder="Formation Excellence" />
      </Field>
      <Field>
        <FieldLabel htmlFor="all-filled">Rempli</FieldLabel>
        <Input id="all-filled" defaultValue="Formation Excellence" />
      </Field>
      <Field>
        <FieldLabel htmlFor="all-description">Avec description</FieldLabel>
        <Input id="all-description" defaultValue="73282932000074" />
        <FieldDescription>14 chiffres.</FieldDescription>
      </Field>
      <Field data-invalid="true">
        <FieldLabel htmlFor="all-error">En erreur</FieldLabel>
        <Input id="all-error" aria-invalid />
        <FieldError>Ce champ est obligatoire.</FieldError>
      </Field>
      <Field data-invalid="true">
        <FieldLabel htmlFor="all-error-description">Erreur à la place de la description</FieldLabel>
        <Input id="all-error-description" aria-invalid defaultValue="1234" />
        <FieldDescription>14 chiffres.</FieldDescription>
        <FieldError>Le SIRET compte 14 chiffres. Vous le trouverez sur l’avis de situation INSEE de votre organisme.</FieldError>
      </Field>
      <Field data-invalid="true">
        <FieldLabel htmlFor="all-errors">Plusieurs erreurs</FieldLabel>
        <Input id="all-errors" type="password" aria-invalid defaultValue="abc" />
        <FieldError errors={[{ message: 'Au moins 12 caractères.' }, { message: 'Au moins un chiffre.' }]} />
      </Field>
      <Field data-disabled="true">
        <FieldLabel htmlFor="all-disabled">Désactivé</FieldLabel>
        <Input id="all-disabled" disabled defaultValue="camille@example.fr" />
        <FieldDescription>Modifiable par le propriétaire.</FieldDescription>
      </Field>
      <Field orientation="horizontal">
        <Checkbox id="all-checkbox" defaultChecked />
        <FieldContent>
          <FieldLabel htmlFor="all-checkbox">Case cochée</FieldLabel>
          <FieldDescription>Description à côté du contrôle.</FieldDescription>
        </FieldContent>
      </Field>
      <Field orientation="horizontal" data-invalid="true">
        <Checkbox id="all-checkbox-error" aria-invalid />
        <FieldContent>
          <FieldLabel htmlFor="all-checkbox-error">Case en erreur</FieldLabel>
          <FieldDescription>Obligatoire.</FieldDescription>
          <FieldError>Cochez la case pour continuer.</FieldError>
        </FieldContent>
      </Field>
    </div>
  ),
};

/** Le décalage du texte dans un champ (`px-4` de `Input`) : libellé, description et erreur s'alignent dessus. */
const INSET = 'ps-4';

/**
 * Essai : libellé, description et erreur alignés sur le texte du champ, décalés
 * du même retrait que le padding horizontal de `Input`. À gauche, l'alignement
 * actuel (sur le bord du champ) ; à droite, l'essai.
 */
export const AlignedOnInputText: Story = {
  name: 'Essai : aligné sur le texte du champ',
  render: () => (
    <div className="grid grid-cols-2 gap-8">
      {[false, true].map((inset) => (
        <div key={String(inset)} className="flex w-60 flex-col gap-7">
          <p className="text-muted-foreground text-xs">{inset ? 'Aligné sur le texte du champ' : 'Actuel : aligné sur le bord'}</p>
          <Field>
            <FieldLabel htmlFor={`inset-${inset}-name`} className={inset ? INSET : undefined}>
              Nom de l’organisme
            </FieldLabel>
            <Input id={`inset-${inset}-name`} placeholder="Formation Excellence" />
          </Field>
          <Field>
            <FieldLabel htmlFor={`inset-${inset}-siret`} className={inset ? INSET : undefined}>
              SIRET
            </FieldLabel>
            <Input id={`inset-${inset}-siret`} inputMode="numeric" placeholder="732 829 320 00074" />
            <FieldDescription className={inset ? INSET : undefined}>14 chiffres, sans espace.</FieldDescription>
          </Field>
          <Field data-invalid>
            <FieldLabel htmlFor={`inset-${inset}-email`} className={inset ? INSET : undefined}>
              E-mail de contact
            </FieldLabel>
            <Input id={`inset-${inset}-email`} aria-invalid defaultValue="contact@" />
            <FieldError className={inset ? INSET : undefined}>Saisissez une adresse e-mail complète.</FieldError>
          </Field>
        </div>
      ))}
    </div>
  ),
};
