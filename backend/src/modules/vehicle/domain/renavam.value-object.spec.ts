import { Renavam, InvalidRenavamError } from './renavam.value-object';

describe('Renavam', () => {
  it('aceita 11 dígitos numéricos', () => {
    const renavam = new Renavam('12345678901');
    expect(renavam.value).toBe('12345678901');
  });

  it('remove espaços', () => {
    const renavam = new Renavam(' 12345678901 ');
    expect(renavam.value).toBe('12345678901');
  });

  it('rejeita menos de 11 dígitos', () => {
    expect(() => new Renavam('1234567890')).toThrow(InvalidRenavamError);
  });

  it('rejeita mais de 11 dígitos', () => {
    expect(() => new Renavam('123456789012')).toThrow(InvalidRenavamError);
  });

  it('rejeita letras', () => {
    expect(() => new Renavam('1234567890A')).toThrow(InvalidRenavamError);
  });

  it('rejeita string vazia', () => {
    expect(() => new Renavam('')).toThrow(InvalidRenavamError);
  });
});
