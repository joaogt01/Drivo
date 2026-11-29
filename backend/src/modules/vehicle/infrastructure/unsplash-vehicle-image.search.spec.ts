import { jest } from '@jest/globals';
import { Logger } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { UnsplashVehicleImageSearch } from './unsplash-vehicle-image.search';

function response(status: number, body: unknown): Response {
  return {
    ok: status >= 200 && status < 300,
    status,
    json: async () => body,
  } as Response;
}

function requestUrl(input: RequestInfo | URL): string {
  if (input instanceof URL) return input.href;
  return typeof input === 'string' ? input : input.url;
}

describe('UnsplashVehicleImageSearch', () => {
  const config = { get: jest.fn() };
  let fetchMock: jest.SpiedFunction<typeof fetch>;
  let warnMock: jest.SpiedFunction<Logger['warn']>;
  let search: UnsplashVehicleImageSearch;

  beforeEach(() => {
    jest.restoreAllMocks();
    config.get.mockReturnValue('test-access-key');
    fetchMock = jest.spyOn(globalThis, 'fetch');
    warnMock = jest.spyOn(Logger.prototype, 'warn').mockImplementation(() => {});
    search = new UnsplashVehicleImageSearch(config as unknown as ConfigService);
  });

  it('busca uma foto em paisagem, envia os headers e registra o download sem aguardar', async () => {
    fetchMock.mockResolvedValue(response(200, {
      results: [{
        urls: { regular: 'https://images.unsplash.com/photo' },
        user: {
          name: 'Ana Fotógrafa',
          links: { html: 'https://unsplash.com/@ana' },
        },
        links: { download_location: 'https://api.unsplash.com/photos/photo/download' },
      }],
    }));

    await expect(search.search('Toyota', 'Corolla', 2022)).resolves.toEqual({
      imageUrl: 'https://images.unsplash.com/photo',
      authorName: 'Ana Fotógrafa',
      authorProfileUrl: 'https://unsplash.com/@ana',
    });

    const [requestedUrl, requestInit] = fetchMock.mock.calls[0];
    expect(requestUrl(requestedUrl)).toContain('query=Toyota+Corolla+2022');
    expect(requestUrl(requestedUrl)).toContain('per_page=1');
    expect(requestUrl(requestedUrl)).toContain('orientation=landscape');
    expect(requestInit?.headers).toEqual({
      Authorization: 'Client-ID test-access-key',
      'Accept-Version': 'v1',
    });
    expect(requestInit?.signal).toBeInstanceOf(AbortSignal);
    expect(fetchMock).toHaveBeenCalledTimes(2);
    expect(requestUrl(fetchMock.mock.calls[1][0])).toBe(
      'https://api.unsplash.com/photos/photo/download',
    );
  });

  it('não faz chamadas quando não há chave configurada', async () => {
    config.get.mockReturnValue(undefined);

    await expect(search.search('Toyota', 'Corolla')).resolves.toBeNull();
    expect(fetchMock).not.toHaveBeenCalled();
  });

  it('registra aviso e retorna nulo para status de erro', async () => {
    fetchMock.mockResolvedValue(response(401, {}));

    await expect(search.search('Toyota', 'Corolla')).resolves.toBeNull();
    expect(warnMock).toHaveBeenCalled();
  });

  it('registra aviso e retorna nulo para timeout ou erro de rede', async () => {
    fetchMock.mockRejectedValue(new Error('timeout'));

    await expect(search.search('Toyota', 'Corolla')).resolves.toBeNull();
    expect(warnMock).toHaveBeenCalled();
  });
});