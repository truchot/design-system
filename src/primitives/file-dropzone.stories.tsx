import type { Meta, StoryObj } from '@storybook/react-vite';
import { useRef, useState } from 'react';
import { FileDropzone } from './file-dropzone';

const meta = {
  title: 'Molécules/FileDropzone',
  component: FileDropzone,
  tags: ['autodocs'],
  parameters: { layout: 'padded' },
} satisfies Meta<typeof FileDropzone>;

export default meta;
type Story = StoryObj;

export const Basic: Story = {
  render: () => (
    <div className="w-96 max-w-full">
      <FileDropzone
        accept={['application/pdf', 'image/png', 'image/jpeg']}
        maxSizeMB={5}
        description="PDF, PNG ou JPEG"
        onUpload={() => new Promise((r) => setTimeout(r, 1200))}
      />
    </div>
  ),
};

export const WithProgress: Story = {
  render: () => {
    const [progress, setProgress] = useState<number | undefined>(undefined);
    return (
      <div className="w-96 max-w-full">
        <FileDropzone
          accept={['application/pdf']}
          maxSizeMB={10}
          description="PDF uniquement"
          progress={progress}
          onUpload={() =>
            new Promise<void>((resolve) => {
              let p = 0;
              setProgress(0);
              const id = setInterval(() => {
                p += 20;
                setProgress(p);
                if (p >= 100) {
                  clearInterval(id);
                  setTimeout(() => {
                    setProgress(undefined);
                    resolve();
                  }, 300);
                }
              }, 250);
            })
          }
        />
      </div>
    );
  },
};

export const Disabled: Story = {
  render: () => (
    <div className="w-96 max-w-full">
      <FileDropzone disabled description="Indisponible" onUpload={() => {}} />
    </div>
  ),
};

/** Toute la carte reçoit le fichier ; le fichier déjà posé, l'encart n'apparaît que pendant un glisser-déposer. */
export const DropOnTheWholeCard: Story = {
  render: () => {
    const card = useRef<HTMLDivElement>(null);
    const [file, setFile] = useState<string | null>('logo.png');
    return (
      <div ref={card} className="w-96 max-w-full space-y-3 rounded-xl border p-6">
        <p className="text-sm font-medium">Glissez un fichier n’importe où sur cette carte</p>
        {file && <p className="text-muted-foreground text-sm">Fichier actuel : {file}</p>}
        <FileDropzone
          dropTarget={card}
          revealOnDrag={Boolean(file)}
          label={file ? 'Remplacer le fichier' : 'Glissez un fichier ici ou cliquez pour parcourir'}
          onUpload={(f) => new Promise<void>((r) => setTimeout(() => { setFile(f.name); r(); }, 800))}
        />
      </div>
    );
  },
};
