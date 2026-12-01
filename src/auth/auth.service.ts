import { Injectable } from '@nestjs/common';
import type { PublicUser } from '../user/user.types.js';
import { UserService } from '../user/user.service.js';
import type { RegisterDto } from './dto/register.dto.js';

@Injectable()
export class AuthService {
  constructor(private readonly userService: UserService) {}

  async register(input: RegisterDto): Promise<PublicUser> {
    return this.userService.create(input);
  }
}
