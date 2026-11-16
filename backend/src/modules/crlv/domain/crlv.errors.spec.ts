import {
  FileTooLargeError,
  UnsupportedFileTypeError,
  InvalidFileContentError,
  CrlvExtractionError,
  MissingFileError,
} from './crlv.errors';
import { DomainError } from '../../../shared/domain/domain-error';

describe('CRLV Domain Errors', () => {
  it('FileTooLargeError estende DomainError com code correto', () => {
    const error = new FileTooLargeError();
    expect(error).toBeInstanceOf(DomainError);
    expect(error.code).toBe('FILE_TOO_LARGE');
    expect(error.message).toContain('10 MB');
  });

  it('UnsupportedFileTypeError estende DomainError com code correto', () => {
    const error = new UnsupportedFileTypeError();
    expect(error).toBeInstanceOf(DomainError);
    expect(error.code).toBe('UNSUPPORTED_FILE_TYPE');
    expect(error.message).toContain('PDF, JPEG, PNG ou WebP');
  });

  it('InvalidFileContentError estende DomainError com code correto', () => {
    const error = new InvalidFileContentError();
    expect(error).toBeInstanceOf(DomainError);
    expect(error.code).toBe('INVALID_FILE_CONTENT');
    expect(error.message).toContain('documento válido');
  });

  it('CrlvExtractionError estende DomainError com code correto', () => {
    const error = new CrlvExtractionError();
    expect(error).toBeInstanceOf(DomainError);
    expect(error.code).toBe('CRLV_EXTRACTION_FAILED');
    expect(error.message).toContain('interpretar o documento');
  });

  it('MissingFileError estende DomainError com code correto', () => {
    const error = new MissingFileError();
    expect(error).toBeInstanceOf(DomainError);
    expect(error.code).toBe('MISSING_FILE');
    expect(error.message).toContain('arquivo CRLV');
  });
});
