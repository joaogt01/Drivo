import { Injectable, Logger } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import type {
  VehicleImageSearch,
  VehicleImageSearchResult,
} from '../application/ports/vehicle-image-search';

type UnsplashPhoto = {
  urls?: { regular?: string };
  user?: { name?: string; links?: { html?: string } };
  links?: { download_location?: string };
};

@Injectable()
export class UnsplashVehicleImageSearch implements VehicleImageSearch {
  private readonly logger = new Logger(UnsplashVehicleImageSearch.name);

  constructor(private readonly config: ConfigService) {}

  async search(
    brand: string,
    model: string,
    year?: number,
  ): Promise<VehicleImageSearchResult | null> {
    const accessKey = this.config.get<string>('UNSPLASH_ACCESS_KEY');
    if (!accessKey) return null;

    const query = `${brand} ${model}${year === undefined ? '' : ` ${year}`}`
      .trim()
      .slice(0, 150);
    const url = new URL('https://api.unsplash.com/search/photos');
    url.searchParams.set('query', query);
    url.searchParams.set('per_page', '1');
    url.searchParams.set('orientation', 'landscape');

    const headers = {
      Authorization: `Client-ID ${accessKey}`,
      'Accept-Version': 'v1',
    };

    try {
      const response = await fetch(url, {
        headers,
        signal: AbortSignal.timeout(3000),
      });
      if (!response.ok) {
        throw new Error(`Unsplash respondeu com status ${response.status}`);
      }

      const body = await response.json() as { results?: UnsplashPhoto[] };
      const photo = body.results?.[0];
      const imageUrl = photo?.urls?.regular;
      const authorName = photo?.user?.name;
      const authorProfileUrl = photo?.user?.links?.html;

      if (!imageUrl || !authorName || !authorProfileUrl) {
        throw new Error('Resposta do Unsplash sem dados de imagem ou autoria');
      }

      const downloadLocation = photo.links?.download_location;
      if (downloadLocation) {
        void this.triggerDownload(downloadLocation, headers);
      }

      return { imageUrl, authorName, authorProfileUrl };
    } catch (error) {
      this.logger.warn(
        `Não foi possível buscar imagem de veículo no Unsplash: ${this.errorMessage(error)}`,
      );
      return null;
    }
  }

  private async triggerDownload(
    downloadLocation: string,
    headers: Record<string, string>,
  ): Promise<void> {
    try {
      const response = await fetch(downloadLocation, {
        headers,
        signal: AbortSignal.timeout(3000),
      });
      if (!response.ok) {
        throw new Error(`Unsplash respondeu com status ${response.status}`);
      }
    } catch (error) {
      this.logger.warn(
        `Não foi possível registrar o download da imagem no Unsplash: ${this.errorMessage(error)}`,
      );
    }
  }

  private errorMessage(error: unknown): string {
    return error instanceof Error ? error.message : 'erro desconhecido';
  }
}