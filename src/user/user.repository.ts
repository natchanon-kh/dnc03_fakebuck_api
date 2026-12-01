import { Injectable } from '@nestjs/common';
import { isUniqueConstraintError } from '../persistence/errors/prisma-error.js';
import { PrismaService } from '../persistence/prisma.service.js';
import { EmailAlreadyExistsError } from './errors/email-already-exists.error.js';
import type { PublicUser } from './user.types.js';

export interface CreateUserRecord {
  email: string;
  passwordHash: string;
}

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
        select: {
          id: true,
          email: true,
          displayName: true,
          bio: true,
          profileImageUrl: true,
          coverImageUrl: true,
          createdAt: true,
          updatedAt: true,
        },
      });
    } catch (error) {
      if (isUniqueConstraintError(error)) {
        throw new EmailAlreadyExistsError();
      }
      throw error;
    }
  }
}
