import { User, UserDraft } from '../../domain/user';
import { Email } from '../../domain/email.value-object';

export interface UserRepository {
  findByEmail(email: Email): Promise<User | null>;
  findById(id: string): Promise<User | null>;
  create(draft: UserDraft): Promise<User>;
  updatePasswordHash(id: string, hash: string, version: number): Promise<void>;
}
