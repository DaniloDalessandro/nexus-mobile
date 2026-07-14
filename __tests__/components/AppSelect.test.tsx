import React from 'react';
import { render, fireEvent } from '@testing-library/react-native';
import { AppSelect } from '../../src/components/ui/AppSelect';

const NATURE_OPTIONS = [
  { label: 'Objetiva', value: 'objetiva' },
  { label: 'Discursiva', value: 'discursiva' },
  { label: 'Mista', value: 'mista' },
];

const STATE_OPTIONS = [
  { label: 'São Paulo', value: 'SP' },
  { label: 'Rio de Janeiro', value: 'RJ' },
  { label: 'Minas Gerais', value: 'MG' },
];

describe('AppSelect', () => {
  it('renderiza com placeholder quando sem valor', async () => {
    const { getByText } = await render(
      <AppSelect
        options={NATURE_OPTIONS}
        value={null}
        onChange={jest.fn()}
        placeholder="Selecione a natureza"
      />,
    );
    expect(getByText('Selecione a natureza')).toBeTruthy();
  });

  it('renderiza com label', async () => {
    const { getByText } = await render(
      <AppSelect
        label="Natureza"
        options={NATURE_OPTIONS}
        value="objetiva"
        onChange={jest.fn()}
      />,
    );
    expect(getByText('Natureza')).toBeTruthy();
  });

  it('exibe valor selecionado', async () => {
    const { getByText } = await render(
      <AppSelect
        label="Natureza"
        options={NATURE_OPTIONS}
        value="objetiva"
        onChange={jest.fn()}
      />,
    );
    expect(getByText('objetiva')).toBeTruthy();
  });

  it('chama onChange ao selecionar opção', async () => {
    const onChange = jest.fn();
    const { getByTestId } = await render(
      <AppSelect
        label="Natureza"
        options={NATURE_OPTIONS}
        value={null}
        onChange={onChange}
        placeholder="Selecione..."
      />,
    );
    await fireEvent.press(getByTestId('dropdown'));
    // Mock retorna data[0] (primeira opção)
    expect(onChange).toHaveBeenCalledWith('objetiva');
  });

  it('exibe mensagem de erro', async () => {
    const { getByText } = await render(
      <AppSelect
        label="Natureza *"
        options={NATURE_OPTIONS}
        value={null}
        onChange={jest.fn()}
        error="Campo obrigatório"
      />,
    );
    expect(getByText('Campo obrigatório')).toBeTruthy();
  });

  it('renderiza como desabilitado', async () => {
    const { getByTestId } = await render(
      <AppSelect
        label="Estado"
        options={STATE_OPTIONS}
        value="SP"
        onChange={jest.fn()}
        disabled
      />,
    );
    expect(getByTestId('dropdown')).toBeTruthy();
  });

  it('renderiza lista de estados com busca', async () => {
    const { getByText } = await render(
      <AppSelect
        label="Estado"
        options={STATE_OPTIONS}
        value={null}
        onChange={jest.fn()}
        placeholder="Selecione o estado"
        searchable
      />,
    );
    expect(getByText('Selecione o estado')).toBeTruthy();
  });

  it('renderiza opções de proficiência de idioma', async () => {
    const proficiencyOpts = [
      { label: 'Básico', value: 'basico' },
      { label: 'Intermediário', value: 'intermediario' },
      { label: 'Avançado', value: 'avancado' },
      { label: 'Fluente', value: 'fluente' },
      { label: 'Nativo', value: 'nativo' },
    ];
    const { getByText } = await render(
      <AppSelect
        label="Nível de Leitura"
        options={proficiencyOpts}
        value="fluente"
        onChange={jest.fn()}
      />,
    );
    expect(getByText('fluente')).toBeTruthy();
  });
});
