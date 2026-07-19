import React from 'react';
import { render } from '@testing-library/react-native';
import { Badge } from '@/components/ui/Badge';
import { ProgressBar } from '@/components/ui/ProgressBar';
import { Card } from '@/components/ui/Card';
import { EmptyState } from '@/components/ui/EmptyState';
import { Text } from 'react-native';

describe('Snapshots', () => {
  it('Badge default', async () => {
    const { toJSON } = await render(<Badge>Publicado</Badge>);
    expect(toJSON()).toMatchSnapshot();
  });

  it('Badge destructive', async () => {
    const { toJSON } = await render(<Badge variant="destructive">Erro</Badge>);
    expect(toJSON()).toMatchSnapshot();
  });

  it('Badge success', async () => {
    const { toJSON } = await render(<Badge variant="success">Concluído</Badge>);
    expect(toJSON()).toMatchSnapshot();
  });

  it('ProgressBar 50%', async () => {
    const { toJSON } = await render(<ProgressBar progress={0.5} />);
    expect(toJSON()).toMatchSnapshot();
  });

  it('ProgressBar 0%', async () => {
    const { toJSON } = await render(<ProgressBar progress={0} />);
    expect(toJSON()).toMatchSnapshot();
  });

  it('ProgressBar 100%', async () => {
    const { toJSON } = await render(<ProgressBar progress={1} />);
    expect(toJSON()).toMatchSnapshot();
  });

  it('Card com conteúdo', async () => {
    const { toJSON } = await render(
      <Card>
        <Text>Conteúdo</Text>
      </Card>,
    );
    expect(toJSON()).toMatchSnapshot();
  });

  it('EmptyState simples', async () => {
    const { toJSON } = await render(<EmptyState title="Nenhum resultado" />);
    expect(toJSON()).toMatchSnapshot();
  });

  it('EmptyState com descrição', async () => {
    const { toJSON } = await render(
      <EmptyState title="Lista vazia" description="Nenhum item encontrado." />,
    );
    expect(toJSON()).toMatchSnapshot();
  });
});
