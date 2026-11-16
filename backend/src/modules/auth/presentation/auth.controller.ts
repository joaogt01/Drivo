import { Body, Controller, Get, HttpCode, HttpStatus, Patch, Post, Req, Res, UseGuards } from '@nestjs/common';
import { Throttle } from '@nestjs/throttler';
import type { Response } from 'express';
import { RegisterUseCase } from '../application/register.use-case';
import { LoginUseCase } from '../application/login.use-case';
import { ChangePasswordUseCase } from '../application/change-password.use-case';
import { RefreshTokensUseCase } from '../application/refresh-tokens.use-case';
import { RegisterDto } from './dto/register.dto';
import { LoginDto } from './dto/login.dto';
import { ChangePasswordDto } from './dto/change-password.dto';
import { JwtAuthGuard } from './jwt-auth.guard';

@Controller('auth')
export class AuthController {
  constructor(
    private readonly registerUseCase: RegisterUseCase,
    private readonly loginUseCase: LoginUseCase,
    private readonly changePasswordUseCase: ChangePasswordUseCase,
    private readonly refreshTokensUseCase: RefreshTokensUseCase,
  ) {}

  @Post('register')
  @Throttle({ default: { ttl: 60000, limit: 5 } })
  async register(@Body() dto: RegisterDto, @Res({ passthrough: true }) res: Response<any>) {
    const result = await this.registerUseCase.execute(dto.name, dto.email, dto.password);
    setRefreshTokenCookie(res, result.refreshToken);
    return mapAuthResult(result);
  }

  @Post('login')
  @HttpCode(HttpStatus.OK)
  @Throttle({ default: { ttl: 60000, limit: 5 } })
  async login(@Body() dto: LoginDto, @Res({ passthrough: true }) res: Response<any>) {
    const result = await this.loginUseCase.execute(dto.email, dto.password);
    setRefreshTokenCookie(res, result.refreshToken);
    return mapAuthResult(result);
  }

  @Post('refresh')
  @HttpCode(HttpStatus.OK)
  @Throttle({ default: { ttl: 60000, limit: 10 } })
  async refresh(@Req() request: any, @Res({ passthrough: true }) res: Response<any>) {
    const refreshToken = request.cookies?.refreshToken;
    const result = await this.refreshTokensUseCase.execute(refreshToken);
    setRefreshTokenCookie(res, result.refreshToken);
    return mapAuthResult(result);
  }

  @Post('logout')
  @HttpCode(HttpStatus.OK)
  async logout(@Res({ passthrough: true }) res: Response<any>) {
    clearRefreshTokenCookie(res);
    return { message: 'Sessão encerrada.' };
  }

  @Get('me')
  @UseGuards(JwtAuthGuard)
  getProfile(@Req() request: { user: { id: string } }) {
    return { id: request.user.id };
  }

  @Patch('change-password')
  @UseGuards(JwtAuthGuard)
  @Throttle({ default: { ttl: 60000, limit: 3 } })
  async changePassword(
    @Req() request: { user: { id: string } },
    @Body() dto: ChangePasswordDto,
  ) {
    await this.changePasswordUseCase.execute(
      request.user.id,
      dto.currentPassword,
      dto.newPassword,
    );
    return { message: 'Senha alterada com sucesso.' };
  }
}

function setRefreshTokenCookie(res: Response<any>, refreshToken: string) {
  res.cookie('refreshToken', refreshToken, {
    httpOnly: true,
    secure: process.env.NODE_ENV === 'production',
    sameSite: 'strict',
    maxAge: 7 * 24 * 60 * 60 * 1000, // 7 dias
    path: '/',
  });
}

function clearRefreshTokenCookie(res: Response<any>) {
  res.clearCookie('refreshToken', { path: '/' });
}

function mapAuthResult(result: {
  user: { id: string; name: string; email: string };
  accessToken: string;
  refreshToken: string;
}) {
  return {
    user: {
      id: result.user.id,
      name: result.user.name,
      email: result.user.email,
    },
    accessToken: result.accessToken,
  };
}
