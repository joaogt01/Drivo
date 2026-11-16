const REQUIRED = ['DATABASE_URL', 'JWT_SECRET', 'GEMINI_API_KEY', 'CORS_ORIGIN', 'JWT_EXPIRES_IN'] as const;

const PLACEHOLDER_VALUES = ['YOUR_APP_KEY', 'YOUR_APP_SECRET', 'sua-chave-api-aqui', 'mudar-na-producao'];

/**
 * Falha na inicialização se faltar variável obrigatória.
 * Valor vazio ("") conta como ausente.
 *
 * Exige JWT_SECRET com pelo menos 32 caracteres.
 * Em produção, rejeita valores placeholder.
 *
 * Os defaults (PORT, CORS_ORIGIN, JWT_EXPIRES_IN, GEMINI_MODEL) são
 * fornecidos pelo ConfigModule antes da validação.
 */
export function validateEnv(
  config: Record<string, unknown>,
): Record<string, unknown> {
  const missing = REQUIRED.filter((key) => !config[key]);

  if (missing.length > 0) {
    throw new Error(
      `Variáveis de ambiente obrigatórias ausentes: ${missing.join(', ')}.`,
    );
  }

  const jwtSecret = String(config.JWT_SECRET);
  if (jwtSecret.length < 32) {
    throw new Error('JWT_SECRET deve ter pelo menos 32 caracteres.');
  }

  const isProduction = String(config.NODE_ENV) === 'production';

  if (isProduction) {
    const keys = ['OBSERVE_APP_KEY', 'OBSERVE_APP_SECRET', 'GEMINI_API_KEY', 'JWT_SECRET'];
    for (const key of keys) {
      const raw = config[key];
      const value = typeof raw === 'string' ? raw : '';
      if (PLACEHOLDER_VALUES.some((placeholder) => value.toLowerCase().includes(placeholder.toLowerCase()))) {
        throw new Error(
          `${key} não pode conter valor placeholder em produção. Use credenciais reais.`,
        );
      }
    }
  }

  return config;
}