import type { Meta, StoryObj } from '@storybook/react-vite';
import { FileText, MoreHorizontal, Star } from '../icons';
import { Button } from '../primitives/button';
import {
  Item,
  ItemMedia,
  ItemContent,
  ItemTitle,
  ItemDescription,
  ItemActions,
  ItemGroup,
  ItemSeparator,
  ItemHeader,
  ItemFooter,
} from './item';

const meta = {
  title: 'Molécules/Item',
  component: Item,
  tags: ['autodocs'],
  parameters: { layout: 'centered' },
} satisfies Meta<typeof Item>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Default: Story = {
  render: () => (
    <div className="w-96">
      <Item>
        <ItemMedia variant="icon">
          <FileText className="size-4" />
        </ItemMedia>
        <ItemContent>
          <ItemTitle>Document de formation</ItemTitle>
          <ItemDescription>Mis à jour il y a 2 heures</ItemDescription>
        </ItemContent>
        <ItemActions>
          <Button variant="ghost" size="icon" className="size-7">
            <MoreHorizontal className="size-4" />
          </Button>
        </ItemActions>
      </Item>
    </div>
  ),
};

export const CardVariant: Story = {
  render: () => (
    <div className="w-96">
      <Item variant="card">
        <ItemMedia variant="icon">
          <Star className="size-4 text-yellow-500" />
        </ItemMedia>
        <ItemContent>
          <ItemTitle>Certification Qualiopi</ItemTitle>
          <ItemDescription>Processus qualité validé</ItemDescription>
        </ItemContent>
      </Item>
    </div>
  ),
};

export const GroupWithSeparator: Story = {
  render: () => (
    <div className="w-96 rounded-md border">
      <ItemGroup>
        <Item size="sm">
          <ItemContent>
            <ItemTitle>Élément 1</ItemTitle>
            <ItemDescription>Description du premier élément</ItemDescription>
          </ItemContent>
        </Item>
        <ItemSeparator />
        <Item size="sm">
          <ItemContent>
            <ItemTitle>Élément 2</ItemTitle>
            <ItemDescription>Description du deuxième élément</ItemDescription>
          </ItemContent>
        </Item>
        <ItemSeparator />
        <Item size="sm">
          <ItemContent>
            <ItemTitle>Élément 3</ItemTitle>
            <ItemDescription>Description du troisième élément</ItemDescription>
          </ItemContent>
        </Item>
      </ItemGroup>
    </div>
  ),
};

export const WithHeaderAndFooter: Story = {
  render: () => (
    <div className="w-96">
      <Item variant="outline">
        <ItemHeader>
          <span className="text-xs text-muted-foreground">12 janv. 2025</span>
          <span className="text-xs font-medium text-green-600">Complété</span>
        </ItemHeader>
        <ItemMedia variant="icon">
          <FileText className="size-4" />
        </ItemMedia>
        <ItemContent>
          <ItemTitle>Rapport annuel</ItemTitle>
          <ItemDescription>Bilan des formations de l'année</ItemDescription>
        </ItemContent>
        <ItemFooter>
          <span className="text-xs text-muted-foreground">3 participants</span>
        </ItemFooter>
      </Item>
    </div>
  ),
};
