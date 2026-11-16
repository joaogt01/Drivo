import 'reflect-metadata';
import { LoginUseCase } from './login.use-case';
import { InMemoryUserRepository } from '../testing/in-memory-user.repository';
import { FakePasswordHasher } from '../testing/fake-password.hasher';
import { FakeTokenIssuer } from '../testing/fake-token.issuer';
import { InvalidCredentialsError } from '../domain/auth.errors';
import { Email } from '../domain/email.value-object';

describe('LoginUseCase', () => {
  let repo: InMemoryUserRepository;
  let hasher: FakePasswordHasher;
  let issuer: FakeTokenIssuer;
  let useCase: LoginUseCase;

  beforeEach(() => {
    repo = new InMemoryUserRepository();
    hasher = new FakePasswordHasher();
    issuer = new FakeTokenIssuer();
    useCase = new LoginUseCase(repo, hasher, issuer);
  });

  it('autentica um usuário com credenciais válidas', async () => {
    const hash = await hasher.hash('Senha123');
    await repo.create({
      name: 'João',
      email: new Email('joao@teste.com'),
      passwordHash: hash,
    });

    const result = await useCase.execute('joao@teste.com', 'Senha123');

    expect(result.user.name).toBe('João');
    expect(result.user.email).toBe('joao@teste.com');
    expect(result.accessToken).toBe('fake-access-token');
    expect(result.refreshToken).toBe('fake-refresh-token');
  });

  it('falha com senha incorreta', async () => {
    const hash = await hasher.hash('Senha123');
    await repo.create({
      name: 'João',
      email: new Email('joao@teste.com'),
      passwordHash: hash,
    });

    await expect(
      useCase.execute('joao@teste.com', 'Errada123'),
    ).rejects.toThrow(InvalidCredentialsError);
  });

  it('falha se o usuário não existe', async () => {
    await expect(
      useCase.execute('inexistente@teste.com', 'Senha123'),
    ).rejects.toThrow(InvalidCredentialsError);
  });

  it('executa hash mesmo quando usuário não existe (tempo constante)', async () => {
    // O FakePasswordHasher registra hashes. Se compare for chamado,
    // o DUMMY_HASH será comparado — o fake não falha porque o hash não está no store,
    // mas a comparação ocorre.
    let compareCalled = false;
    const originalCompare = hasher.compare.bind(hasher);
    hasher.compare = async (...args: [string, string]) => {
      compareCalled = true;
      return originalCompare(...args);
    };

    await expect(
      useCase.execute('inexistente@teste.com', 'Senha123'),
    ).rejects.toThrow(InvalidCredentialsError);

    expect(compareCalled).toBe(true);
  });

  it('falha se o e-mail é inválido', async () => {
    await expect(
      useCase.execute('nao-email', 'Senha123'),
    ).rejects.toThrow('E-mail inválido');
  });
});
