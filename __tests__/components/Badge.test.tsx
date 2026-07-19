import React from 'react';
import { render } from '@testing-library/react-native';
import { Badge } from '@/components/ui/Badge';

describe('Badge', () => {
  it('renderiza texto', async () => {
    const { getByText } = await render(<Badge>Publicado</Badge>);
    expect(getByText('Publicado')).toBeTruthy();
  });

  it('renderiza variante default', async () => {
    const { getByText } = await render(<Badge variant="default">Ativo</Badge>);
    expect(getByText('Ativo')).toBeTruthy();
  });

  it('renderiza variante destructive', async () => {
    const { getByText } = await render(<Badge variant="destructive">Erro</Badge>);
    expect(getByText('Erro')).toBeTruthy();
  });

  it('renderiza variante success', async () => {
    const { getByText } = await render(<Badge variant="success">Concluído</Badge>);
    expect(getByText('Concluído')).toBeTruthy();
  });

  it('renderiza variante warning', async () => {
    const { getByText } = await render(<Badge variant="warning">Pendente</Badge>);
    expect(getByText('Pendente')).toBeTruthy();
  });

  it('renderiza variante secondary', async () => {
    const { getByText } = await render(<Badge variant="secondary">Rascunho</Badge>);
    expect(getByText('Rascunho')).toBeTruthy();
  });

  it('renderiza variante outline', async () => {
    const { getByText } = await render(<Badge variant="outline">Privado</Badge>);
    expect(getByText('Privado')).toBeTruthy();
  });
});
