import 'reflect-metadata';
import { RegisterUseCase } from './register.use-case';
import { InMemoryUserRepository } from '../testing/in-memory-user.repository';
import { FakePasswordHasher } from '../testing/fake-password.hasher';
import { FakeTokenIssuer } from '../testing/fake-token.issuer';
import { EmailAlreadyRegisteredError } from '../domain/auth.errors';

describe('RegisterUseCase', () => {
  let repo: InMemoryUserRepository;
  let hasher: FakePasswordHasher;
  let issuer: FakeTokenIssuer;
  let useCase: RegisterUseCase;

  beforeEach(() => {
    repo = new InMemoryUserRepository();
    hasher = new FakePasswordHasher();
    issuer = new FakeTokenIssuer();
    useCase = new RegisterUseCase(repo, hasher, issuer);
  });

  it('registra um usuário e retorna tokens', async () => {
    const result = await useCase.execute('João', 'joao@teste.com', 'Senha123');

    expect(result.user.id).toBeDefined();
    expect(result.user.name).toBe('João');
    expect(result.user.email).toBe('joao@teste.com');
    expect(result.accessToken).toBe('fake-access-token');
    expect(result.refreshToken).toBe('fake-refresh-token');
  });

  it('falha se o e-mail já está cadastrado', async () => {
    await useCase.execute('João', 'joao@teste.com', 'Senha123');

    await expect(
      useCase.execute('Maria', 'joao@teste.com', 'Outra123'),
    ).rejects.toThrow(EmailAlreadyRegisteredError);
  });

  it('normaliza o e-mail para minúsculas', async () => {
    const result = await useCase.execute('João', 'JOAO@TESTE.COM', 'Senha123');

    expect(result.user.email).toBe('joao@teste.com');
  });

  it('falha se a senha é muito curta', async () => {
    await expect(
      useCase.execute('João', 'joao@teste.com', '123'),
    ).rejects.toThrow('A senha deve ter pelo menos 8 caracteres');
  });

  it('falha se a senha excede 72 bytes UTF-8', async () => {
    const longPassword = 'a'.repeat(73);
    await expect(
      useCase.execute('João', 'joao@teste.com', longPassword),
    ).rejects.toThrow('72 bytes');
  });

  it('falha se o e-mail é inválido', async () => {
    await expect(
      useCase.execute('João', 'nao-email', 'Senha123'),
    ).rejects.toThrow('E-mail inválido');
  });
});
