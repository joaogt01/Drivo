import { jest } from '@jest/globals';
import { PrismaService } from '../../../prisma/prisma.service';
import { VehicleConflictError } from '../domain/vehicle.errors';
import { PrismaVehicleRepository } from './prisma-vehicle.repository';

type AsyncFn = (...args: any[]) => Promise<any>;

describe('PrismaVehicleRepository', () => {
  const prisma = {
    vehicle: {
      create: jest.fn<AsyncFn>(),
      findMany: jest.fn<AsyncFn>(),
      findFirst: jest.fn<AsyncFn>(),
      update: jest.fn<AsyncFn>(),
      delete: jest.fn<AsyncFn>(),
    },
  };

  let repository: PrismaVehicleRepository;

  const uniqueViolation = () => ({ code: 'P2002', message: 'unique constraint violated' });

  beforeEach(() => {
    jest.clearAllMocks();
    repository = new PrismaVehicleRepository(
      prisma as unknown as PrismaService,
    );
  });

  it('cria vinculando o veículo ao dono', async () => {
    prisma.vehicle.create.mockResolvedValue({ id: 'vehicle-1' });

    await repository.create('user-1', { brand: 'Toyota', model: 'Corolla', year: 2022 });

    expect(prisma.vehicle.create).toHaveBeenCalledWith({
      data: { brand: 'Toyota', model: 'Corolla', year: 2022, userId: 'user-1' },
    });
  });

  it('persiste e mapeia os campos de imagem no create e no update', async () => {
    const imageFields = {
      imageUrl: 'https://images.unsplash.com/photo',
      imageAuthorName: 'Ana Fotógrafa',
      imageAuthorProfileUrl: 'https://unsplash.com/@ana',
    };
    const rawVehicle = {
      id: 'vehicle-1',
      userId: 'user-1',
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
      ...imageFields,
      createdAt: new Date(),
      updatedAt: new Date(),
    };
    prisma.vehicle.create.mockResolvedValue(rawVehicle);

    const created = await repository.create('user-1', {
      brand: 'Toyota',
      model: 'Corolla',
      year: 2022,
      ...imageFields,
    });

    expect(prisma.vehicle.create).toHaveBeenCalledWith({
      data: expect.objectContaining(imageFields),
    });
    expect(created).toEqual(expect.objectContaining(imageFields));

    prisma.vehicle.update.mockResolvedValue(rawVehicle);
    const updated = await repository.update('vehicle-1', imageFields);

    expect(prisma.vehicle.update).toHaveBeenCalledWith({
      where: { id: 'vehicle-1' },
      data: expect.objectContaining(imageFields),
    });
    expect(updated).toEqual(expect.objectContaining(imageFields));
  });

  it('lista só os veículos do dono, do mais recente ao mais antigo', async () => {
    prisma.vehicle.findMany.mockResolvedValue([]);

    await repository.findAllByOwner('user-1');

    expect(prisma.vehicle.findMany).toHaveBeenCalledWith({
      where: { userId: 'user-1' },
      orderBy: { createdAt: 'desc' },
    });
  });

  it('busca por id restringindo ao dono', async () => {
    prisma.vehicle.findFirst.mockResolvedValue(null);

    await repository.findByIdAndOwner('vehicle-1', 'user-2');

    expect(prisma.vehicle.findFirst).toHaveBeenCalledWith({
      where: { id: 'vehicle-1', userId: 'user-2' },
    });
  });

  it('traduz P2002 em VehicleConflictError ao criar', async () => {
    prisma.vehicle.create.mockRejectedValue(uniqueViolation());

    await expect(
      repository.create('user-1', { brand: 'A', model: 'B', year: 2020 }),
    ).rejects.toBeInstanceOf(VehicleConflictError);
  });

  it('traduz P2002 em VehicleConflictError ao atualizar', async () => {
    prisma.vehicle.update.mockRejectedValue(uniqueViolation());

    await expect(repository.update('vehicle-1', { plate: 'ABC1D23' })).rejects.toBeInstanceOf(
      VehicleConflictError,
    );
  });

  it('repassa erros que não são de unicidade', async () => {
    const boom = new Error('conexão perdida');
    prisma.vehicle.create.mockRejectedValue(boom);

    await expect(
      repository.create('user-1', { brand: 'A', model: 'B', year: 2020 }),
    ).rejects.toBe(boom);
  });
});