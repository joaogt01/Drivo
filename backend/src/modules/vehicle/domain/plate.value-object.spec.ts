import { Plate, InvalidPlateError } from './plate.value-object';

describe('Plate', () => {
  it('aceita placa Mercosul', () => {
    const plate = new Plate('ABC1D23');
    expect(plate.value).toBe('ABC1D23');
  });

  it('aceita placa antiga', () => {
    const plate = new Plate('ABC1234');
    expect(plate.value).toBe('ABC1234');
  });

  it('normaliza para maiúsculas', () => {
    const plate = new Plate('abc1d23');
    expect(plate.value).toBe('ABC1D23');
  });

  it('remove espaços', () => {
    const plate = new Plate(' abc1d23 ');
    expect(plate.value).toBe('ABC1D23');
  });

  it('rejeita formato inválido', () => {
    expect(() => new Plate('ABC123')).toThrow(InvalidPlateError);
    expect(() => new Plate('123ABC')).toThrow(InvalidPlateError);
    expect(() => new Plate('ABC1D2')).toThrow(InvalidPlateError);
    expect(() => new Plate('')).toThrow(InvalidPlateError);
  });
});
