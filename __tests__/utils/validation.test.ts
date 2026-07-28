import {
  emailSchema,
  passwordSchema,
  loginSchema,
  registerSchema,
  forgotPasswordSchema,
  resetPasswordSchema,
  cpfSchema,
  requiredString,
} from '@/utils/validation';

describe('emailSchema', () => {
  it('aceita e-mail válido', () => {
    expect(emailSchema.safeParse('user@example.com').success).toBe(true);
  });

  it('aceita e-mail com subdomínio', () => {
    expect(emailSchema.safeParse('user@mail.example.com.br').success).toBe(true);
  });

  it('rejeita e-mail sem @', () => {
    expect(emailSchema.safeParse('userexample.com').success).toBe(false);
  });

  it('rejeita e-mail vazio', () => {
    expect(emailSchema.safeParse('').success).toBe(false);
  });

  it('rejeita e-mail sem domínio', () => {
    expect(emailSchema.safeParse('user@').success).toBe(false);
  });
});

describe('passwordSchema', () => {
  it('aceita senha com 8+ caracteres', () => {
    expect(passwordSchema.safeParse('minhasenha').success).toBe(true);
  });

  it('aceita senha com exatamente 8 caracteres', () => {
    expect(passwordSchema.safeParse('12345678').success).toBe(true);
  });

  it('rejeita senha com menos de 8 caracteres', () => {
    expect(passwordSchema.safeParse('1234567').success).toBe(false);
  });

  it('rejeita senha vazia', () => {
    expect(passwordSchema.safeParse('').success).toBe(false);
  });
});

describe('loginSchema', () => {
  it('valida dados corretos', () => {
    const result = loginSchema.safeParse({ email: 'a@b.com', password: '12345678' });
    expect(result.success).toBe(true);
  });

  it('rejeita e-mail inválido', () => {
    expect(loginSchema.safeParse({ email: 'invalido', password: '12345678' }).success).toBe(false);
  });

  it('rejeita senha vazia', () => {
    expect(loginSchema.safeParse({ email: 'a@b.com', password: '' }).success).toBe(false);
  });
});

describe('registerSchema', () => {
  const valid = {
    first_name: 'João',
    last_name: 'Silva',
    email: 'joao@test.com',
    password: 'senha123',
    confirm: 'senha123',
  };

  it('valida dados corretos', () => {
    expect(registerSchema.safeParse(valid).success).toBe(true);
  });

  it('rejeita nome muito curto', () => {
    expect(registerSchema.safeParse({ ...valid, first_name: 'J' }).success).toBe(false);
  });

  it('rejeita sobrenome muito curto', () => {
    expect(registerSchema.safeParse({ ...valid, last_name: 'S' }).success).toBe(false);
  });

  it('rejeita quando senhas não coincidem', () => {
    expect(registerSchema.safeParse({ ...valid, confirm: 'outrasenha' }).success).toBe(false);
  });

  it('informa o path do erro de confirmação de senha', () => {
    const result = registerSchema.safeParse({ ...valid, confirm: 'outrasenha' });
    if (!result.success) {
      const paths = result.error.issues.map((i) => i.path.join('.'));
      expect(paths).toContain('confirm');
    }
  });

  it('aceita campos opcionais ausentes', () => {
    expect(registerSchema.safeParse(valid).success).toBe(true);
  });
});

describe('forgotPasswordSchema', () => {
  it('valida e-mail correto', () => {
    expect(forgotPasswordSchema.safeParse({ email: 'a@b.com' }).success).toBe(true);
  });

  it('rejeita e-mail inválido', () => {
    expect(forgotPasswordSchema.safeParse({ email: '' }).success).toBe(false);
  });
});

describe('resetPasswordSchema', () => {
  const valid = { token: 'abc123', password: 'novaSenha1', password_confirm: 'novaSenha1' };

  it('valida dados corretos', () => {
    expect(resetPasswordSchema.safeParse(valid).success).toBe(true);
  });

  it('rejeita token vazio', () => {
    expect(resetPasswordSchema.safeParse({ ...valid, token: '' }).success).toBe(false);
  });

  it('rejeita quando confirmação não coincide', () => {
    expect(resetPasswordSchema.safeParse({ ...valid, password_confirm: 'diferente' }).success).toBe(
      false,
    );
  });
});

describe('cpfSchema', () => {
  it('aceita CPF com pontuação', () => {
    expect(cpfSchema.safeParse('123.456.789-00').success).toBe(true);
  });

  it('aceita CPF somente dígitos', () => {
    expect(cpfSchema.safeParse('12345678900').success).toBe(true);
  });

  it('rejeita CPF com menos de 11 dígitos', () => {
    expect(cpfSchema.safeParse('123456789').success).toBe(false);
  });

  it('rejeita CPF vazio', () => {
    expect(cpfSchema.safeParse('').success).toBe(false);
  });
});

describe('requiredString', () => {
  it('aceita string não vazia', () => {
    expect(requiredString('Campo').safeParse('valor').success).toBe(true);
  });

  it('rejeita string vazia com mensagem do label', () => {
    const result = requiredString('Nome').safeParse('');
    expect(result.success).toBe(false);
    if (!result.success) {
      expect(result.error.issues[0].message).toContain('Nome');
    }
  });
});
