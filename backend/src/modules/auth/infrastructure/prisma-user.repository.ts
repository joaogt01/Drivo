import { Injectable } from '@nestjs/common';
import { PrismaService } from '../../../prisma/prisma.service';
import { User, UserDraft } from '../domain/user';
import { Email } from '../domain/email.value-object';
import { UserRepository } from '../application/ports/user.repository';

@Injectable()
export class PrismaUserRepository implements UserRepository {
  constructor(private readonly prisma: PrismaService) {}

  async findByEmail(email: Email): Promise<User | null> {
    const user = await this.prisma.user.findUnique({
      where: { email: email.value },
    });

    if (!user) return null;

    return this.mapToDomain(user);
  }

  async findById(id: string): Promise<User | null> {
    const user = await this.prisma.user.findUnique({
      where: { id },
    });

    if (!user) return null;

    return this.mapToDomain(user);
  }

  async create(draft: UserDraft): Promise<User> {
    const user = await this.prisma.user.create({
      data: {
        name: draft.name,
        email: draft.email.value,
        passwordHash: draft.passwordHash,
      },
    });

    return this.mapToDomain(user);
  }

  async updatePasswordHash(id: string, hash: string, version: number): Promise<void> {
    await this.prisma.user.update({
      where: { id },
      data: { passwordHash: hash, passwordVersion: version },
    });
  }

  private mapToDomain(raw: {
    id: string;
    name: string;
    email: string;
    passwordHash: string;
    passwordVersion: number;
    createdAt: Date;
  }): User {
    return {
      id: raw.id,
      name: raw.name,
      email: new Email(raw.email),
      passwordHash: raw.passwordHash,
      passwordVersion: raw.passwordVersion,
      createdAt: raw.createdAt,
    };
  }
}
