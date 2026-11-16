import { Controller, Post, UploadedFile, UseGuards, UseInterceptors } from '@nestjs/common';
import { FileInterceptor } from '@nestjs/platform-express';
import { memoryStorage } from 'multer';
import { JwtAuthGuard } from '../../auth/presentation/jwt-auth.guard';
import { ExtractCrlvUseCase } from '../application/extract-crlv.use-case';
import { ExtractedCrlvData } from '../application/crlv.types';

@Controller('crlv')
@UseGuards(JwtAuthGuard)
export class CrlvController {
  constructor(private readonly extractCrlv: ExtractCrlvUseCase) {}

  @Post('extract')
  @UseInterceptors(
    FileInterceptor('file', {
      storage: memoryStorage(),
      limits: {
        fileSize: 10 * 1024 * 1024,
        files: 1,
      },
    }),
  )
  async extract(
    @UploadedFile() file: Express.Multer.File,
  ): Promise<ExtractedCrlvData> {
    return this.extractCrlv.execute({
      buffer: file.buffer,
      mimeType: file.mimetype,
      size: file.size,
    });
  }
}
