import { Injectable } from '@nestjs/common';
import { isUniqueConstraintError } from '../persistence/errors/prisma-error.js';
import { PrismaService } from '../persistence/prisma.service.js';
import { EmailAlreadyExistsError } from './errors/email-already-exists.error.js';
import type { PublicUser, UserWithPassword } from './user.types.js';

export interface CreateUserRecord {
  email: string;
  passwordHash: string;
}

const PUBLIC_USER_SELECT = {
  id: true,
  email: true,
  displayName: true,
  bio: true,
  profileImageUrl: true,
  coverImageUrl: true,
  createdAt: true,
  updatedAt: true,
} as const;

@Injectable()
export class UserRepository {
  constructor(private readonly prisma: PrismaService) {}

  async create(data: CreateUserRecord): Promise<PublicUser> {
    try {
      return await this.prisma.user.create({
        data: {
          email: data.email,
          passwordHash: data.passwordHash,
        },
        select: PUBLIC_USER_SELECT,
      });
    } catch (error) {
      if (isUniqueConstraintError(error)) {
        throw new EmailAlreadyExistsError();
      }
      throw error;
    }
  }

  async findByEmail(email: string): Promise<UserWithPassword | null> {
    return this.prisma.user.findUnique({
      where: { email },
      select: {
        ...PUBLIC_USER_SELECT,
        passwordHash: true,
      },
    });
  }
}
