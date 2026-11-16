import { validateEnv } from './env.validation';

describe('validateEnv', () => {
  const base = {
    DATABASE_URL: 'postgresql://u:p@localhost:5432/db',
    JWT_SECRET: 'a'.repeat(32),
    GEMINI_API_KEY: 'chave',
    CORS_ORIGIN: 'http://localhost:3000',
    JWT_EXPIRES_IN: '1d',
  };

  it('lista todas as variáveis obrigatórias ausentes', () => {
    expect(() => validateEnv({ JWT_SECRET: 'a'.repeat(32) })).toThrow(
      'DATABASE_URL, GEMINI_API_KEY, CORS_ORIGIN, JWT_EXPIRES_IN',
    );
  });

  it('trata string vazia como ausente', () => {
    expect(() => validateEnv({ ...base, JWT_SECRET: '' })).toThrow(
      'JWT_SECRET',
    );
  });

  it('rejeita JWT_SECRET com menos de 32 caracteres', () => {
    expect(() =>
      validateEnv({ ...base, JWT_SECRET: 'curto' }),
    ).toThrow('JWT_SECRET deve ter pelo menos 32 caracteres');
  });

  it('retorna a configuração válida sem alteração', () => {
    const result = validateEnv(base);
    expect(result).toEqual(base);
  });

  it('rejeita placeholders em produção', () => {
    expect(() =>
      validateEnv({
        ...base,
        NODE_ENV: 'production',
        GEMINI_API_KEY: 'YOUR_APP_KEY',
      }),
    ).toThrow('GEMINI_API_KEY não pode conter valor placeholder');
  });

  it('permite placeholders em desenvolvimento', () => {
    const result = validateEnv({
      ...base,
      NODE_ENV: 'development',
      GEMINI_API_KEY: 'YOUR_APP_KEY',
    });

    expect(result.GEMINI_API_KEY).toBe('YOUR_APP_KEY');
  });
});