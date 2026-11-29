import { jest } from '@jest/globals';
import { InMemoryVehicleRepository } from '../testing/in-memory-vehicle.repository';
import type { VehicleImageSearchResult } from './ports/vehicle-image-search';
import { CreateVehicleUseCase } from './create-vehicle.use-case';

type SearchFn = (
  brand: string,
  model: string,
  year?: number,
) => Promise<VehicleImageSearchResult | null>;

describe('CreateVehicleUseCase', () => {
  const imageSearch = { search: jest.fn<SearchFn>() };

  beforeEach(() => {
    jest.clearAllMocks();
    imageSearch.search.mockResolvedValue(null);
  });

  it('cadastra veículo vinculado ao usuário e normaliza os campos', async () => {
    const repo = new InMemoryVehicleRepository();

    const vehicle = await new CreateVehicleUseCase(repo, imageSearch).execute('user-1', {
      brand: ' Toyota ',
      model: ' Corolla ',
      year: 2022,
      plate: ' abc1d23 ',
      chassis: ' 1HGBH41JXMN109186 ',
    });

    expect(vehicle).toEqual(
      expect.objectContaining({
        brand: 'Toyota',
        model: 'Corolla',
        year: 2022,
        userId: 'user-1',
      }),
    );
    expect(vehicle.plate?.value).toBe('ABC1D23');
    expect(vehicle.chassis?.value).toBe('1HGBH41JXMN109186');
    expect(repo.items).toHaveLength(1);
  });

  it('copia a imagem e a autoria encontradas para o rascunho persistido', async () => {
    const repo = new InMemoryVehicleRepository();
    imageSearch.search.mockResolvedValue({
      imageUrl: 'https://images.unsplash.com/photo',
      authorName: 'Ana Fotógrafa',
      authorProfileUrl: 'https://unsplash.com/@ana',
    });

    const vehicle = await new CreateVehicleUseCase(repo, imageSearch).execute('user-1', {
      brand: 'Toyota',
      model: 'Corolla',
      year: 2022,
    });

    expect(imageSearch.search).toHaveBeenCalledWith('Toyota', 'Corolla', 2022);
    expect(vehicle).toEqual(expect.objectContaining({
      imageUrl: 'https://images.unsplash.com/photo',
      imageAuthorName: 'Ana Fotógrafa',
      imageAuthorProfileUrl: 'https://unsplash.com/@ana',
    }));
  });

  it('cria o veículo sem imagem quando a busca não encontra resultado', async () => {
    const repo = new InMemoryVehicleRepository();

    const vehicle = await new CreateVehicleUseCase(repo, imageSearch).execute('user-1', {
      brand: 'Toyota',
      model: 'Corolla',
      year: 2022,
    });

    expect(vehicle.imageUrl).toBeNull();
    expect(vehicle.imageAuthorName).toBeNull();
    expect(vehicle.imageAuthorProfileUrl).toBeNull();
    expect(repo.items).toHaveLength(1);
  });

  it('não busca imagem quando o rascunho já informa uma URL', async () => {
    const repo = new InMemoryVehicleRepository();

    const vehicle = await new CreateVehicleUseCase(repo, imageSearch).execute('user-1', {
      brand: 'Toyota',
      model: 'Corolla',
      year: 2022,
      imageUrl: 'https://images.example.com/corolla.jpg',
    });

    expect(imageSearch.search).not.toHaveBeenCalled();
    expect(vehicle.imageUrl).toBe('https://images.example.com/corolla.jpg');
  });
});