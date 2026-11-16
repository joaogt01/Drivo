import { Module } from '@nestjs/common';
import { ConfigModule } from '@nestjs/config';
import { ExtractCrlvUseCase } from './application/extract-crlv.use-case';
import { GeminiCrlvExtractor } from './infrastructure/gemini-crlv.extractor';
import { CrlvController } from './presentation/crlv.controller';

@Module({
  imports: [ConfigModule],
  controllers: [CrlvController],
  providers: [
    CrlvController,
    ExtractCrlvUseCase,
    { provide: 'CrlvExtractor', useClass: GeminiCrlvExtractor },
  ],
})
export class CrlvModule {}
