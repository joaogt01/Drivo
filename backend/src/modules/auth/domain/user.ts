import { Email } from './email.value-object';

export interface User {
  readonly id: string;
  readonly name: string;
  readonly email: Email;
  readonly passwordHash: string;
  readonly passwordVersion: number;
  readonly createdAt: Date;
}

export interface UserDraft {
  name: string;
  email: Email;
  passwordHash: string;
}
