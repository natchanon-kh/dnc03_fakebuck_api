import { Injectable } from '@nestjs/common';
import { JwtService } from '@nestjs/jwt';
import { HashService } from '../hash/hash.service.js';
import { UserService } from '../user/user.service.js';
import type { PublicUser } from '../user/user.types.js';
import type { LoginDto } from './dto/login.dto.js';
import type { RegisterDto } from './dto/register.dto.js';
import { InvalidCredentialsError } from './errors/invalid-credentials.error.js';

export interface LoginResult {
  accessToken: string;
  user: PublicUser;
}

export interface JwtPayload {
  sub: string;
  email: string;
}

@Injectable()
export class AuthService {
  constructor(
    private readonly userService: UserService,
    private readonly hashService: HashService,
    private readonly jwtService: JwtService,
  ) {}

  async register(input: RegisterDto): Promise<PublicUser> {
    return this.userService.create(input);
  }

  async login(input: LoginDto): Promise<LoginResult> {
    const user = await this.userService.findByEmail(input.email);
    if (!user) {
      throw new InvalidCredentialsError();
    }

    const isValid = await this.hashService.compare(
      input.password,
      user.passwordHash,
    );
    if (!isValid) {
      throw new InvalidCredentialsError();
    }

    const { passwordHash: _, ...publicUser } = user;
    const payload: JwtPayload = { sub: publicUser.id, email: publicUser.email };
    const accessToken = await this.jwtService.signAsync(payload);
    return { accessToken, user: publicUser };
  }
}
