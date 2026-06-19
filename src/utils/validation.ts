import { z } from 'zod';

export const emailSchema = z.string().email('E-mail inválido');
export const passwordSchema = z.string().min(8, 'Mínimo 8 caracteres');
export const requiredString = (label: string) =>
  z.string().min(1, `${label} obrigatório`);

export const loginSchema = z.object({
  email: emailSchema,
  password: z.string().min(1, 'Senha obrigatória'),
});

export const registerSchema = z
  .object({
    first_name: z.string().min(2, 'Nome muito curto'),
    last_name: z.string().min(2, 'Sobrenome muito curto'),
    email: emailSchema,
    password: passwordSchema,
    confirm: z.string(),
  })
  .refine((d) => d.password === d.confirm, {
    message: 'Senhas não coincidem',
    path: ['confirm'],
  });

export const forgotPasswordSchema = z.object({
  email: emailSchema,
});

export const resetPasswordSchema = z
  .object({
    token: z.string().min(1, 'Token obrigatório'),
    password: passwordSchema,
    password_confirm: z.string(),
  })
  .refine((d) => d.password === d.password_confirm, {
    message: 'Senhas não coincidem',
    path: ['password_confirm'],
  });

export const cpfSchema = z
  .string()
  .refine((v) => v.replace(/\D/g, '').length === 11, 'CPF inválido');
