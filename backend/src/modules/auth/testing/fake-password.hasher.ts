import { PasswordHasher } from '../application/ports/password.hasher';

export class FakePasswordHasher implements PasswordHasher {
  private store = new Map<string, string>();

  async hash(plain: string): Promise<string> {
    const hash = `hashed:${plain}`;
    this.store.set(hash, plain);
    return hash;
  }

  async compare(plain: string, hashed: string): Promise<boolean> {
    return this.store.get(hashed) === plain;
  }

  reset(): void {
    this.store.clear();
  }
}
