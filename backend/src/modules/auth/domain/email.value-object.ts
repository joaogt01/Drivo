import { InvalidEmailError } from './auth.errors';

const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

export class Email {
  readonly value: string;

  constructor(raw: string) {
    const normalized = raw.trim().toLowerCase();

    if (!EMAIL_REGEX.test(normalized)) {
      throw new InvalidEmailError('E-mail inválido.');
    }

    if (normalized.length > 255) {
      throw new InvalidEmailError('E-mail excede o tamanho máximo.');
    }

    this.value = normalized;
  }
}
