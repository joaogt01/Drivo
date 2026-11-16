import { Module } from '@nestjs/common';
import { ConfigModule } from '@nestjs/config';
import { APP_FILTER } from '@nestjs/core';
import { createObserveModule } from '@nestjs/observe';
import { ThrottlerModule } from '@nestjs/throttler';
import { AppController } from './app.controller';
import { AppService } from './app.service';
import { PrismaModule } from './prisma/prisma.module';
import { AuthModule } from './modules/auth/auth.module';
import { VehiclesModule } from './modules/vehicle/vehicles.module';
import { CrlvModule } from './modules/crlv/crlv.module';
import { validateEnv } from './shared/config/env.validation';
import { DomainExceptionFilter } from './shared/presentation/domain-exception.filter';

export const { ObserveModule, ObserveInstrument } = createObserveModule();

@Module({
  imports: [
    ThrottlerModule.forRoot([
      { ttl: 60000, limit: 30 },
    ]),
    ConfigModule.forRoot({
      isGlobal: true,
      validate: validateEnv,
      envFilePath: '.env',
      ignoreEnvFile: false,
      expandVariables: true,
      load: [
        () => ({
          CORS_ORIGIN: process.env.CORS_ORIGIN || 'http://localhost:3000',
          JWT_EXPIRES_IN: process.env.JWT_EXPIRES_IN || '1d',
          PORT: process.env.PORT || '3001',
          GEMINI_MODEL: process.env.GEMINI_MODEL || 'gemini-3.8-flash',
        }),
      ],
    }),
    ObserveModule.forRoot({
      appKey: process.env.OBSERVE_APP_KEY || 'YOUR_APP_KEY',
      appSecret: process.env.OBSERVE_APP_SECRET || 'YOUR_APP_SECRET',
      serviceId: 'backend',
    }),
    PrismaModule,
    AuthModule,
    VehiclesModule,
    CrlvModule,
  ],
  controllers: [AppController],
  providers: [
    AppService,
    { provide: APP_FILTER, useClass: DomainExceptionFilter },
  ],
})
export class AppModule {}