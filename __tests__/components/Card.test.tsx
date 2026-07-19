import React from 'react';
import { render } from '@testing-library/react-native';
import { Text } from 'react-native';
import { Card } from '@/components/ui/Card';

describe('Card', () => {
  it('renderiza children', async () => {
    const { getByText } = await render(
      <Card>
        <Text>Conteúdo do card</Text>
      </Card>,
    );
    expect(getByText('Conteúdo do card')).toBeTruthy();
  });

  it('renderiza múltiplos filhos', async () => {
    const { getByText } = await render(
      <Card>
        <Text>Título</Text>
        <Text>Descrição</Text>
      </Card>,
    );
    expect(getByText('Título')).toBeTruthy();
    expect(getByText('Descrição')).toBeTruthy();
  });

  it('aceita testID via rest props', async () => {
    const { getByTestId } = await render(
      <Card testID="my-card">
        <Text>OK</Text>
      </Card>,
    );
    expect(getByTestId('my-card')).toBeTruthy();
  });
});
