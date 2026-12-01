import { Injectable } from '@nestjs/common';
import { HashService } from '../hash/hash.service.js';
import { UserRepository } from './user.repository.js';
import type { PublicUser, UserWithPassword } from './user.types.js';

export interface CreateUserInput {
  email: string;
  password: string;
}

@Injectable()
export class UserService {
  constructor(
    private readonly userRepository: UserRepository,
    private readonly hashService: HashService,
  ) {}

  async create(input: CreateUserInput): Promise<PublicUser> {
    const passwordHash = await this.hashService.hash(input.password);
    return this.userRepository.create({
      email: input.email,
      passwordHash,
    });
  }

  async findByEmail(email: string): Promise<UserWithPassword | null> {
    return this.userRepository.findByEmail(email);
  }
}
