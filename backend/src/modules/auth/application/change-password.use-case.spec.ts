import 'reflect-metadata';
import { ChangePasswordUseCase } from './change-password.use-case';
import { InMemoryUserRepository } from '../testing/in-memory-user.repository';
import { FakePasswordHasher } from '../testing/fake-password.hasher';
import { InMemoryRefreshTokenRepository } from '../testing/in-memory-refresh-token.repository';
import { UserNotFoundError, InvalidCurrentPasswordError } from '../domain/auth.errors';
import { Email } from '../domain/email.value-object';

describe('ChangePasswordUseCase', () => {
  let repo: InMemoryUserRepository;
  let hasher: FakePasswordHasher;
  let refreshRepo: InMemoryRefreshTokenRepository;
  let useCase: ChangePasswordUseCase;

  beforeEach(() => {
    repo = new InMemoryUserRepository();
    hasher = new FakePasswordHasher();
    refreshRepo = new InMemoryRefreshTokenRepository();
    useCase = new ChangePasswordUseCase(repo, hasher, refreshRepo);
  });

  it('altera a senha com sucesso e invalida refresh tokens', async () => {
    const hash = await hasher.hash('SenhaAntiga123');
    const user = await repo.create({
      name: 'João',
      email: new Email('joao@teste.com'),
      passwordHash: hash,
    });

    // Cria um refresh token fictício
    await refreshRepo.create(user.id, 'hash1', new Date(Date.now() + 60000));

    await useCase.execute(user.id, 'SenhaAntiga123', 'NovaSenha123');

    const updated = await repo.findById(user.id);
    expect(updated!.passwordVersion).toBe(1);
    expect(updated!.passwordHash).toBe('hashed:NovaSenha123');

    // Refresh tokens devem ser invalidados
    const remaining = await refreshRepo.findByTokenHash('hash1');
    expect(remaining).toBeNull();
  });

  it('falha se o usuário não existe', async () => {
    await expect(
      useCase.execute('uuid-inexistente', 'Senha123', 'Nova123'),
    ).rejects.toThrow(UserNotFoundError);
  });

  it('falha se a senha atual está incorreta', async () => {
    const hash = await hasher.hash('SenhaReal123');
    const user = await repo.create({
      name: 'João',
      email: new Email('joao@teste.com'),
      passwordHash: hash,
    });

    await expect(
      useCase.execute(user.id, 'SenhaErrada123', 'Nova123'),
    ).rejects.toThrow(InvalidCurrentPasswordError);
  });

  it('falha se a nova senha é muito curta', async () => {
    const hash = await hasher.hash('SenhaAntiga123');
    const user = await repo.create({
      name: 'João',
      email: new Email('joao@teste.com'),
      passwordHash: hash,
    });

    await expect(
      useCase.execute(user.id, 'SenhaAntiga123', '123'),
    ).rejects.toThrow('A senha deve ter pelo menos 8 caracteres');
  });

  it('incrementa a versão da senha', async () => {
    const hash = await hasher.hash('SenhaAntiga1');
    const user = await repo.create({
      name: 'João',
      email: new Email('joao@teste.com'),
      passwordHash: hash,
    });

    await useCase.execute(user.id, 'SenhaAntiga1', 'NovaSenha2');
    await useCase.execute(user.id, 'NovaSenha2', 'NovaSenha3');

    const updated = await repo.findById(user.id);
    expect(updated!.passwordVersion).toBe(2);
  });
});
