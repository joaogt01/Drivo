/**
 * Entrada de documento para extração CRLV.
 * Substitui Express.Multer.File no domínio.
 */
export interface DocumentInput {
  buffer: Buffer;
  mimeType: string;
  size: number;
}

/** Dados extraídos do CRLV. */
export interface ExtractedCrlvData {
  brand: string;
  model: string;
  year: number | null;
  modelYear: number | null;
  plate: string;
  renavam: string;
  chassis: string;
  color: string;
  fuel: string;
  vehicleType: string;
}
