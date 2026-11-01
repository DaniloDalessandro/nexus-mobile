import { fireEvent, render, screen } from '@testing-library/react-native';
import { Text } from 'react-native';
import { ErrorBoundary } from '@/components/ui/ErrorBoundary';

jest.mock('lucide-react-native', () => ({
  AlertTriangle: () => null,
  RefreshCw: () => null,
}));

let shouldThrow = true;
function Bomb() {
  if (shouldThrow) throw new Error('quebrou aqui');
  return <Text>conteúdo ok</Text>;
}

let errorSpy: jest.SpyInstance;
beforeEach(() => {
  shouldThrow = true;
  // O React e o componentDidCatch logam o erro; silencia para não poluir a saída.
  errorSpy = jest.spyOn(console, 'error').mockImplementation(() => {});
});
afterEach(() => {
  errorSpy.mockRestore();
});

describe('ErrorBoundary', () => {
  it('renderiza os filhos quando não há erro', async () => {
    shouldThrow = false;
    await render(
      <ErrorBoundary>
        <Bomb />
      </ErrorBoundary>,
    );
    expect(screen.getByText('conteúdo ok')).toBeTruthy();
  });

  it('mostra o fallback padrão com a mensagem do erro', async () => {
    await render(
      <ErrorBoundary>
        <Bomb />
      </ErrorBoundary>,
    );
    expect(screen.getByText('Algo deu errado')).toBeTruthy();
    expect(screen.getByText('quebrou aqui')).toBeTruthy();
    expect(errorSpy).toHaveBeenCalledWith('[ErrorBoundary]', 'quebrou aqui', expect.anything());
  });

  it('usa título e mensagem personalizados', async () => {
    await render(
      <ErrorBoundary fallbackTitle="Ops" fallbackMessage="Tente mais tarde">
        <Bomb />
      </ErrorBoundary>,
    );
    expect(screen.getByText('Ops')).toBeTruthy();
    expect(screen.getByText('Tente mais tarde')).toBeTruthy();
  });

  it('"Tentar novamente" chama onRetry e volta a renderizar os filhos', async () => {
    const onRetry = jest.fn();
    await render(
      <ErrorBoundary onRetry={onRetry}>
        <Bomb />
      </ErrorBoundary>,
    );
    shouldThrow = false;
    await fireEvent.press(screen.getByLabelText('Tentar novamente'));
    expect(onRetry).toHaveBeenCalledTimes(1);
    expect(screen.getByText('conteúdo ok')).toBeTruthy();
  });
});
