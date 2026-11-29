import { Inject, Injectable } from '@nestjs/common';
import { VEHICLE_IMAGE_SEARCH } from './ports/vehicle-image-search';
import type { VehicleImageSearch } from './ports/vehicle-image-search';
import { normalizeVehicleDraft } from '../domain/vehicle';
import { NewVehicle, VehicleRepository } from '../domain/vehicle.repository';

@Injectable()
export class CreateVehicleUseCase {
  constructor(
    private readonly vehicles: VehicleRepository,
    @Inject(VEHICLE_IMAGE_SEARCH)
    private readonly imageSearch: VehicleImageSearch,
  ) {}

  async execute(ownerId: string, input: NewVehicle) {
    const draft = normalizeVehicleDraft(input);

    if (!draft.imageUrl) {
      const image = await this.imageSearch.search(
        draft.brand,
        draft.model,
        draft.year,
      );

      if (image) {
        draft.imageUrl = image.imageUrl;
        draft.imageAuthorName = image.authorName;
        draft.imageAuthorProfileUrl = image.authorProfileUrl;
      }
    }

    return this.vehicles.create(ownerId, draft);
  }
}