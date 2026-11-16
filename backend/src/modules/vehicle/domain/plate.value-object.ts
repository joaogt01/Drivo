import { DomainError } from '../../../shared/domain/domain-error';

export class InvalidPlateError extends DomainError {
  readonly code = 'INVALID_PLATE';

  constructor(message: string) {
    super(message);
  }
}

/**
 * Value Object: Placa do veículo.
 *
 * Aceita dois formatos brasileiros:
 * - Mercosul: 3 letras + 1 dígito + 1 letra + 2 dígitos (ex: ABC1D23)
 * - Antigo: 3 letras + 4 dígitos (ex: ABC1234)
 *
 * Normalizado em maiúsculas, sem espaços.
 */
export class Plate {
  readonly value: string;

  constructor(raw: string) {
    const normalized = raw.trim().toUpperCase();

    // Mercosul: LLLNLNN
    const mercosul = /^[A-Z]{3}[0-9][A-Z][0-9]{2}$/;
    // Antigo: LLLNNNN
    const antigo = /^[A-Z]{3}[0-9]{4}$/;

    if (!mercosul.test(normalized) && !antigo.test(normalized)) {
      throw new InvalidPlateError(
        'Placa inválida. Use o formato Mercosul (ex: ABC1D23) ou antigo (ex: ABC1234).',
      );
    }

    this.value = normalized;
  }
}
