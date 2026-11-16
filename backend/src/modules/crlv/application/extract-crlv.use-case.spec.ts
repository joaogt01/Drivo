import { ExtractCrlvUseCase } from './extract-crlv.use-case';
import { DocumentInput } from './crlv.types';
import { CrlvExtractionError, FileTooLargeError, UnsupportedFileTypeError, MissingFileError, InvalidFileContentError } from '../domain/crlv.errors';

/** Fake extractor para testes do use case. */
class FakeCrlvExtractor {
  private _result: Record<string, unknown> | null = null;
  private _error = false;

  setResult(result: Record<string, unknown>) {
    this._result = result;
    this._error = false;
  }

  setError() {
    this._error = true;
    this._result = null;
  }

  async extract(_input: DocumentInput): Promise<Record<string, unknown>> {
    if (this._error) {
      throw new Error('Simulated extraction failure');
    }
    return this._result || {};
  }
}

describe('ExtractCrlvUseCase', () => {
  let fakeExtractor: FakeCrlvExtractor;
  let useCase: ExtractCrlvUseCase;

  const createValidPdfInput = (): DocumentInput => ({
    buffer: Buffer.concat([Buffer.from('%PDF-1.4'), Buffer.alloc(100)]),
    mimeType: 'application/pdf',
    size: 1024,
  });

  beforeEach(() => {
    fakeExtractor = new FakeCrlvExtractor();
    useCase = new ExtractCrlvUseCase(fakeExtractor);
  });

  it('extrai dados e normaliza a saída', async () => {
    fakeExtractor.setResult({
      brand: '  Honda  ',
      model: '  Civic  ',
      year: '2020',
      modelYear: 2021,
      plate: 'abc1d23',
      renavam: '  12345678901  ',
      chassis: '1hgbh41jxmn109186',
      color: 'Prata',
      fuel: 'Gasolina',
      vehicleType: 'Sedan',
    });

    const result = await useCase.execute(createValidPdfInput());

    expect(result.brand).toBe('Honda');
    expect(result.model).toBe('Civic');
    expect(result.year).toBe(2020);
    expect(result.modelYear).toBe(2021);
    expect(result.plate).toBe('ABC1D23');
    expect(result.renavam).toBe('12345678901');
    expect(result.chassis).toBe('1HGBH41JXMN109186');
    expect(result.color).toBe('Prata');
    expect(result.fuel).toBe('Gasolina');
    expect(result.vehicleType).toBe('Sedan');
  });

  it('retorna string vazia para campos ausentes', async () => {
    fakeExtractor.setResult({});

    const result = await useCase.execute(createValidPdfInput());

    expect(result.brand).toBe('');
    expect(result.model).toBe('');
    expect(result.plate).toBe('');
    expect(result.renavam).toBe('');
    expect(result.chassis).toBe('');
    expect(result.color).toBe('');
    expect(result.fuel).toBe('');
    expect(result.vehicleType).toBe('');
  });

  it('retorna null para ano inválido', async () => {
    fakeExtractor.setResult({
      year: 'abc',
      modelYear: 1800,
    });

    const result = await useCase.execute(createValidPdfInput());

    expect(result.year).toBeNull();
    expect(result.modelYear).toBeNull();
  });

  it('retorna null para ano ausente', async () => {
    fakeExtractor.setResult({});

    const result = await useCase.execute(createValidPdfInput());

    expect(result.year).toBeNull();
    expect(result.modelYear).toBeNull();
  });

  it('lança CrlvExtractionError se o extractor falhar', async () => {
    fakeExtractor.setError();

    await expect(useCase.execute(createValidPdfInput())).rejects.toThrow(
      CrlvExtractionError,
    );
  });

  it('lança erro se o arquivo for muito grande', async () => {
    const input: DocumentInput = {
      buffer: Buffer.concat([Buffer.from('%PDF-1.4'), Buffer.alloc(100)]),
      mimeType: 'application/pdf',
      size: 11 * 1024 * 1024,
    };

    await expect(useCase.execute(input)).rejects.toThrow(FileTooLargeError);
  });

  it('lança erro se o tipo MIME não for suportado', async () => {
    const input: DocumentInput = {
      buffer: Buffer.alloc(100),
      mimeType: 'image/gif',
      size: 1024,
    };

    await expect(useCase.execute(input)).rejects.toThrow(UnsupportedFileTypeError);
  });

  it('lança erro se o arquivo estiver ausente', async () => {
    await expect(useCase.execute(null as any)).rejects.toThrow(MissingFileError);
  });

  it('lança erro se os magic bytes não corresponderem', async () => {
    const input: DocumentInput = {
      buffer: Buffer.from('NOT_A_PDF'),
      mimeType: 'application/pdf',
      size: 1024,
    };

    await expect(useCase.execute(input)).rejects.toThrow(InvalidFileContentError);
  });

  it('converte ano como número diretamente', async () => {
    fakeExtractor.setResult({
      year: 2022,
      modelYear: 2023,
    });

    const result = await useCase.execute(createValidPdfInput());

    expect(result.year).toBe(2022);
    expect(result.modelYear).toBe(2023);
  });

  it('retorna null para ano no futuro distante', async () => {
    fakeExtractor.setResult({
      year: 2100,
    });

    const result = await useCase.execute(createValidPdfInput());

    expect(result.year).toBeNull();
  });
});
