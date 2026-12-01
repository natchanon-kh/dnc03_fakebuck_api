import { Injectable } from '@nestjs/common';
import * as bcrypt from 'bcrypt';
import { UserService } from '../user/user.service.js';
import type { RegisterDto } from './dto/register.dto.js';

const BCRYPT_SALT_ROUNDS = 10;

@Injectable()
export class AuthService {
  constructor(private readonly userService: UserService) {}

  async register(input: RegisterDto) {
    const passwordHash = await bcrypt.hash(input.password, BCRYPT_SALT_ROUNDS);
    return this.userService.create({
      email: input.email,
      passwordHash,
    });
  }
}
