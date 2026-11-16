import { Injectable, Logger } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { GoogleGenAI, Type } from '@google/genai';
import { CrlvExtractor } from '../application/ports/crlv.extractor';
import { DocumentInput, ExtractedCrlvData } from '../application/crlv.types';

@Injectable()
export class GeminiCrlvExtractor implements CrlvExtractor {
  private readonly logger = new Logger(GeminiCrlvExtractor.name);
  private readonly genAI: GoogleGenAI;
  private readonly model: string;

  constructor(configService: ConfigService) {
    this.genAI = new GoogleGenAI({
      apiKey: configService.getOrThrow<string>('GEMINI_API_KEY'),
    });
    this.model = configService.getOrThrow<string>('GEMINI_MODEL');
  }

  async extract(document: DocumentInput): Promise<ExtractedCrlvData> {
    const prompt = `
Você é um assistente de extração de dados de documentos veiculares brasileiros.

Analise o arquivo fornecido e extraia somente informações que estejam
visíveis e legíveis no documento CRLV.

Regras:
- Não invente nem deduza informações ausentes.
- Para campos ausentes ou ilegíveis, retorne uma string vazia.
- "year" é o ano de fabricação.
- "modelYear" é o ano do modelo.
- Preserve os números de identificação exatamente como aparecem.
- Retorne apenas os campos solicitados no formato JSON.
- O documento pode conter dados pessoais. Não retorne nenhum campo
  pessoal além dos dados veiculares listados.
`;

    const startTime = Date.now();
    try {
      const response = await this.genAI.models.generateContent({
        model: this.model,
        contents: [
          {
            inlineData: {
              mimeType: document.mimeType,
              data: document.buffer.toString('base64'),
            },
          },
          { text: prompt },
        ],
        config: {
          responseMimeType: 'application/json',
          responseSchema: {
            type: Type.OBJECT,
            properties: {
              brand: { type: Type.STRING },
              model: { type: Type.STRING },
              year: { type: Type.STRING },
              modelYear: { type: Type.STRING },
              plate: { type: Type.STRING },
              renavam: { type: Type.STRING },
              chassis: { type: Type.STRING },
              color: { type: Type.STRING },
              fuel: { type: Type.STRING },
              vehicleType: { type: Type.STRING },
            },
            required: [
              'brand', 'model', 'year', 'modelYear', 'plate',
              'renavam', 'chassis', 'color', 'fuel', 'vehicleType',
            ],
          },
        },
      });

      const duration = Date.now() - startTime;
      this.logger.log(`Extração CRLV concluída em ${duration}ms.`);

      const text = response.text;
      if (!text) {
        throw new Error('O Gemini não retornou dados.');
      }

      return JSON.parse(text) as ExtractedCrlvData;
    } catch (error) {
      const duration = Date.now() - startTime;
      if (error instanceof Error) {
        this.logger.error(
          `Falha ao extrair CRLV (${duration}ms): ${error.name}: ${error.message}`,
        );
      } else {
        this.logger.error(`Falha ao extrair CRLV (${duration}ms): erro desconhecido.`);
      }
      throw error;
    }
  }
}
