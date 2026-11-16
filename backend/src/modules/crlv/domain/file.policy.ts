import { FileTooLargeError, UnsupportedFileTypeError, InvalidFileContentError, MissingFileError } from './crlv.errors';

const MAX_FILE_SIZE = 10 * 1024 * 1024; // 10 MB

const ALLOWED_MIME_TYPES = [
  'application/pdf',
  'image/jpeg',
  'image/png',
  'image/webp',
];

/**
 * Magic bytes para validação de arquivo.
 * Ignora o mimetype enviado pelo cliente.
 */
const MAGIC_BYTES: Record<string, Buffer[]> = {
  'application/pdf': [Buffer.from('%PDF')],
  'image/jpeg': [Buffer.from('\xFF\xD8\xFF')],
  'image/png': [Buffer.from('\x89\x50\x4E\x47\x0D\x0A\x1A\x0A')],
  'image/webp': [Buffer.from('RIFF')], // WebP começa com RIFF...WEBP
};

/**
 * Política de arquivo como regra de domínio.
 * Valida tamanho, tipo e conteúdo antes da extração.
 */
export class FilePolicy {
  static validate(file: { buffer: Buffer; mimeType: string; size: number }): void {
    if (!file || !file.buffer) {
      throw new MissingFileError();
    }

    if (file.size > MAX_FILE_SIZE) {
      throw new FileTooLargeError();
    }

    if (!ALLOWED_MIME_TYPES.includes(file.mimeType)) {
      throw new UnsupportedFileTypeError();
    }

    this.validateMagicBytes(file.buffer, file.mimeType);
  }

  static validateMagicBytes(buffer: Buffer, mimeType: string): void {
    const signatures = MAGIC_BYTES[mimeType];
    if (!signatures) {
      throw new UnsupportedFileTypeError();
    }

    const hasValidSignature = signatures.some((sig) =>
      buffer.subarray(0, sig.length).equals(sig),
    );

    if (!hasValidSignature) {
      throw new InvalidFileContentError();
    }
  }
}
