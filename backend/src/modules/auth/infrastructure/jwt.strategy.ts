import { Injectable, UnauthorizedException } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { PassportStrategy } from '@nestjs/passport';
import { ExtractJwt, Strategy } from 'passport-jwt';
import { PrismaService } from '../../../prisma/prisma.service';

interface JwtPayload {
  sub: string;
  pwdVer: number;
}

@Injectable()
export class JwtStrategy extends PassportStrategy(Strategy) {
  constructor(
    configService: ConfigService,
    private readonly prisma: PrismaService,
  ) {
    super({
      jwtFromRequest: ExtractJwt.fromAuthHeaderAsBearerToken(),
      ignoreExpiration: false,
      algorithms: ['HS256'],
      secretOrKey: configService.getOrThrow<string>('JWT_SECRET'),
    });
  }

  async validate(payload: JwtPayload) {
    // Verifica se o usuário ainda existe (token pode ser inválido se o usuário foi deletado)
    const user = await this.prisma.user.findUnique({
      where: { id: payload.sub },
      select: { id: true, passwordVersion: true },
    });

    if (!user) {
      throw new UnauthorizedException('Token inválido.');
    }

    // Verifica se a senha foi trocada após a emissão do token
    if (user.passwordVersion !== payload.pwdVer) {
      throw new UnauthorizedException('Token expirado. Faça login novamente.');
    }

    return { id: payload.sub };
  }
}
