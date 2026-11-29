import {
  Body,
  Controller,
  Delete,
  Get,
  Param,
  ParseUUIDPipe,
  Patch,
  Post,
  Req,
  UseGuards,
} from '@nestjs/common';
import { Request } from 'express';
import { JwtAuthGuard } from '../../auth/presentation/jwt-auth.guard';
import { CreateVehicleUseCase } from '../application/create-vehicle.use-case';
import { DeleteVehicleUseCase } from '../application/delete-vehicle.use-case';
import { GetVehicleUseCase } from '../application/get-vehicle.use-case';
import { ListVehiclesUseCase } from '../application/list-vehicles.use-case';
import { UpdateVehicleUseCase } from '../application/update-vehicle.use-case';
import { Vehicle } from '../domain/vehicle';
import { CreateVehicleDto } from './dto/create-vehicle.dto';
import { UpdateVehicleDto } from './dto/update-vehicle.dto';

interface AuthenticatedRequest extends Request {
  user: { id: string; email: string };
}

@Controller('vehicles')
@UseGuards(JwtAuthGuard)
export class VehiclesController {
  constructor(
    private readonly createVehicle: CreateVehicleUseCase,
    private readonly listVehicles: ListVehiclesUseCase,
    private readonly getVehicle: GetVehicleUseCase,
    private readonly updateVehicle: UpdateVehicleUseCase,
    private readonly deleteVehicle: DeleteVehicleUseCase,
  ) {}

  @Post()
  async create(@Req() request: AuthenticatedRequest, @Body() dto: CreateVehicleDto) {
    const vehicle = await this.createVehicle.execute(request.user.id, dto);
    return mapVehicleToResponse(vehicle);
  }

  @Get()
  async findAll(@Req() request: AuthenticatedRequest) {
    const vehicles = await this.listVehicles.execute(request.user.id);
    return vehicles.map(mapVehicleToResponse);
  }

  @Get(':id')
  async findOne(
    @Req() request: AuthenticatedRequest,
    @Param('id', ParseUUIDPipe) id: string,
  ) {
    const vehicle = await this.getVehicle.execute(request.user.id, id);
    return mapVehicleToResponse(vehicle);
  }

  @Patch(':id')
  async update(
    @Req() request: AuthenticatedRequest,
    @Param('id', ParseUUIDPipe) id: string,
    @Body() dto: UpdateVehicleDto,
  ) {
    const vehicle = await this.updateVehicle.execute(request.user.id, id, dto);
    return mapVehicleToResponse(vehicle);
  }

  @Delete(':id')
  async remove(
    @Req() request: AuthenticatedRequest,
    @Param('id', ParseUUIDPipe) id: string,
  ) {
    await this.deleteVehicle.execute(request.user.id, id);

    // mantém o contrato atual da API
    return { message: 'Veículo excluído com sucesso.' };
  }
}

/**
 * Serializa Vehicle para resposta HTTP, convertendo value objects
 * para strings brutas e omitindo campos internos (userId).
 */
function mapVehicleToResponse(v: Vehicle) {
  return {
    id: v.id,
    brand: v.brand,
    model: v.model,
    year: v.year,
    modelYear: v.modelYear,
    plate: v.plate?.value ?? null,
    renavam: v.renavam?.value ?? null,
    chassis: v.chassis?.value ?? null,
    color: v.color,
    fuel: v.fuel,
    vehicleType: v.vehicleType,
    nickname: v.nickname,
    imageUrl: v.imageUrl,
    imageAuthorName: v.imageAuthorName,
    imageAuthorProfileUrl: v.imageAuthorProfileUrl,
    createdAt: v.createdAt,
    updatedAt: v.updatedAt,
  };
}