import { Injectable } from '@nestjs/common';
import { PrismaService } from '../../../prisma/prisma.service';
import { Vehicle, VehicleDraft } from '../domain/vehicle';
import { Plate } from '../domain/plate.value-object';
import { Renavam } from '../domain/renavam.value-object';
import { Chassis } from '../domain/chassis.value-object';
import { VehicleConflictError } from '../domain/vehicle.errors';
import { NewVehicle, VehicleRepository } from '../domain/vehicle.repository';

@Injectable()
export class PrismaVehicleRepository extends VehicleRepository {
  constructor(private readonly prisma: PrismaService) {
    super();
  }

  create(ownerId: string, data: NewVehicle): Promise<Vehicle> {
    return this.translateConflict(() =>
      this.prisma.vehicle.create({
        data: {
          userId: ownerId,
          brand: data.brand,
          model: data.model,
          year: data.year,
          modelYear: data.modelYear,
          plate: data.plate,
          renavam: data.renavam,
          chassis: data.chassis,
          color: data.color,
          fuel: data.fuel,
          vehicleType: data.vehicleType,
          nickname: data.nickname,
          imageUrl: data.imageUrl,
          imageAuthorName: data.imageAuthorName,
          imageAuthorProfileUrl: data.imageAuthorProfileUrl,
        },
      }),
    ).then((raw) => this.mapToDomain(raw));
  }

  findAllByOwner(ownerId: string): Promise<Vehicle[]> {
    return this.prisma.vehicle.findMany({
      where: { userId: ownerId },
      orderBy: { createdAt: 'desc' },
    }).then((rows) => rows.map((row) => this.mapToDomain(row)));
  }

  findByIdAndOwner(id: string, ownerId: string): Promise<Vehicle | null> {
    return this.prisma.vehicle.findFirst({ where: { id, userId: ownerId } })
      .then((row) => (row ? this.mapToDomain(row) : null));
  }

  update(id: string, data: VehicleDraft): Promise<Vehicle> {
    return this.translateConflict(() =>
      this.prisma.vehicle.update({
        where: { id },
        data: {
          brand: data.brand,
          model: data.model,
          year: data.year,
          modelYear: data.modelYear,
          plate: data.plate,
          renavam: data.renavam,
          chassis: data.chassis,
          color: data.color,
          fuel: data.fuel,
          vehicleType: data.vehicleType,
          nickname: data.nickname,
          imageUrl: data.imageUrl,
          imageAuthorName: data.imageAuthorName,
          imageAuthorProfileUrl: data.imageAuthorProfileUrl,
        },
      }),
    ).then((raw) => this.mapToDomain(raw));
  }

  async delete(id: string): Promise<void> {
    await this.prisma.vehicle.delete({ where: { id } });
  }

  /** P2002 (violação de unicidade) é detalhe do Prisma: vira erro de domínio. */
  private async translateConflict<T>(operation: () => Promise<T>): Promise<T> {
    try {
      return await operation();
    } catch (error: unknown) {
      const err = error as { code?: string };
      if (err?.code === 'P2002') {
        throw new VehicleConflictError();
      }
      throw error;
    }
  }

  private mapToDomain(raw: {
    id: string;
    userId: string;
    brand: string;
    model: string;
    year: number;
    modelYear: number | null;
    plate: string | null;
    renavam: string | null;
    chassis: string | null;
    color: string | null;
    fuel: string | null;
    vehicleType: string | null;
    nickname: string | null;
    imageUrl: string | null;
    imageAuthorName: string | null;
    imageAuthorProfileUrl: string | null;
    createdAt: Date;
    updatedAt: Date;
  }): Vehicle {
    return {
      id: raw.id,
      userId: raw.userId,
      brand: raw.brand,
      model: raw.model,
      year: raw.year,
      modelYear: raw.modelYear,
      plate: raw.plate ? new Plate(raw.plate) : null,
      renavam: raw.renavam ? new Renavam(raw.renavam) : null,
      chassis: raw.chassis ? new Chassis(raw.chassis) : null,
      color: raw.color,
      fuel: raw.fuel,
      vehicleType: raw.vehicleType,
      nickname: raw.nickname,
      imageUrl: raw.imageUrl,
      imageAuthorName: raw.imageAuthorName,
      imageAuthorProfileUrl: raw.imageAuthorProfileUrl,
      createdAt: raw.createdAt,
      updatedAt: raw.updatedAt,
    };
  }
}