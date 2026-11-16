import { Chassis, InvalidChassisError } from './chassis.value-object';

describe('Chassis', () => {
  it('aceita VIN válido com 17 caracteres', () => {
    const chassis = new Chassis('1HGBH41JXMN109186');
    expect(chassis.value).toBe('1HGBH41JXMN109186');
  });

  it('normaliza para maiúsculas', () => {
    const chassis = new Chassis('1hgbh41jxmn109186');
    expect(chassis.value).toBe('1HGBH41JXMN109186');
  });

  it('remove espaços', () => {
    const chassis = new Chassis(' 1HGBH41JXMN109186 ');
    expect(chassis.value).toBe('1HGBH41JXMN109186');
  });

  it('rejeita letras I, O e Q', () => {
    expect(() => new Chassis('1HGBH41JXMN10918I')).toThrow(InvalidChassisError);
    expect(() => new Chassis('1HGBH41JXMN10918O')).toThrow(InvalidChassisError);
    expect(() => new Chassis('1HGBH41JXMN10918Q')).toThrow(InvalidChassisError);
  });

  it('rejeita menos de 17 caracteres', () => {
    expect(() => new Chassis('1HGBH41JXMN10918')).toThrow(InvalidChassisError);
  });

  it('rejeita mais de 17 caracteres', () => {
    expect(() => new Chassis('1HGBH41JXMN1091867')).toThrow(InvalidChassisError);
  });

  it('rejeita string vazia', () => {
    expect(() => new Chassis('')).toThrow(InvalidChassisError);
  });
});
