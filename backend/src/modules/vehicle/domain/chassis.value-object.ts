import { DomainError } from '../../../shared/domain/domain-error';

export class InvalidChassisError extends DomainError {
  readonly code = 'INVALID_CHASSIS';

  constructor(message: string) {
    super(message);
  }
}

/**
 * Value Object: Chassi (VIN) do veículo.
 *
 * 17 caracteres alfanuméricos. Segue a regra VIN internacional:
 * exclui as letras I, O e Q para evitar confusão com 1 e 0.
 */
export class Chassis {
  readonly value: string;

  constructor(raw: string) {
    const normalized = raw.trim().toUpperCase();

    if (!/^[A-HJ-NPR-Z0-9]{17}$/.test(normalized)) {
      throw new InvalidChassisError(
        'Chassi inválido. Deve conter exatamente 17 caracteres alfanuméricos (VIN).',
      );
    }

    this.value = normalized;
  }
}
