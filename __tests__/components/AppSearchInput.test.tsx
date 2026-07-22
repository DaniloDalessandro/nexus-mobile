import React from 'react';
import { render, fireEvent } from '@testing-library/react-native';
import { AppSearchInput } from '../../src/components/ui/AppSearchInput';

// Mock Paper Searchbar
jest.mock('react-native-paper', () => {
  // eslint-disable-next-line @typescript-eslint/no-require-imports
  const React = require('react');
  // eslint-disable-next-line @typescript-eslint/no-require-imports
  const { View, TextInput, TouchableOpacity } = require('react-native');
  return {
    ...jest.requireActual('react-native-paper'),
    Searchbar: ({
      value,
      onChangeText,
      placeholder,
      onClearIconPress,
      autoFocus,
    }: {
      value?: string;
      onChangeText?: (t: string) => void;
      placeholder?: string;
      onClearIconPress?: () => void;
      autoFocus?: boolean;
    }) =>
      React.createElement(
        View,
        null,
        React.createElement(TextInput, {
          testID: 'searchbar-input',
          value,
          onChangeText,
          placeholder,
          autoFocus,
        }),
        React.createElement(TouchableOpacity, {
          testID: 'clear-btn',
          onPress: onClearIconPress,
        }),
      ),
  };
});

describe('AppSearchInput', () => {
  it('renderiza com valor', async () => {
    const { getByDisplayValue } = await render(
      <AppSearchInput value="direito" onChangeText={jest.fn()} />,
    );
    expect(getByDisplayValue('direito')).toBeTruthy();
  });

  it('renderiza com placeholder customizado', async () => {
    const { getByPlaceholderText } = await render(
      <AppSearchInput value="" onChangeText={jest.fn()} placeholder="Buscar disciplinas..." />,
    );
    expect(getByPlaceholderText('Buscar disciplinas...')).toBeTruthy();
  });

  it('usa placeholder padrão "Buscar..."', async () => {
    const { getByPlaceholderText } = await render(
      <AppSearchInput value="" onChangeText={jest.fn()} />,
    );
    expect(getByPlaceholderText('Buscar...')).toBeTruthy();
  });

  it('chama onChangeText ao digitar', async () => {
    const onChange = jest.fn();
    const { getByTestId } = await render(<AppSearchInput value="" onChangeText={onChange} />);
    await fireEvent.changeText(getByTestId('searchbar-input'), 'tributário');
    expect(onChange).toHaveBeenCalledWith('tributário');
  });

  it('limpa o campo ao pressionar clear', async () => {
    const onChange = jest.fn();
    const onClear = jest.fn();
    const { getByTestId } = await render(
      <AppSearchInput value="texto" onChangeText={onChange} onClear={onClear} />,
    );
    await fireEvent.press(getByTestId('clear-btn'));
    expect(onChange).toHaveBeenCalledWith('');
    expect(onClear).toHaveBeenCalled();
  });
});
