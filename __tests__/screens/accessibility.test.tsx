import React from 'react';
import { render, fireEvent } from '@testing-library/react-native';
import { AppButton } from '@/components/ui/AppButton';
import { ProgressBar } from '@/components/ui/ProgressBar';
import { Avatar } from '@/components/ui/Avatar';
import { EmptyState } from '@/components/ui/EmptyState';

jest.mock('expo-image', () => {
  // eslint-disable-next-line @typescript-eslint/no-require-imports
  const React = require('react');
  // eslint-disable-next-line @typescript-eslint/no-require-imports
  const { Image } = require('react-native');
  return { Image: (props: any) => React.createElement(Image, props) };
});

function getProgressBarNode(tree: any): any {
  if (!tree) return null;
  if (tree.props?.accessibilityRole === 'progressbar') return tree;
  if (Array.isArray(tree.children)) {
    for (const child of tree.children) {
      const found = getProgressBarNode(child);
      if (found) return found;
    }
  }
  return null;
}

describe('Acessibilidade — AppButton', () => {
  it('accessibilityLabel correto', async () => {
    const { getByLabelText } = await render(
      <AppButton accessibilityLabel="Fazer login">Entrar</AppButton>,
    );
    expect(getByLabelText('Fazer login')).toBeTruthy();
  });

  it('não chama onPress quando disabled=true', async () => {
    const onPress = jest.fn();
    const { getByTestId } = await render(
      <AppButton disabled onPress={onPress} accessibilityLabel="Botão">
        Ação
      </AppButton>,
    );
    fireEvent.press(getByTestId('paper-button'));
    expect(onPress).not.toHaveBeenCalled();
  });
});

describe('Acessibilidade — ProgressBar', () => {
  it('tem accessibilityRole progressbar', async () => {
    const { toJSON } = await render(<ProgressBar progress={0.6} />);
    const node = getProgressBarNode(toJSON());
    expect(node).toBeTruthy();
    expect(node.props.accessibilityRole).toBe('progressbar');
  });

  it('accessibilityValue.now corresponde ao progresso', async () => {
    const { toJSON } = await render(<ProgressBar progress={0.8} />);
    const node = getProgressBarNode(toJSON());
    expect(node.props.accessibilityValue.now).toBe(80);
  });

  it('accessibilityValue.min é 0', async () => {
    const { toJSON } = await render(<ProgressBar progress={0.5} />);
    const node = getProgressBarNode(toJSON());
    expect(node.props.accessibilityValue.min).toBe(0);
  });

  it('accessibilityValue.max é 100', async () => {
    const { toJSON } = await render(<ProgressBar progress={0.5} />);
    const node = getProgressBarNode(toJSON());
    expect(node.props.accessibilityValue.max).toBe(100);
  });
});

describe('Acessibilidade — Avatar', () => {
  it('accessibilityLabel inclui nome do usuário', async () => {
    const { getByLabelText } = await render(<Avatar name="Maria Santos" />);
    expect(getByLabelText('Avatar de Maria Santos')).toBeTruthy();
  });

  it('accessibilityLabel genérico sem nome', async () => {
    const { getByLabelText } = await render(<Avatar />);
    expect(getByLabelText('Avatar')).toBeTruthy();
  });
});

describe('Acessibilidade — EmptyState', () => {
  it('botão de ação tem accessibilityLabel correto', async () => {
    const { getByLabelText } = await render(
      <EmptyState title="Vazio" actionLabel="Criar novo" onAction={jest.fn()} />,
    );
    expect(getByLabelText('Criar novo')).toBeTruthy();
  });
});
