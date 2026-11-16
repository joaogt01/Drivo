import { DomainError } from '../../../shared/domain/domain-error';

export class InvalidRenavamError extends DomainError {
  readonly code = 'INVALID_RENAVAM';

  constructor(message: string) {
    super(message);
  }
}

/**
 * Value Object: RENAVAM do veículo.
 *
 * 11 dígitos numéricos. Apenas formato validado; dígito verificador
 * será validado futuramente quando o algoritmo for confirmado.
 */
export class Renavam {
  readonly value: string;

  constructor(raw: string) {
    const normalized = raw.trim();

    if (!/^\d{11}$/.test(normalized)) {
      throw new InvalidRenavamError(
        'RENAVAM inválido. Deve conter exatamente 11 dígitos numéricos.',
      );
    }

    this.value = normalized;
  }
}
