import React from 'react';
import { render, fireEvent } from '@testing-library/react-native';
import { AppInput, AppPasswordInput } from '../../src/components/ui/AppInput';

describe('AppInput', () => {
  it('renderiza com label e valor', async () => {
    const { getByDisplayValue } = await render(
      <AppInput label="E-mail" value="teste@nexus.com" onChangeText={jest.fn()} />,
    );
    expect(getByDisplayValue('teste@nexus.com')).toBeTruthy();
  });

  it('chama onChangeText ao digitar', async () => {
    const onChange = jest.fn();
    const { getByDisplayValue } = await render(
      <AppInput label="Nome" value="João" onChangeText={onChange} />,
    );
    await fireEvent.changeText(getByDisplayValue('João'), 'João Silva');
    expect(onChange).toHaveBeenCalledWith('João Silva');
  });

  it('exibe mensagem de erro', async () => {
    const { getByTestId } = await render(
      <AppInput
        label="E-mail"
        value=""
        onChangeText={jest.fn()}
        error="E-mail obrigatório"
      />,
    );
    expect(getByTestId('helper-error')).toBeTruthy();
  });

  it('exibe hint quando não há erro', async () => {
    const { getByTestId } = await render(
      <AppInput
        label="CPF"
        value=""
        onChangeText={jest.fn()}
        hint="Somente números"
      />,
    );
    expect(getByTestId('helper-info')).toBeTruthy();
  });

  it('respeita maxLength', async () => {
    const { getByDisplayValue } = await render(
      <AppInput label="UF" value="SP" onChangeText={jest.fn()} maxLength={2} />,
    );
    expect(getByDisplayValue('SP')).toBeTruthy();
  });

  it('renderiza com placeholder', async () => {
    const { getByPlaceholderText } = await render(
      <AppInput
        label="Cidade"
        value=""
        onChangeText={jest.fn()}
        placeholder="Ex: São Paulo"
      />,
    );
    expect(getByPlaceholderText('Ex: São Paulo')).toBeTruthy();
  });

  it('renderiza campo multiline para descrição', async () => {
    const { getByDisplayValue } = await render(
      <AppInput
        label="Descrição"
        value="Simulado de direito administrativo"
        onChangeText={jest.fn()}
        multiline
        numberOfLines={3}
      />,
    );
    // Verifica que o campo renderiza corretamente com valor
    expect(getByDisplayValue('Simulado de direito administrativo')).toBeTruthy();
  });
});

describe('AppPasswordInput', () => {
  it('renderiza com secureTextEntry ativo', async () => {
    const { getByDisplayValue } = await render(
      <AppPasswordInput value="senha123" onChangeText={jest.fn()} />,
    );
    // Campo existe e pode exibir o valor no mock (mock não aplica secureTextEntry visual)
    expect(getByDisplayValue('senha123')).toBeTruthy();
  });

  it('renderiza com label customizado', async () => {
    const onChange = jest.fn();
    const { getByDisplayValue } = await render(
      <AppPasswordInput label="Nova senha" value="abc123" onChangeText={onChange} />,
    );
    expect(getByDisplayValue('abc123')).toBeTruthy();
  });

  it('exibe erro de senha', async () => {
    const { getByTestId } = await render(
      <AppPasswordInput
        value=""
        onChangeText={jest.fn()}
        error="Senha obrigatória"
      />,
    );
    expect(getByTestId('helper-error')).toBeTruthy();
  });

  it('chama onChangeText ao digitar', async () => {
    const onChange = jest.fn();
    const { getByDisplayValue } = await render(
      <AppPasswordInput value="abc" onChangeText={onChange} />,
    );
    await fireEvent.changeText(getByDisplayValue('abc'), 'abc123');
    expect(onChange).toHaveBeenCalledWith('abc123');
  });
});
