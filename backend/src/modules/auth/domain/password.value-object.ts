import { InvalidPasswordError } from './auth.errors';

const MAX_PASSWORD_BYTES = 72;

export class Password {
  readonly value: string;

  constructor(raw: string) {
    const bytes = Buffer.byteLength(raw, 'utf8');
    if (bytes > MAX_PASSWORD_BYTES) {
      throw new InvalidPasswordError(
        `A senha excede o limite de ${MAX_PASSWORD_BYTES} bytes.`,
      );
    }
    if (raw.length < 8) {
      throw new InvalidPasswordError('A senha deve ter pelo menos 8 caracteres.');
    }
    this.value = raw;
  }
}
