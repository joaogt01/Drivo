import { User, UserDraft } from '../domain/user';
import { Email } from '../domain/email.value-object';
import { UserRepository } from '../application/ports/user.repository';

export class InMemoryUserRepository implements UserRepository {
  private users: User[] = [];

  async findByEmail(email: Email): Promise<User | null> {
    return this.users.find((u) => u.email.value === email.value) ?? null;
  }

  async findById(id: string): Promise<User | null> {
    return this.users.find((u) => u.id === id) ?? null;
  }

  async create(draft: UserDraft): Promise<User> {
    const user: User = {
      id: Math.random().toString(36).slice(2),
      name: draft.name,
      email: draft.email,
      passwordHash: draft.passwordHash,
      passwordVersion: 0,
      createdAt: new Date(),
    };
    this.users.push(user);
    return user;
  }

  async updatePasswordHash(id: string, hash: string, version: number): Promise<void> {
    const user = this.users.find((u) => u.id === id);
    if (user) {
      Object.assign(user, { passwordHash: hash, passwordVersion: version });
    }
  }

  clear(): void {
    this.users = [];
  }
}
