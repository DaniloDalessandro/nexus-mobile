/**
 * Testes de integração das telas de formulário com dados fake.
 * Verifica renderização e interação dos campos migrados.
 */
import React from 'react';
import { render, fireEvent } from '@testing-library/react-native';
import { AppInput, AppPasswordInput } from '../../src/components/ui/AppInput';
import { AppButton } from '../../src/components/ui/AppButton';
import { AppSelect } from '../../src/components/ui/AppSelect';
import { View } from 'react-native';

// ─── Dados fake reutilizáveis ────────────────────────────────────────────────

const FAKE_USER = {
  email: 'maria.silva@nexusai.com',
  password: 'Senha@123',
  firstName: 'Maria',
  lastName: 'Silva',
  cpf: '123.456.789-00',
  phone: '(11) 91234-5678',
  city: 'São Paulo',
  state: 'SP',
};

const FAKE_QUIZ = {
  title: 'Simulado TRT-2 2025 — Analista Judiciário',
  description: 'Simulado completo com questões de bancas anteriores',
  cargo: 'Analista Judiciário',
  orgao: 'TRT-2',
  timeLimitMinutes: '180',
  allowedAttempts: '3',
};

const NATURE_OPTIONS = [
  { label: 'Objetiva', value: 'objetiva' },
  { label: 'Discursiva', value: 'discursiva' },
];

const BANCA_OPTIONS = [
  { label: 'FCC — Fundação Carlos Chagas', value: 'fcc' },
  { label: 'CESPE / CEBRASPE', value: 'cespe' },
  { label: 'FGV — Fundação Getulio Vargas', value: 'fgv' },
];

const STATE_OPTIONS = [
  { label: 'São Paulo', value: 'SP' },
  { label: 'Rio de Janeiro', value: 'RJ' },
  { label: 'Minas Gerais', value: 'MG' },
];

const PROFICIENCY_OPTIONS = [
  { label: 'Básico', value: 'basico' },
  { label: 'Intermediário', value: 'intermediario' },
  { label: 'Avançado', value: 'avancado' },
  { label: 'Fluente', value: 'fluente' },
];

// ─── Formulário de Login simulado ────────────────────────────────────────────

function LoginForm({ onSubmit }: { onSubmit: (data: any) => void }) {
  const [email, setEmail] = React.useState('');
  const [password, setPassword] = React.useState('');
  const [emailError, setEmailError] = React.useState('');

  const handleSubmit = () => {
    if (!email.includes('@')) {
      setEmailError('E-mail inválido');
      return;
    }
    setEmailError('');
    onSubmit({ email, password });
  };

  return (
    <View>
      <AppInput
        label="E-mail"
        value={email}
        onChangeText={setEmail}
        keyboardType="email-address"
        autoCapitalize="none"
        error={emailError}
        placeholder="seu@email.com"
      />
      <AppPasswordInput
        label="Senha"
        value={password}
        onChangeText={setPassword}
      />
      <AppButton onPress={handleSubmit} size="lg">
        Entrar
      </AppButton>
    </View>
  );
}

// ─── Formulário de Cadastro simulado ─────────────────────────────────────────

function RegisterForm({ onSubmit }: { onSubmit: (data: any) => void }) {
  const [firstName, setFirstName] = React.useState('');
  const [lastName, setLastName] = React.useState('');
  const [email, setEmail] = React.useState('');
  const [state, setState] = React.useState('');
  const [errors, setErrors] = React.useState<Record<string, string>>({});

  const handleSubmit = () => {
    const errs: Record<string, string> = {};
    if (!firstName) errs.firstName = 'Nome obrigatório';
    if (!email.includes('@')) errs.email = 'E-mail inválido';
    setErrors(errs);
    if (Object.keys(errs).length === 0) {
      onSubmit({ firstName, lastName, email, state });
    }
  };

  return (
    <View>
      <AppInput
        label="Nome"
        value={firstName}
        onChangeText={setFirstName}
        error={errors.firstName}
      />
      <AppInput
        label="Sobrenome"
        value={lastName}
        onChangeText={setLastName}
      />
      <AppInput
        label="E-mail"
        value={email}
        onChangeText={setEmail}
        keyboardType="email-address"
        autoCapitalize="none"
        error={errors.email}
      />
      <AppSelect
        label="Estado"
        options={STATE_OPTIONS}
        value={state}
        onChange={setState}
        placeholder="Selecione o estado"
      />
      <AppButton onPress={handleSubmit} size="lg">
        Criar conta
      </AppButton>
    </View>
  );
}

// ─── Formulário de Criar Simulado simulado ────────────────────────────────────

function CreateQuizForm({ onSubmit }: { onSubmit: (data: any) => void }) {
  const [title, setTitle] = React.useState('');
  const [nature, setNature] = React.useState('');
  const [banca, setBanca] = React.useState('');
  const [error, setError] = React.useState('');

  const handleSubmit = () => {
    if (!title) { setError('Título obrigatório'); return; }
    if (!nature) { setError('Natureza obrigatória'); return; }
    setError('');
    onSubmit({ title, nature, banca });
  };

  return (
    <View>
      <AppInput
        label="Título *"
        value={title}
        onChangeText={setTitle}
        error={error && !title ? error : undefined}
        placeholder="Ex: Simulado TRT 2025"
      />
      <AppSelect
        label="Natureza *"
        options={NATURE_OPTIONS}
        value={nature}
        onChange={setNature}
        placeholder="Selecione a natureza"
        error={error && !nature ? error : undefined}
      />
      <AppSelect
        label="Banca"
        options={BANCA_OPTIONS}
        value={banca}
        onChange={setBanca}
        placeholder="Selecione a banca (opcional)"
      />
      <AppButton onPress={handleSubmit} size="lg">
        Criar Simulado
      </AppButton>
    </View>
  );
}

// ─── TESTES ──────────────────────────────────────────────────────────────────

describe('LoginForm (integração com dados fake)', () => {
  it('renderiza campos de login', async () => {
    const { getByText } = await render(
      <LoginForm onSubmit={jest.fn()} />,
    );
    expect(getByText('Entrar')).toBeTruthy();
  });

  it('chama onSubmit com email e senha fake válidos', async () => {
    const onSubmit = jest.fn();
    const { getAllByDisplayValue, getByTestId } = await render(
      <LoginForm onSubmit={onSubmit} />,
    );

    // Preenche email
    await fireEvent.changeText(getAllByDisplayValue('')[0], FAKE_USER.email);
    // Preenche senha
    await fireEvent.changeText(getAllByDisplayValue('')[0], FAKE_USER.password);
    // Submete
    await fireEvent.press(getByTestId('paper-button'));
    expect(onSubmit).toHaveBeenCalledWith(
      expect.objectContaining({ email: FAKE_USER.email }),
    );
  });

  it('mostra erro para email inválido', async () => {
    const onSubmit = jest.fn();
    const { getAllByDisplayValue, getByTestId, getByText } = await render(
      <LoginForm onSubmit={onSubmit} />,
    );
    await fireEvent.changeText(getAllByDisplayValue('')[0], 'email-invalido');
    await fireEvent.press(getByTestId('paper-button'));
    expect(onSubmit).not.toHaveBeenCalled();
    expect(getByText('E-mail inválido')).toBeTruthy();
  });
});

describe('RegisterForm (integração com dados fake)', () => {
  it('renderiza todos os campos', async () => {
    const { getByText } = await render(<RegisterForm onSubmit={jest.fn()} />);
    expect(getByText('Criar conta')).toBeTruthy();
  });

  it('valida campos obrigatórios antes de submeter', async () => {
    const onSubmit = jest.fn();
    const { getByTestId } = await render(<RegisterForm onSubmit={onSubmit} />);
    await fireEvent.press(getByTestId('paper-button'));
    expect(onSubmit).not.toHaveBeenCalled();
  });

  it('exibe erro quando nome está vazio', async () => {
    const onSubmit = jest.fn();
    const { getByTestId, getByText } = await render(<RegisterForm onSubmit={onSubmit} />);
    await fireEvent.press(getByTestId('paper-button'));
    expect(getByText('Nome obrigatório')).toBeTruthy();
  });

  it('submete com dados completos fake', async () => {
    const onSubmit = jest.fn();
    const { getAllByDisplayValue, getByTestId } = await render(
      <RegisterForm onSubmit={onSubmit} />,
    );

    // Nome
    await fireEvent.changeText(getAllByDisplayValue('')[0], FAKE_USER.firstName);
    // Sobrenome
    await fireEvent.changeText(getAllByDisplayValue('')[0], FAKE_USER.lastName);
    // Email
    await fireEvent.changeText(getAllByDisplayValue('')[0], FAKE_USER.email);

    await fireEvent.press(getByTestId('paper-button'));
    expect(onSubmit).toHaveBeenCalled();
  });
});

describe('CreateQuizForm (integração com dados fake)', () => {
  it('renderiza campos do formulário', async () => {
    const { getByText } = await render(<CreateQuizForm onSubmit={jest.fn()} />);
    expect(getByText('Criar Simulado')).toBeTruthy();
  });

  it('valida título obrigatório', async () => {
    const onSubmit = jest.fn();
    const { getByTestId, getAllByText } = await render(
      <CreateQuizForm onSubmit={onSubmit} />,
    );
    await fireEvent.press(getByTestId('paper-button'));
    expect(onSubmit).not.toHaveBeenCalled();
    // Error appears in both title input and nature select (both are empty)
    expect(getAllByText('Título obrigatório').length).toBeGreaterThan(0);
  });

  it('preenche título do simulado fake', async () => {
    const { getByDisplayValue } = await render(<CreateQuizForm onSubmit={jest.fn()} />);
    const titleInput = getByDisplayValue('');
    await fireEvent.changeText(titleInput, FAKE_QUIZ.title);
    expect(getByDisplayValue(FAKE_QUIZ.title)).toBeTruthy();
  });

  it('seleciona natureza e submete', async () => {
    const onSubmit = jest.fn();
    const { getByDisplayValue, getByTestId, getAllByTestId } = await render(
      <CreateQuizForm onSubmit={onSubmit} />,
    );

    // Preenche título
    await fireEvent.changeText(getByDisplayValue(''), FAKE_QUIZ.title);

    // Seleciona natureza (mock retorna primeira opção = 'objetiva')
    const dropdowns = getAllByTestId('dropdown');
    await fireEvent.press(dropdowns[0]);

    // Com título e natureza, deve submeter
    await fireEvent.press(getByTestId('paper-button'));
    expect(onSubmit).toHaveBeenCalledWith(
      expect.objectContaining({ title: FAKE_QUIZ.title }),
    );
  });
});

describe('Cenários de dados fake — AppSelect com opções variadas', () => {
  it('renderiza seletor de visibilidade (público/privado)', async () => {
    const options = [
      { label: 'Público', value: 'public' },
      { label: 'Privado', value: 'private' },
    ];
    const { getByText } = await render(
      <AppSelect label="Visibilidade" options={options} value="public" onChange={jest.fn()} />,
    );
    expect(getByText('Visibilidade')).toBeTruthy();
  });

  it('renderiza seletor de nível acadêmico', async () => {
    const options = [
      { label: 'Graduação', value: 'graduacao' },
      { label: 'Mestrado', value: 'mestrado' },
      { label: 'Doutorado', value: 'doutorado' },
    ];
    const { getByText } = await render(
      <AppSelect
        label="Nível"
        options={options}
        value="graduacao"
        onChange={jest.fn()}
      />,
    );
    expect(getByText('Nível')).toBeTruthy();
  });

  it('renderiza seletor de proficiência de idioma', async () => {
    const { getByText } = await render(
      <AppSelect
        label="Leitura"
        options={PROFICIENCY_OPTIONS}
        value="fluente"
        onChange={jest.fn()}
      />,
    );
    expect(getByText('Leitura')).toBeTruthy();
  });
});

describe('Cenários de dados fake — AppInput com tipos variados', () => {
  it('campo CPF com máscara fake', async () => {
    const { getByDisplayValue } = await render(
      <AppInput label="CPF" value="123.456.789-00" onChangeText={jest.fn()} keyboardType="numeric" />,
    );
    expect(getByDisplayValue('123.456.789-00')).toBeTruthy();
  });

  it('campo telefone com máscara fake', async () => {
    const { getByDisplayValue } = await render(
      <AppInput label="Telefone" value="(11) 91234-5678" onChangeText={jest.fn()} keyboardType="phone-pad" />,
    );
    expect(getByDisplayValue('(11) 91234-5678')).toBeTruthy();
  });

  it('campo UF com maxLength=2', async () => {
    const { getByDisplayValue } = await render(
      <AppInput label="UF" value="SP" onChangeText={jest.fn()} maxLength={2} />,
    );
    expect(getByDisplayValue('SP')).toBeTruthy();
  });

  it('campo descrição multiline', async () => {
    const { getByDisplayValue } = await render(
      <AppInput
        label="Descrição"
        value={FAKE_QUIZ.description}
        onChangeText={jest.fn()}
        multiline
        numberOfLines={3}
      />,
    );
    expect(getByDisplayValue(FAKE_QUIZ.description)).toBeTruthy();
  });

  it('campo data no formato YYYY-MM-DD', async () => {
    const { getByDisplayValue } = await render(
      <AppInput label="Início" value="2025-06-01" onChangeText={jest.fn()} placeholder="YYYY-MM-DD" />,
    );
    expect(getByDisplayValue('2025-06-01')).toBeTruthy();
  });
});
