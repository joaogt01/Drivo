export const VEHICLE_IMAGE_SEARCH = Symbol('VEHICLE_IMAGE_SEARCH');

export interface VehicleImageSearchResult {
  imageUrl: string;
  authorName: string;
  authorProfileUrl: string;
}

export interface VehicleImageSearch {
  search(
    brand: string,
    model: string,
    year?: number,
  ): Promise<VehicleImageSearchResult | null>;
}