import { Inject } from '@nestjs/common';
import { Password } from '../domain/password.value-object';
import { UserNotFoundError, InvalidCurrentPasswordError } from '../domain/auth.errors';
import { UserRepository } from './ports/user.repository';
import { PasswordHasher } from './ports/password.hasher';
import { RefreshTokenRepository } from './ports/refresh-token.repository';

export class ChangePasswordUseCase {
  private readonly users: UserRepository;
  private readonly hasher: PasswordHasher;
  private readonly refreshTokens: RefreshTokenRepository;

  constructor(
    @Inject('UserRepository') users: any,
    @Inject('PasswordHasher') hasher: any,
    @Inject('RefreshTokenRepository') refreshTokens: any,
  ) {
    this.users = users;
    this.hasher = hasher;
    this.refreshTokens = refreshTokens;
  }

  async execute(userId: string, currentPassword: string, newPassword: string): Promise<void> {
    const user = await this.users.findById(userId);
    if (!user) {
      throw new UserNotFoundError();
    }

    const valid = await this.hasher.compare(currentPassword, user.passwordHash);
    if (!valid) {
      throw new InvalidCurrentPasswordError();
    }

    const passwordVo = new Password(newPassword);
    const hash = await this.hasher.hash(passwordVo.value);

    await this.users.updatePasswordHash(
      user.id,
      hash,
      user.passwordVersion + 1,
    );

    // Invalida todos os refresh tokens do usuário (tokens antigos ficam inúteis por pwdVer)
    await this.refreshTokens.deleteByUserId(user.id);
  }
}
