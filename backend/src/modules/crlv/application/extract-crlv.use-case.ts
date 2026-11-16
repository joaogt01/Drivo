import { Inject } from '@nestjs/common';
import { DocumentInput, ExtractedCrlvData } from './crlv.types';
import { CrlvExtractor } from './ports/crlv.extractor';
import { FilePolicy } from '../domain/file.policy';
import { CrlvExtractionError } from '../domain/crlv.errors';

export class ExtractCrlvUseCase {
  private readonly extractor: CrlvExtractor;

  constructor(@Inject('CrlvExtractor') extractor: any) {
    this.extractor = extractor;
  }

  async execute(input: DocumentInput): Promise<ExtractedCrlvData> {
    FilePolicy.validate(input);

    try {
      const raw = await this.extractor.extract(input);
      return this.normalize(raw as unknown as Record<string, unknown>);
    } catch {
      throw new CrlvExtractionError();
    }
  }

  private normalize(raw: Record<string, unknown>): ExtractedCrlvData {
    return {
      brand: this.stringValue(raw.brand),
      model: this.stringValue(raw.model),
      year: this.yearValue(raw.year),
      modelYear: this.yearValue(raw.modelYear),
      plate: this.stringValue(raw.plate).toUpperCase(),
      renavam: this.stringValue(raw.renavam),
      chassis: this.stringValue(raw.chassis).toUpperCase(),
      color: this.stringValue(raw.color),
      fuel: this.stringValue(raw.fuel),
      vehicleType: this.stringValue(raw.vehicleType),
    };
  }

  private stringValue(value: unknown): string {
    if (typeof value !== 'string') return '';
    return value.trim();
  }

  private yearValue(value: unknown): number | null {
    if (typeof value !== 'string' && typeof value !== 'number') return null;
    const parsed = Number(value);
    if (!Number.isInteger(parsed) || parsed < 1900 || parsed > new Date().getFullYear() + 2) {
      return null;
    }
    return parsed;
  }
}
