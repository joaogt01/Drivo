import 'reflect-metadata';
import { RefreshTokensUseCase } from './refresh-tokens.use-case';
import { InMemoryUserRepository } from '../testing/in-memory-user.repository';
import { FakeTokenIssuer } from '../testing/fake-token.issuer';
import { InMemoryRefreshTokenRepository } from '../testing/in-memory-refresh-token.repository';
import { Email } from '../domain/email.value-object';
import { UnauthorizedException } from '@nestjs/common';

describe('RefreshTokensUseCase', () => {
  let repo: InMemoryUserRepository;
  let issuer: FakeTokenIssuer;
  let refreshRepo: InMemoryRefreshTokenRepository;
  let useCase: RefreshTokensUseCase;

  beforeEach(() => {
    repo = new InMemoryUserRepository();
    issuer = new FakeTokenIssuer();
    refreshRepo = new InMemoryRefreshTokenRepository();
    useCase = new RefreshTokensUseCase(repo, issuer, refreshRepo);
  });

  it('emite novos tokens com refresh token válido', async () => {
    const user = await repo.create({
      name: 'João',
      email: new Email('joao@teste.com'),
      passwordHash: 'hashed:Senha123',
    });

    // Simula um refresh token válido (o fake issuer retorna 'fake-refresh-token')
    // No teste, precisamos criar o hash do token que o fake issuer retorna
    const { createHash } = await import('crypto');
    const tokenHash = createHash('sha256').update('fake-refresh-token').digest('hex');
    await refreshRepo.create(user.id, tokenHash, new Date(Date.now() + 60000));

    const result = await useCase.execute('fake-refresh-token');

    expect(result.user.id).toBe(user.id);
    expect(result.accessToken).toBe('fake-access-token');
    expect(result.refreshToken).toBe('fake-refresh-token');
  });

  it('falha se o refresh token está ausente', async () => {
    await expect(useCase.execute('')).rejects.toThrow(UnauthorizedException);
  });

  it('falha se o refresh token é inválido', async () => {
    await expect(useCase.execute('token-inexistente')).rejects.toThrow(
      UnauthorizedException,
    );
  });

  it('falha se o refresh token expirou', async () => {
    const user = await repo.create({
      name: 'João',
      email: new Email('joao@teste.com'),
      passwordHash: 'hashed:Senha123',
    });

    const { createHash } = await import('crypto');
    const tokenHash = createHash('sha256').update('fake-refresh-token').digest('hex');
    await refreshRepo.create(user.id, tokenHash, new Date(Date.now() - 60000));

    await expect(useCase.execute('fake-refresh-token')).rejects.toThrow(
      UnauthorizedException,
    );
  });

  it('falha se o usuário foi deletado', async () => {
    const user = await repo.create({
      name: 'João',
      email: new Email('joao@teste.com'),
      passwordHash: 'hashed:Senha123',
    });

    const { createHash } = await import('crypto');
    const tokenHash = createHash('sha256').update('fake-refresh-token').digest('hex');
    await refreshRepo.create(user.id, tokenHash, new Date(Date.now() + 60000));

    // Remove o usuário do repositório
    repo.clear();

    await expect(useCase.execute('fake-refresh-token')).rejects.toThrow(
      UnauthorizedException,
    );
  });

  it('revoga o refresh token usado (rotation)', async () => {
    const user = await repo.create({
      name: 'João',
      email: new Email('joao@teste.com'),
      passwordHash: 'hashed:Senha123',
    });

    const { createHash } = await import('crypto');
    const tokenHash = createHash('sha256').update('fake-refresh-token').digest('hex');
    await refreshRepo.create(user.id, tokenHash, new Date(Date.now() + 60000));

    await useCase.execute('fake-refresh-token');

    // O token antigo deve ter sido revogado
    const remaining = await refreshRepo.findByTokenHash(tokenHash);
    expect(remaining).toBeNull();
  });
});
