import { DocumentInput, ExtractedCrlvData } from '../crlv.types';

export interface CrlvExtractor {
  extract(document: DocumentInput): Promise<ExtractedCrlvData>;
}
