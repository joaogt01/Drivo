import { Vehicle, VehicleDraft } from '../domain/vehicle';
import { Plate } from '../domain/plate.value-object';
import { Renavam } from '../domain/renavam.value-object';
import { Chassis } from '../domain/chassis.value-object';
import { NewVehicle, VehicleRepository } from '../domain/vehicle.repository';

/** Fake usado só nos testes. Substitui o mock do Prisma. */
export class InMemoryVehicleRepository extends VehicleRepository {
  items: Vehicle[] = [];
  private sequence = 0;

  async create(ownerId: string, data: NewVehicle): Promise<Vehicle> {
    const now = new Date(++this.sequence * 1000);
    // Converte strings para value objects se necessário
    const plate = typeof data.plate === 'string'
      ? new Plate(data.plate)
      : data.plate ?? null;
    const renavam = typeof data.renavam === 'string'
      ? new Renavam(data.renavam)
      : data.renavam ?? null;
    const chassis = typeof data.chassis === 'string'
      ? new Chassis(data.chassis)
      : data.chassis ?? null;

    const vehicle: Vehicle = {
      id: `vehicle-${this.sequence}`,
      userId: ownerId,
      modelYear: data.modelYear ?? null,
      plate,
      renavam,
      chassis,
      color: data.color ?? null,
      fuel: data.fuel ?? null,
      vehicleType: data.vehicleType ?? null,
      nickname: data.nickname ?? null,
      imageUrl: data.imageUrl ?? null,
      imageAuthorName: data.imageAuthorName ?? null,
      imageAuthorProfileUrl: data.imageAuthorProfileUrl ?? null,
      brand: data.brand,
      model: data.model,
      year: data.year,
      createdAt: now,
      updatedAt: now,
    };
    this.items.push(vehicle);
    return vehicle;
  }

  async findAllByOwner(ownerId: string): Promise<Vehicle[]> {
    return this.items
      .filter((v) => v.userId === ownerId)
      .sort((a, b) => b.createdAt.getTime() - a.createdAt.getTime());
  }

  async findByIdAndOwner(id: string, ownerId: string): Promise<Vehicle | null> {
    return this.items.find((v) => v.id === id && v.userId === ownerId) ?? null;
  }

  async update(id: string, data: VehicleDraft): Promise<Vehicle> {
    const index = this.items.findIndex((v) => v.id === id);
    const current = this.items[index];
    const updated: Vehicle = {
      ...current,
      brand: data.brand !== undefined ? data.brand : current.brand,
      model: data.model !== undefined ? data.model : current.model,
      year: data.year !== undefined ? data.year : current.year,
      modelYear: data.modelYear !== undefined ? data.modelYear : current.modelYear,
      plate: data.plate !== undefined
        ? (data.plate ? new Plate(data.plate) : null)
        : current.plate,
      renavam: data.renavam !== undefined
        ? (data.renavam ? new Renavam(data.renavam) : null)
        : current.renavam,
      chassis: data.chassis !== undefined
        ? (data.chassis ? new Chassis(data.chassis) : null)
        : current.chassis,
      color: data.color !== undefined ? data.color : current.color,
      fuel: data.fuel !== undefined ? data.fuel : current.fuel,
      vehicleType: data.vehicleType !== undefined ? data.vehicleType : current.vehicleType,
      nickname: data.nickname !== undefined ? data.nickname : current.nickname,
      imageUrl: data.imageUrl !== undefined ? data.imageUrl : current.imageUrl,
      imageAuthorName: data.imageAuthorName !== undefined
        ? data.imageAuthorName
        : current.imageAuthorName,
      imageAuthorProfileUrl: data.imageAuthorProfileUrl !== undefined
        ? data.imageAuthorProfileUrl
        : current.imageAuthorProfileUrl,
      updatedAt: new Date(),
    };
    this.items[index] = updated;
    return updated;
  }

  async delete(id: string): Promise<void> {
    this.items = this.items.filter((v) => v.id !== id);
  }
}