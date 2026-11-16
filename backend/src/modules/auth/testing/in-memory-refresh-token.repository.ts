import { RefreshTokenRecord, RefreshTokenRepository } from '../application/ports/refresh-token.repository';

export class InMemoryRefreshTokenRepository implements RefreshTokenRepository {
  private readonly store: RefreshTokenRecord[] = [];

  async create(userId: string, tokenHash: string, expiresAt: Date): Promise<RefreshTokenRecord> {
    const record: RefreshTokenRecord = {
      id: Math.random().toString(36).slice(2),
      userId,
      tokenHash,
      expiresAt,
    };
    this.store.push(record);
    return record;
  }

  async findByTokenHash(tokenHash: string): Promise<RefreshTokenRecord | null> {
    return this.store.find((r) => r.tokenHash === tokenHash) ?? null;
  }

  async deleteById(id: string): Promise<void> {
    const index = this.store.findIndex((r) => r.id === id);
    if (index !== -1) {
      this.store.splice(index, 1);
    }
  }

  async deleteByUserId(userId: string): Promise<void> {
    const index = this.store.findIndex((r) => r.userId === userId);
    while (index !== -1) {
      this.store.splice(index, 1);
      const nextIndex = this.store.findIndex((r) => r.userId === userId);
      if (nextIndex === -1) break;
    }
  }

  async deleteExpired(): Promise<void> {
    const now = new Date();
    for (let i = this.store.length - 1; i >= 0; i--) {
      if (this.store[i].expiresAt < now) {
        this.store.splice(i, 1);
      }
    }
  }

  clear(): void {
    this.store.length = 0;
  }
}
