import { Inject, Injectable, UnauthorizedException } from '@nestjs/common';
import { createHash } from 'crypto';
import { UserRepository } from './ports/user.repository';
import { TokenIssuer } from './ports/token.issuer';
import { RefreshTokenRepository } from './ports/refresh-token.repository';
import { AuthResult } from './auth-result';

@Injectable()
export class RefreshTokensUseCase {
  private readonly users: UserRepository;
  private readonly issuer: TokenIssuer;
  private readonly refreshTokens: RefreshTokenRepository;

  constructor(
    @Inject('UserRepository') users: any,
    @Inject('TokenIssuer') issuer: any,
    @Inject('RefreshTokenRepository') refreshTokens: any,
  ) {
    this.users = users;
    this.issuer = issuer;
    this.refreshTokens = refreshTokens;
  }

  async execute(refreshToken: string): Promise<AuthResult> {
    if (!refreshToken) {
      throw new UnauthorizedException('Refresh token ausente.');
    }

    const tokenHash = createHash('sha256').update(refreshToken).digest('hex');
    const record = await this.refreshTokens.findByTokenHash(tokenHash);

    if (!record) {
      throw new UnauthorizedException('Refresh token inválido.');
    }

    // Verifica expiração
    if (record.expiresAt < new Date()) {
      await this.refreshTokens.deleteById(record.id);
      throw new UnauthorizedException('Refresh token expirado.');
    }

    // Verifica se o usuário ainda existe
    const user = await this.users.findById(record.userId);
    if (!user) {
      await this.refreshTokens.deleteById(record.id);
      throw new UnauthorizedException('Usuário não encontrado.');
    }

    // Revoga o refresh token usado (rotation)
    await this.refreshTokens.deleteById(record.id);

    // Emite novo par de tokens
    const { accessToken, refreshToken: newRefreshToken } = await this.issuer.sign({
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
      refreshToken: newRefreshToken,
    };
  }
}
