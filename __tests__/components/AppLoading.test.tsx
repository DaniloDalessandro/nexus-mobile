import React from 'react';
import { render } from '@testing-library/react-native';
import { AppLoading } from '../../src/components/ui/AppLoading';

describe('AppLoading', () => {
  it('renderiza sem mensagem', async () => {
    // AppLoading renders without crashing when no props given
    const { toJSON } = await render(<AppLoading />);
    expect(toJSON()).toBeTruthy();
  });

  it('renderiza com mensagem de carregamento', async () => {
    const { getByText } = await render(
      <AppLoading message="Carregando simulados..." />,
    );
    expect(getByText('Carregando simulados...')).toBeTruthy();
  });

  it('renderiza em modo fullScreen', async () => {
    const { toJSON } = await render(
      <AppLoading fullScreen message="Aguarde..." />,
    );
    expect(toJSON()).toBeTruthy();
  });

  it('renderiza com size small', async () => {
    const { toJSON } = await render(<AppLoading size="small" />);
    expect(toJSON()).toBeTruthy();
  });
});
