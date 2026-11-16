import { Inject } from '@nestjs/common';
import { Email } from '../domain/email.value-object';
import { Password } from '../domain/password.value-object';
import { EmailAlreadyRegisteredError } from '../domain/auth.errors';
import { UserRepository } from './ports/user.repository';
import { PasswordHasher } from './ports/password.hasher';
import { TokenIssuer } from './ports/token.issuer';
import { AuthResult } from './auth-result';

export class RegisterUseCase {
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

  async execute(name: string, email: string, password: string): Promise<AuthResult> {
    const emailVo = new Email(email);
    const passwordVo = new Password(password);

    const existing = await this.users.findByEmail(emailVo);
    if (existing) {
      throw new EmailAlreadyRegisteredError();
    }

    const hash = await this.hasher.hash(passwordVo.value);

    const user = await this.users.create({
      name: name.trim(),
      email: emailVo,
      passwordHash: hash,
    });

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
