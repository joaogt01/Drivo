import { VehicleYear, InvalidYearError } from './year.value-object';

describe('VehicleYear', () => {
  const now = new Date('2026-06-01');

  it('aceita ano válido', () => {
    const year = new VehicleYear(2020, now);
    expect(year.value).toBe(2020);
  });

  it('aceita ano atual', () => {
    const year = new VehicleYear(2026, now);
    expect(year.value).toBe(2026);
  });

  it('aceita ano atual + 1 (fabricação)', () => {
    const year = new VehicleYear(2027, now);
    expect(year.value).toBe(2027);
  });

  it('aceita ano atual + 2 (modelo)', () => {
    const year = new VehicleYear(2028, now);
    expect(year.value).toBe(2028);
  });

  it('rejeita ano futuro além de +2', () => {
    expect(() => new VehicleYear(2029, now)).toThrow(InvalidYearError);
  });

  it('rejeita ano antes de 1900', () => {
    expect(() => new VehicleYear(1899, now)).toThrow(InvalidYearError);
  });

  it('rejeita ano 1900 (limite mínimo)', () => {
    const year = new VehicleYear(1900, now);
    expect(year.value).toBe(1900);
  });

  it('rejeita número não inteiro', () => {
    expect(() => new VehicleYear(2020.5, now)).toThrow(InvalidYearError);
  });

  it('usa data atual por padrão', () => {
    // Não deve lançar com ano atual real
    const currentYear = new Date().getFullYear();
    const year = new VehicleYear(currentYear);
    expect(year.value).toBe(currentYear);
  });
});
