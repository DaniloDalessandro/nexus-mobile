import { showMessage } from 'react-native-flash-message';
import { toastError, toastInfo, toastSuccess } from '@/components/ui/Toast';

jest.mock('react-native-flash-message', () => ({
  showMessage: jest.fn(),
}));

const mockShow = showMessage as jest.Mock;

beforeEach(() => mockShow.mockClear());

describe('Toast', () => {
  it('toastSuccess mostra mensagem de sucesso por 3s', () => {
    toastSuccess('Salvo', 'Tudo certo');
    expect(mockShow).toHaveBeenCalledWith({
      message: 'Salvo',
      description: 'Tudo certo',
      type: 'success',
      duration: 3000,
    });
  });

  it('toastError mostra mensagem de erro por 4s', () => {
    toastError('Erro', 'Falhou');
    expect(mockShow).toHaveBeenCalledWith({
      message: 'Erro',
      description: 'Falhou',
      type: 'danger',
      duration: 4000,
    });
  });

  it('toastInfo mostra mensagem padrão por 3s, sem descrição', () => {
    toastInfo('Aviso');
    expect(mockShow).toHaveBeenCalledWith({
      message: 'Aviso',
      description: undefined,
      type: 'default',
      duration: 3000,
    });
  });
});
