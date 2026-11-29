import { jest } from '@jest/globals';
import { Test, TestingModule } from '@nestjs/testing';
import { JwtAuthGuard } from '../../auth/presentation/jwt-auth.guard';
import { CreateVehicleUseCase } from '../application/create-vehicle.use-case';
import { DeleteVehicleUseCase } from '../application/delete-vehicle.use-case';
import { GetVehicleUseCase } from '../application/get-vehicle.use-case';
import { ListVehiclesUseCase } from '../application/list-vehicles.use-case';
import { UpdateVehicleUseCase } from '../application/update-vehicle.use-case';
import { Plate } from '../domain/plate.value-object';
import { VehiclesController } from './vehicles.controller';

type AsyncFn = (...args: any[]) => Promise<any>;

const now = new Date('2026-01-01');

function mockVehicle(overrides = {}) {
  return {
    id: 'vehicle-123',
    userId: 'user-123',
    brand: 'Toyota',
    model: 'Corolla',
    year: 2022,
    modelYear: null,
    plate: null,
    renavam: null,
    chassis: null,
    color: null,
    fuel: null,
    vehicleType: null,
    nickname: null,
    imageUrl: null,
    imageAuthorName: null,
    imageAuthorProfileUrl: null,
    createdAt: now,
    updatedAt: now,
    ...overrides,
  };
}

describe('VehiclesController', () => {
  let controller: VehiclesController;

  const createVehicle = { execute: jest.fn<AsyncFn>() };
  const listVehicles = { execute: jest.fn<AsyncFn>() };
  const getVehicle = { execute: jest.fn<AsyncFn>() };
  const updateVehicle = { execute: jest.fn<AsyncFn>() };
  const deleteVehicle = { execute: jest.fn<AsyncFn>() };

  const request = { user: { id: 'user-123', email: 'teste@example.com' } };

  beforeEach(async () => {
    jest.clearAllMocks();

    const module: TestingModule = await Test.createTestingModule({
      controllers: [VehiclesController],
      providers: [
        { provide: CreateVehicleUseCase, useValue: createVehicle },
        { provide: ListVehiclesUseCase, useValue: listVehicles },
        { provide: GetVehicleUseCase, useValue: getVehicle },
        { provide: UpdateVehicleUseCase, useValue: updateVehicle },
        { provide: DeleteVehicleUseCase, useValue: deleteVehicle },
      ],
    })
      .overrideGuard(JwtAuthGuard)
      .useValue({ canActivate: () => true })
      .compile();

    controller = module.get(VehiclesController);
  });

  it('deve ser definido', () => {
    expect(controller).toBeDefined();
  });

  it('cria um veículo para o usuário autenticado', async () => {
    const dto = { brand: 'Toyota', model: 'Corolla', year: 2022 } as any;
    createVehicle.execute.mockResolvedValue(mockVehicle());

    const result = await controller.create(request as any, dto);
    expect(result.id).toBe('vehicle-123');
    expect(result.brand).toBe('Toyota');
    expect('userId' in result).toBe(false);
    expect(createVehicle.execute).toHaveBeenCalledWith('user-123', dto);
  });

  it('lista os veículos do usuário autenticado', async () => {
    listVehicles.execute.mockResolvedValue([mockVehicle()]);

    const result = await controller.findAll(request as any);
    expect(result).toHaveLength(1);
    expect(result[0].id).toBe('vehicle-123');
    expect('userId' in result[0]).toBe(false);
    expect(listVehicles.execute).toHaveBeenCalledWith('user-123');
  });

  it('busca um veículo pelo ID', async () => {
    getVehicle.execute.mockResolvedValue(mockVehicle());

    const result = await controller.findOne(request as any, 'vehicle-123');
    expect(result.id).toBe('vehicle-123');
    expect('userId' in result).toBe(false);
    expect(getVehicle.execute).toHaveBeenCalledWith('user-123', 'vehicle-123');
  });

  it('atualiza um veículo do usuário autenticado', async () => {
    const dto = { color: 'Prata' } as any;
    updateVehicle.execute.mockResolvedValue(mockVehicle({ color: 'Prata' }));

    const result = await controller.update(request as any, 'vehicle-123', dto);
    expect(result.id).toBe('vehicle-123');
    expect(result.color).toBe('Prata');
    expect('userId' in result).toBe(false);
    expect(updateVehicle.execute).toHaveBeenCalledWith('user-123', 'vehicle-123', dto);
  });

  it('serializa value objects como strings', async () => {
    createVehicle.execute.mockResolvedValue(
      mockVehicle({ plate: new Plate('ABC1D23') }),
    );

    const result = await controller.create(request as any, {} as any);
    expect(result.plate).toBe('ABC1D23');
  });

  it('expõe imagem e crédito sem incluir campos internos', async () => {
    createVehicle.execute.mockResolvedValue(mockVehicle({
      imageUrl: 'https://images.unsplash.com/photo',
      imageAuthorName: 'Ana Fotógrafa',
      imageAuthorProfileUrl: 'https://unsplash.com/@ana',
    }));

    const result = await controller.create(request as any, {} as any);

    expect(result).toEqual(expect.objectContaining({
      imageUrl: 'https://images.unsplash.com/photo',
      imageAuthorName: 'Ana Fotógrafa',
      imageAuthorProfileUrl: 'https://unsplash.com/@ana',
    }));
    expect('userId' in result).toBe(false);
  });

  it('remove o veículo e mantém a mensagem de resposta da API', async () => {
    deleteVehicle.execute.mockResolvedValue(undefined);

    await expect(controller.remove(request as any, 'vehicle-123')).resolves.toEqual({
      message: 'Veículo excluído com sucesso.',
    });
    expect(deleteVehicle.execute).toHaveBeenCalledWith('user-123', 'vehicle-123');
  });
});