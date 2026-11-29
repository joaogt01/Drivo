import { Inject, Injectable } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { JwtService } from '@nestjs/jwt';
import { randomBytes } from 'crypto';
import { createHash } from 'crypto';
import { TokenIssuer, TokenPair } from '../application/ports/token.issuer';
import type { RefreshTokenRepository } from '../application/ports/refresh-token.repository';

@Injectable()
export class JwtTokenIssuer implements TokenIssuer {
  private readonly accessExpiresIn: string;
  private readonly refreshExpiresInMs: number;

  constructor(
    private readonly jwtService: JwtService,
    @Inject('RefreshTokenRepository')
    private readonly refreshTokenRepository: RefreshTokenRepository,
    configService: ConfigService,
  ) {
    this.accessExpiresIn = configService.getOrThrow<string>('JWT_EXPIRES_IN');
    this.refreshExpiresInMs = 7 * 24 * 60 * 60 * 1000; // 7 dias
  }

  async sign(payload: { sub: string; pwdVer: number }): Promise<TokenPair> {
    const accessToken = await this.jwtService.signAsync(
      { sub: payload.sub, pwdVer: payload.pwdVer },
      {
        algorithm: 'HS256',
        expiresIn: this.accessExpiresIn as any,
      },
    );

    // Gera refresh token aleatório e armazena o hash no banco
    const refreshToken = randomBytes(40).toString('hex');
    const tokenHash = createHash('sha256').update(refreshToken).digest('hex');
    const expiresAt = new Date(Date.now() + this.refreshExpiresInMs);

    await this.refreshTokenRepository.create(payload.sub, tokenHash, expiresAt);

    return { accessToken, refreshToken };
  }
}
