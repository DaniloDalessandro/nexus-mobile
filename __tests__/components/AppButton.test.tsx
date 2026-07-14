import React from 'react';
import { render, fireEvent } from '@testing-library/react-native';
import { AppButton } from '../../src/components/ui/AppButton';

describe('AppButton', () => {
  it('renderiza com texto filho', async () => {
    const { getByText } = await render(<AppButton>Entrar</AppButton>);
    expect(getByText('Entrar')).toBeTruthy();
  });

  it('chama onPress ao tocar', async () => {
    const onPress = jest.fn();
    const { getByTestId } = await render(
      <AppButton onPress={onPress}>Criar conta</AppButton>,
    );
    await fireEvent.press(getByTestId('paper-button'));
    expect(onPress).toHaveBeenCalledTimes(1);
  });

  it('não chama onPress quando disabled', async () => {
    const onPress = jest.fn();
    const { getByTestId } = await render(
      <AppButton onPress={onPress} disabled>
        Salvar
      </AppButton>,
    );
    await fireEvent.press(getByTestId('paper-button'));
    expect(onPress).not.toHaveBeenCalled();
  });

  it('não chama onPress quando loading', async () => {
    const onPress = jest.fn();
    const { getByTestId } = await render(
      <AppButton onPress={onPress} loading>
        Salvar
      </AppButton>,
    );
    await fireEvent.press(getByTestId('paper-button'));
    expect(onPress).not.toHaveBeenCalled();
  });

  it('renderiza variante outline', async () => {
    const { getByText } = await render(
      <AppButton variant="outline">Cancelar</AppButton>,
    );
    expect(getByText('Cancelar')).toBeTruthy();
  });

  it('renderiza variante destructive', async () => {
    const { getByText } = await render(
      <AppButton variant="destructive">Excluir</AppButton>,
    );
    expect(getByText('Excluir')).toBeTruthy();
  });

  it('renderiza variante secondary', async () => {
    const { getByText } = await render(
      <AppButton variant="secondary">Publicar</AppButton>,
    );
    expect(getByText('Publicar')).toBeTruthy();
  });

  it('renderiza tamanho sm', async () => {
    const { getByText } = await render(
      <AppButton size="sm">Mini</AppButton>,
    );
    expect(getByText('Mini')).toBeTruthy();
  });

  it('renderiza tamanho lg', async () => {
    const { getByText } = await render(
      <AppButton size="lg">Enviar instruções</AppButton>,
    );
    expect(getByText('Enviar instruções')).toBeTruthy();
  });

  it('renderiza com accessibilityLabel', async () => {
    const { getByLabelText } = await render(
      <AppButton accessibilityLabel="Fazer login">Entrar</AppButton>,
    );
    expect(getByLabelText('Fazer login')).toBeTruthy();
  });
});
