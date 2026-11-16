import { DomainError } from '../../../shared/domain/domain-error';

export class FileTooLargeError extends DomainError {
  readonly code = 'FILE_TOO_LARGE';

  constructor() {
    super('O arquivo deve ter no máximo 10 MB.');
  }
}

export class UnsupportedFileTypeError extends DomainError {
  readonly code = 'UNSUPPORTED_FILE_TYPE';

  constructor() {
    super('Formato inválido. Envie um PDF, JPEG, PNG ou WebP.');
  }
}

export class InvalidFileContentError extends DomainError {
  readonly code = 'INVALID_FILE_CONTENT';

  constructor() {
    super('O arquivo enviado não parece ser um documento válido.');
  }
}

export class CrlvExtractionError extends DomainError {
  readonly code = 'CRLV_EXTRACTION_FAILED';

  constructor() {
    super(
      'Não foi possível interpretar o documento. Tente novamente com uma imagem mais nítida ou um PDF legível.',
    );
  }
}

export class MissingFileError extends DomainError {
  readonly code = 'MISSING_FILE';

  constructor() {
    super('Envie um arquivo CRLV.');
  }
}
