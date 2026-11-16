import { DomainError } from '../../../shared/domain/domain-error';

export class UserNotFoundError extends DomainError {
  readonly code = 'USER_NOT_FOUND';

  constructor() {
    super('Usuário não encontrado.');
  }
}

export class EmailAlreadyRegisteredError extends DomainError {
  readonly code = 'EMAIL_ALREADY_REGISTERED';

  constructor() {
    super('Este e-mail já está cadastrado.');
  }
}

export class InvalidCredentialsError extends DomainError {
  readonly code = 'INVALID_CREDENTIALS';

  constructor() {
    super('E-mail ou senha inválidos.');
  }
}

export class InvalidCurrentPasswordError extends DomainError {
  readonly code = 'INVALID_CURRENT_PASSWORD';

  constructor() {
    super('A senha atual está incorreta.');
  }
}

export class InvalidEmailError extends DomainError {
  readonly code = 'INVALID_EMAIL';

  constructor(message: string) {
    super(message);
  }
}

export class InvalidPasswordError extends DomainError {
  readonly code = 'INVALID_PASSWORD';

  constructor(message: string) {
    super(message);
  }
}
