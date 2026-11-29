import { Plate } from './plate.value-object';
import { Renavam } from './renavam.value-object';
import { Chassis } from './chassis.value-object';

export interface Vehicle {
  readonly id: string;
  readonly userId: string;
  readonly brand: string;
  readonly model: string;
  readonly year: number;
  readonly modelYear: number | null;
  readonly plate: Plate | null;
  readonly renavam: Renavam | null;
  readonly chassis: Chassis | null;
  readonly color: string | null;
  readonly fuel: string | null;
  readonly vehicleType: string | null;
  readonly nickname: string | null;
  readonly imageUrl: string | null;
  readonly imageAuthorName: string | null;
  readonly imageAuthorProfileUrl: string | null;
  readonly createdAt: Date;
  readonly updatedAt: Date;
}

/** Dados que o usuário pode informar. Todos opcionais (serve para criar e atualizar). */
export interface VehicleDraft {
  brand?: string;
  model?: string;
  year?: number;
  modelYear?: number | null;
  plate?: string | null;
  renavam?: string | null;
  chassis?: string | null;
  color?: string | null;
  fuel?: string | null;
  vehicleType?: string | null;
  nickname?: string | null;
  imageUrl?: string | null;
  imageAuthorName?: string | null;
  imageAuthorProfileUrl?: string | null;
}

const TRIMMED = [
  'brand',
  'model',
  'renavam',
  'color',
  'fuel',
  'vehicleType',
  'nickname',
  'imageAuthorName',
] as const;

const UPPERCASED = ['plate', 'chassis'] as const;

/**
 * Regra de normalização que antes vivia em VehiclesService.normalizeVehicleData:
 * trim em textos e caixa alta em placa e chassi. Campos ausentes (undefined)
 * são descartados, para o update não sobrescrever o que não foi enviado.
 *
 * A validação de formato (value objects) ocorre no repositório ao mapear
 * para o domínio, não aqui. Esta função só normaliza strings brutas.
 */
export function normalizeVehicleDraft<T extends VehicleDraft>(input: T): T {
  const out: Record<string, unknown> = {};

  for (const [key, value] of Object.entries(input)) {
    if (value !== undefined) out[key] = value;
  }

  for (const key of TRIMMED) {
    if (typeof out[key] === 'string') out[key] = (out[key] as string).trim();
  }

  for (const key of UPPERCASED) {
    if (typeof out[key] === 'string') {
      out[key] = (out[key] as string).trim().toUpperCase();
    }
  }

  return out as T;
}