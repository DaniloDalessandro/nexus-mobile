import React from 'react';
import { render, fireEvent } from '@testing-library/react-native';
import { Text } from 'react-native';
import { EmptyState } from '@/components/ui/EmptyState';

describe('EmptyState', () => {
  it('renderiza título', async () => {
    const { getByText } = await render(<EmptyState title="Nenhum simulado encontrado" />);
    expect(getByText('Nenhum simulado encontrado')).toBeTruthy();
  });

  it('renderiza descrição quando fornecida', async () => {
    const { getByText } = await render(
      <EmptyState title="Vazio" description="Crie seu primeiro simulado." />,
    );
    expect(getByText('Crie seu primeiro simulado.')).toBeTruthy();
  });

  it('não renderiza descrição quando ausente', async () => {
    const { queryByText } = await render(<EmptyState title="Vazio" />);
    expect(queryByText('Crie seu primeiro simulado.')).toBeNull();
  });

  it('renderiza botão de ação quando fornecido', async () => {
    const onAction = jest.fn();
    const { getByText } = await render(
      <EmptyState title="Vazio" actionLabel="Criar simulado" onAction={onAction} />,
    );
    expect(getByText('Criar simulado')).toBeTruthy();
  });

  it('chama onAction ao pressionar botão', async () => {
    const onAction = jest.fn();
    const { getByTestId } = await render(
      <EmptyState title="Vazio" actionLabel="Nova tarefa" onAction={onAction} />,
    );
    fireEvent.press(getByTestId('paper-button'));
    expect(onAction).toHaveBeenCalledTimes(1);
  });

  it('não renderiza botão sem actionLabel', async () => {
    const { queryByTestId } = await render(<EmptyState title="Vazio" onAction={jest.fn()} />);
    expect(queryByTestId('paper-button')).toBeNull();
  });

  it('renderiza ícone quando fornecido', async () => {
    const icon = <Text testID="custom-icon">📭</Text>;
    const { getByTestId } = await render(<EmptyState title="Vazio" icon={icon} />);
    expect(getByTestId('custom-icon')).toBeTruthy();
  });
});
