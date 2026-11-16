import { FilePolicy } from './file.policy';
import {
  FileTooLargeError,
  UnsupportedFileTypeError,
  InvalidFileContentError,
  MissingFileError,
} from './crlv.errors';

describe('FilePolicy', () => {
  const createPdfBuffer = () => Buffer.concat([Buffer.from('%PDF-1.4'), Buffer.alloc(100)]);
  const createJpegBuffer = () => Buffer.concat([Buffer.from('\xFF\xD8\xFF\xE0'), Buffer.alloc(100)]);
  const createPngBuffer = () =>
    Buffer.concat([Buffer.from('\x89\x50\x4E\x47\x0D\x0A\x1A\x0A'), Buffer.alloc(100)]);
  const createWebpBuffer = () =>
    Buffer.concat([Buffer.from('RIFF'), Buffer.from('WEBP'), Buffer.alloc(100)]);

  describe('validate', () => {
    it('aceita PDF válido', () => {
      const file = { buffer: createPdfBuffer(), mimeType: 'application/pdf', size: 1024 };
      expect(() => FilePolicy.validate(file)).not.toThrow();
    });

    it('aceita JPEG válido', () => {
      const file = { buffer: createJpegBuffer(), mimeType: 'image/jpeg', size: 1024 };
      expect(() => FilePolicy.validate(file)).not.toThrow();
    });

    it('aceita PNG válido', () => {
      const file = { buffer: createPngBuffer(), mimeType: 'image/png', size: 1024 };
      expect(() => FilePolicy.validate(file)).not.toThrow();
    });

    it('aceita WebP válido', () => {
      const file = { buffer: createWebpBuffer(), mimeType: 'image/webp', size: 1024 };
      expect(() => FilePolicy.validate(file)).not.toThrow();
    });

    it('rejeita arquivo ausente', () => {
      expect(() => FilePolicy.validate(null as any)).toThrow(MissingFileError);
    });

    it('rejeita arquivo sem buffer', () => {
      expect(() => FilePolicy.validate({ buffer: null, mimeType: 'pdf', size: 0 } as any)).toThrow(
        MissingFileError,
      );
    });

    it('rejeita arquivo maior que 10 MB', () => {
      const file = {
        buffer: createPdfBuffer(),
        mimeType: 'application/pdf',
        size: 11 * 1024 * 1024,
      };
      expect(() => FilePolicy.validate(file)).toThrow(FileTooLargeError);
    });

    it('rejeita tipo MIME não suportado', () => {
      const file = {
        buffer: Buffer.alloc(100),
        mimeType: 'image/gif',
        size: 1024,
      };
      expect(() => FilePolicy.validate(file)).toThrow(UnsupportedFileTypeError);
    });

    it('rejeita PDF com magic bytes inválidos', () => {
      const file = {
        buffer: Buffer.from('NOT_A_PDF'),
        mimeType: 'application/pdf',
        size: 1024,
      };
      expect(() => FilePolicy.validate(file)).toThrow(InvalidFileContentError);
    });

    it('rejeita JPEG com magic bytes inválidos', () => {
      const file = {
        buffer: Buffer.from('NOT_A_JPEG'),
        mimeType: 'image/jpeg',
        size: 1024,
      };
      expect(() => FilePolicy.validate(file)).toThrow(InvalidFileContentError);
    });

    it('rejeita PNG com magic bytes inválidos', () => {
      const file = {
        buffer: Buffer.from('NOT_A_PNG'),
        mimeType: 'image/png',
        size: 1024,
      };
      expect(() => FilePolicy.validate(file)).toThrow(InvalidFileContentError);
    });

    it('aceita arquivo de exatamente 10 MB', () => {
      const file = {
        buffer: createPdfBuffer(),
        mimeType: 'application/pdf',
        size: 10 * 1024 * 1024,
      };
      expect(() => FilePolicy.validate(file)).not.toThrow();
    });
  });

  describe('validateMagicBytes', () => {
    it('detecta assinatura PDF', () => {
      const buffer = createPdfBuffer();
      expect(() => FilePolicy.validateMagicBytes(buffer, 'application/pdf')).not.toThrow();
    });

    it('detecta assinatura JPEG', () => {
      const buffer = createJpegBuffer();
      expect(() => FilePolicy.validateMagicBytes(buffer, 'image/jpeg')).not.toThrow();
    });

    it('detecta assinatura PNG', () => {
      const buffer = createPngBuffer();
      expect(() => FilePolicy.validateMagicBytes(buffer, 'image/png')).not.toThrow();
    });

    it('detecta assinatura WebP', () => {
      const buffer = createWebpBuffer();
      expect(() => FilePolicy.validateMagicBytes(buffer, 'image/webp')).not.toThrow();
    });

    it('rejeita tipo sem assinatura registrada', () => {
      const buffer = Buffer.alloc(100);
      expect(() => FilePolicy.validateMagicBytes(buffer, 'image/gif')).toThrow(
        UnsupportedFileTypeError,
      );
    });
  });
});
