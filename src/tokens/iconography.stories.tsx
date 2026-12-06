import type { Meta, StoryObj } from '@storybook/react-vite';
import { iconCatalog, iconLibrary } from './iconography';
import * as Icons from '../icons';
import type { IconType } from '../icons';

/** Every icon exported by @truchot/design-system/icons, looked up by its catalog name. */
const iconsByName: Record<string, IconType | undefined> = Icons;

const exportedIconCount = Object.keys(Icons).length;
const catalogIconCount = Object.values(iconCatalog).reduce(
  (count, icons) => count + Object.keys(icons).length,
  0
);

const categoryLabels: Record<string, string> = {
  actions: 'Actions',
  navigation: 'Navigation',
  feedback: 'Feedback & Alertes',
  content: 'Contenu & Documents',
  users: 'Utilisateurs & Organisations',
  communication: 'Communication',
  data: 'Data & Graphiques',
  security: 'Sécurité',
  layout: 'Layout & Devices',
  formatting: 'Formatage de texte',
  finance: 'Finance',
  misc: 'Divers',
};

function IconographyDisplay() {
  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '2rem' }}>
      {/* Header */}
      <div>
        <h2 style={{ fontSize: '1.25rem', fontWeight: 600, margin: 0, marginBottom: '0.5rem' }}>
          Iconographie
        </h2>
        <div
          style={{
            display: 'flex',
            gap: '1rem',
            fontSize: 13,
            color: '#666',
            flexWrap: 'wrap',
          }}
        >
          <span>
            Librairie :{' '}
            <strong style={{ color: '#333' }}>{iconLibrary.current}</strong>
          </span>
          <span>•</span>
          <span>{exportedIconCount} icônes exportées par @truchot/design-system/icons</span>
          <span>•</span>
          <span>{catalogIconCount} présentées ci-dessous</span>
        </div>
      </div>

      {/* Usage banner */}
      <div
        className="rounded-md"
        style={{
          padding: '0.75rem 1rem',
          backgroundColor: '#D2F2EA',
          border: '1px solid #40DAB6',
          fontSize: 13,
        }}
      >
        <strong>Utilisation :</strong> importer les icônes depuis <code>@truchot/design-system/icons</code>,
        jamais directement depuis <code>@phosphor-icons/react</code>. Les noms restent ceux de
        Lucide, l&apos;ancienne librairie ; survoler une icône affiche le composant Phosphor
        utilisé. Pour changer le dessin d&apos;une icône, modifier sa ligne dans{' '}
        <code>packages/icons/src/phosphor.ts</code>, puis le catalogue{' '}
        <code>@truchot/design-system/icons/catalog</code>.
      </div>

      {/* Icon catalog by category */}
      {Object.entries(iconCatalog).map(([category, icons]) => (
        <div key={category}>
          <h3
            style={{
              fontSize: '0.9rem',
              fontWeight: 600,
              margin: 0,
              marginBottom: '0.75rem',
              color: 'var(--foreground)',
              textTransform: 'uppercase',
              letterSpacing: '0.05em',
            }}
          >
            {categoryLabels[category] || category}
          </h3>
          <div style={{ display: 'flex', flexWrap: 'wrap', gap: '0.5rem' }}>
            {Object.entries(icons).map(([name, phosphorName]) => {
              const Icon = iconsByName[name];
              return (
                <div
                  key={name}
                  className="rounded-md"
                  style={{
                    display: 'flex',
                    flexDirection: 'column',
                    alignItems: 'center',
                    width: 80,
                    padding: '0.5rem 0.25rem',
                    border: '1px solid #e5e5e5',
                    backgroundColor: '#fafafa',
                  }}
                  title={`${name} → Phosphor : ${phosphorName}`}
                >
                  {Icon ? (
                    <Icon size={22} color="#333" />
                  ) : (
                    <div
                      className="rounded-sm"
                      style={{
                        width: 22,
                        height: 22,
                        backgroundColor: '#e5e5e5',
                      }}
                    />
                  )}
                  <div
                    style={{
                      fontSize: 9,
                      marginTop: 4,
                      color: '#666',
                      textAlign: 'center',
                      wordBreak: 'break-all',
                      lineHeight: 1.2,
                    }}
                  >
                    {name}
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      ))}
    </div>
  );
}

const meta = {
  title: 'Tokens/Iconographie',
  component: IconographyDisplay,
  parameters: {
    layout: 'padded',
  },
} satisfies Meta<typeof IconographyDisplay>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Iconographie: Story = {};
