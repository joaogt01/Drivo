import { Module } from '@nestjs/common';
import { JwtModule } from '@nestjs/jwt';
import { ConfigModule, ConfigService } from '@nestjs/config';
import { AuthController } from './presentation/auth.controller';
import { RegisterUseCase } from './application/register.use-case';
import { LoginUseCase } from './application/login.use-case';
import { ChangePasswordUseCase } from './application/change-password.use-case';
import { RefreshTokensUseCase } from './application/refresh-tokens.use-case';
import { PrismaUserRepository } from './infrastructure/prisma-user.repository';
import { BcryptPasswordHasher } from './infrastructure/bcrypt-password.hasher';
import { JwtTokenIssuer } from './infrastructure/jwt-token.issuer';
import { PrismaRefreshTokenRepository } from './infrastructure/prisma-refresh-token.repository';
import { JwtStrategy } from './infrastructure/jwt.strategy';
import { JwtAuthGuard } from './presentation/jwt-auth.guard';

@Module({
  imports: [
    JwtModule.registerAsync({
      imports: [ConfigModule],
      inject: [ConfigService],
      useFactory: (config: ConfigService) => ({
        secret: config.getOrThrow<string>('JWT_SECRET'),
        signOptions: {
          expiresIn: config.getOrThrow<string>('JWT_EXPIRES_IN') as any,
          algorithm: 'HS256',
        },
      }),
    }),
  ],
  controllers: [AuthController],
  providers: [
    AuthController,
    RegisterUseCase,
    LoginUseCase,
    ChangePasswordUseCase,
    RefreshTokensUseCase,
    { provide: 'UserRepository', useClass: PrismaUserRepository },
    { provide: 'PasswordHasher', useClass: BcryptPasswordHasher },
    { provide: 'RefreshTokenRepository', useClass: PrismaRefreshTokenRepository },
    { provide: 'TokenIssuer', useClass: JwtTokenIssuer },
    JwtStrategy,
    JwtAuthGuard,
  ],
  exports: [RegisterUseCase, LoginUseCase, ChangePasswordUseCase, RefreshTokensUseCase],
})
export class AuthModule {}
