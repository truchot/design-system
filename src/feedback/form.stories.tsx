import React from 'react';
import type { Meta, StoryObj } from '@storybook/react-vite';
import { useForm } from 'react-hook-form';
import {
  Form,
  FormField,
  FormItem,
  FormLabel,
  FormControl,
  FormDescription,
  FormMessage,
} from './form';
import { ControlledInput } from '../primitives/controlled-input';
import { Button } from '../primitives/button';

const meta = {
  title: 'Organismes/Form',
  component: Form,
  tags: ['autodocs'],
  parameters: { layout: 'centered' },
} satisfies Meta;

export default meta;
type Story = StoryObj;

function SimpleFormDemo() {
  const form = useForm({
    defaultValues: { name: '', email: '' },
  });

  return (
    <Form {...form}>
      <form
        onSubmit={form.handleSubmit(() => {})}
        className="w-80 space-y-6"
      >
        <FormField
          control={form.control}
          name="name"
          rules={{ required: 'Le nom est obligatoire.' }}
          render={({ field }) => (
            <FormItem>
              <FormLabel required>Nom</FormLabel>
              <FormControl>
                <ControlledInput placeholder="Jean Dupont" {...field} value={field.value ?? ''} />
              </FormControl>
              <FormDescription>Votre nom complet.</FormDescription>
              <FormMessage />
            </FormItem>
          )}
        />
        <FormField
          control={form.control}
          name="email"
          rules={{
            required: "L'email est obligatoire.",
            pattern: { value: /\S+@\S+\.\S+/, message: 'Email invalide.' },
          }}
          render={({ field }) => (
            <FormItem>
              <FormLabel required>Email</FormLabel>
              <FormControl>
                <ControlledInput type="email" placeholder="jean@exemple.fr" {...field} value={field.value ?? ''} />
              </FormControl>
              <FormMessage />
            </FormItem>
          )}
        />
        <Button type="submit">Envoyer</Button>
      </form>
    </Form>
  );
}

export const Default: Story = {
  render: () => <SimpleFormDemo />,
};

function FormWithErrorsDemo() {
  const form = useForm({
    defaultValues: { name: '', email: 'invalide' },
  });

  React.useEffect(() => {
    form.trigger();
  }, [form]);

  return (
    <Form {...form}>
      <form className="w-80 space-y-6">
        <FormField
          control={form.control}
          name="name"
          rules={{ required: 'Le nom est obligatoire.' }}
          render={({ field }) => (
            <FormItem>
              <FormLabel required>Nom</FormLabel>
              <FormControl>
                <ControlledInput {...field} value={field.value ?? ''} />
              </FormControl>
              <FormMessage />
            </FormItem>
          )}
        />
        <FormField
          control={form.control}
          name="email"
          rules={{
            pattern: { value: /\S+@\S+\.\S+/, message: 'Email invalide.' },
          }}
          render={({ field }) => (
            <FormItem>
              <FormLabel>Email</FormLabel>
              <FormControl>
                <ControlledInput {...field} value={field.value ?? ''} />
              </FormControl>
              <FormMessage />
            </FormItem>
          )}
        />
      </form>
    </Form>
  );
}

export const WithErrors: Story = {
  render: () => <FormWithErrorsDemo />,
};
