import { Module } from '@nestjs/common';
import { CreateVehicleUseCase } from './application/create-vehicle.use-case';
import { DeleteVehicleUseCase } from './application/delete-vehicle.use-case';
import { GetVehicleUseCase } from './application/get-vehicle.use-case';
import { ListVehiclesUseCase } from './application/list-vehicles.use-case';
import { UpdateVehicleUseCase } from './application/update-vehicle.use-case';
import { VEHICLE_IMAGE_SEARCH } from './application/ports/vehicle-image-search';
import { VehicleRepository } from './domain/vehicle.repository';
import { PrismaVehicleRepository } from './infrastructure/prisma-vehicle.repository';
import { UnsplashVehicleImageSearch } from './infrastructure/unsplash-vehicle-image.search';
import { VehiclesController } from './presentation/vehicles.controller';

@Module({
  controllers: [VehiclesController],
  providers: [
    { provide: VehicleRepository, useClass: PrismaVehicleRepository },
    { provide: VEHICLE_IMAGE_SEARCH, useClass: UnsplashVehicleImageSearch },
    CreateVehicleUseCase,
    ListVehiclesUseCase,
    GetVehicleUseCase,
    UpdateVehicleUseCase,
    DeleteVehicleUseCase,
  ],
})
export class VehiclesModule {}