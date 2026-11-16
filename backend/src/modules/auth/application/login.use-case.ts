import { Inject } from '@nestjs/common';
import { Email } from '../domain/email.value-object';
import { InvalidCredentialsError } from '../domain/auth.errors';
import { UserRepository } from './ports/user.repository';
import { PasswordHasher } from './ports/password.hasher';
import { TokenIssuer } from './ports/token.issuer';
import { AuthResult } from './auth-result';

/**
 * Hash fictício usado quando o usuário não existe.
 * Garante que o tempo de resposta seja o mesmo independentemente
 * de o e-mail estar cadastrado ou não (defesa contra enumeration).
 */
const DUMMY_HASH = '$2b$12$abcdefghijklmnopqrstuuABCDEFGHIJKLMNOPQRSTUVWXYZ01234567890ABCDEFGHIJ';

export class LoginUseCase {
  private readonly users: UserRepository;
  private readonly hasher: PasswordHasher;
  private readonly issuer: TokenIssuer;

  constructor(
    @Inject('UserRepository') users: any,
    @Inject('PasswordHasher') hasher: any,
    @Inject('TokenIssuer') issuer: any,
  ) {
    this.users = users;
    this.hasher = hasher;
    this.issuer = issuer;
  }

  async execute(email: string, password: string): Promise<AuthResult> {
    const emailVo = new Email(email);

    const user = await this.users.findByEmail(emailVo);

    if (!user) {
      // Executa comparação contra hash fictício para manter tempo constante
      await this.hasher.compare(password, DUMMY_HASH);
      throw new InvalidCredentialsError();
    }

    const valid = await this.hasher.compare(password, user.passwordHash);
    if (!valid) {
      throw new InvalidCredentialsError();
    }

    const { accessToken, refreshToken } = await this.issuer.sign({
      sub: user.id,
      pwdVer: user.passwordVersion,
    });

    return {
      user: {
        id: user.id,
        name: user.name,
        email: user.email.value,
      },
      accessToken,
      refreshToken,
    };
  }
}
