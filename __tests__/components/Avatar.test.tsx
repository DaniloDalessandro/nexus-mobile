import React from 'react';
import { render } from '@testing-library/react-native';
import { Avatar } from '@/components/ui/Avatar';

jest.mock('expo-image', () => {
  // eslint-disable-next-line @typescript-eslint/no-require-imports
  const React = require('react');
  // eslint-disable-next-line @typescript-eslint/no-require-imports
  const { Image } = require('react-native');
  return {
    Image: (props: any) =>
      React.createElement(Image, {
        ...props,
        testID: props.testID ?? 'avatar-image',
        source: props.source,
      }),
  };
});

describe('Avatar', () => {
  it('exibe iniciais quando sem URL', async () => {
    const { getByText } = await render(<Avatar name="João Silva" />);
    expect(getByText('JS')).toBeTruthy();
  });

  it('exibe ? quando sem nome e sem URL', async () => {
    const { getByText } = await render(<Avatar />);
    expect(getByText('?')).toBeTruthy();
  });

  it('tem accessibilityLabel com nome', async () => {
    const { getByLabelText } = await render(<Avatar name="Maria Santos" />);
    expect(getByLabelText('Avatar de Maria Santos')).toBeTruthy();
  });

  it('tem accessibilityLabel genérico sem nome', async () => {
    const { getByLabelText } = await render(<Avatar />);
    expect(getByLabelText('Avatar')).toBeTruthy();
  });

  it('renderiza iniciais de nome único', async () => {
    const { getByText } = await render(<Avatar name="Roberta" />);
    expect(getByText('R')).toBeTruthy();
  });
});
