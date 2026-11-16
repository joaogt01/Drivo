import { DOMAIN_ERROR_STATUS } from './http-status.map';

/**
 * Códigos de domínio conhecidos que DEVEM estar mapeados.
 * Quando um novo DomainError for criado, adicione o code aqui.
 * O teste falha se algum código listado não estiver no mapa.
 */
const KNOWN_DOMAIN_ERROR_CODES = [
  'VEHICLE_NOT_FOUND',
  'VEHICLE_CONFLICT',
  'USER_NOT_FOUND',
  'EMAIL_ALREADY_REGISTERED',
  'INVALID_CREDENTIALS',
  'INVALID_CURRENT_PASSWORD',
  'INVALID_EMAIL',
  'INVALID_PASSWORD',
] as const;

describe('http-status.map', () => {
  it('tem todos os códigos de domínio conhecidos mapeados', () => {
    const missing = KNOWN_DOMAIN_ERROR_CODES.filter(
      (code) => DOMAIN_ERROR_STATUS[code] === undefined,
    );

    expect(missing).toHaveLength(0);
  });

  it('cada código mapeado tem um status HTTP válido', () => {
    for (const code of KNOWN_DOMAIN_ERROR_CODES) {
      const status = DOMAIN_ERROR_STATUS[code];
      expect(status).toBeGreaterThanOrEqual(400);
      expect(status).toBeLessThanOrEqual(599);
    }
  });
});
