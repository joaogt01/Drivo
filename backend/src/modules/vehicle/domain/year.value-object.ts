import { DomainError } from '../../../shared/domain/domain-error';

export class InvalidYearError extends DomainError {
  readonly code = 'INVALID_YEAR';

  constructor(message: string) {
    super(message);
  }
}

/**
 * Value Object: Ano de fabricação do veículo.
 *
 * Inteiro entre 1900 e o ano atual + 2 (modelo futuro).
 * A data de referência é injetada para testabilidade.
 */
export class VehicleYear {
  readonly value: number;

  constructor(raw: number, referenceDate: Date = new Date()) {
    if (!Number.isInteger(raw) || raw < 1900) {
      throw new InvalidYearError('Ano inválido. Deve ser um inteiro a partir de 1900.');
    }

    const maxYear = referenceDate.getFullYear() + 2;
    if (raw > maxYear) {
      throw new InvalidYearError(
        `Ano inválido. O ano máximo permitido é ${maxYear}.`,
      );
    }

    this.value = raw;
  }
}
