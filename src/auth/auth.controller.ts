import { Body, Controller, Post } from '@nestjs/common';
import type { PublicUser } from '../user/user.types.js';
import { AuthService } from './auth.service.js';
import { type RegisterDto, registerSchema } from './dto/register.dto.js';

@Controller('auth')
export class AuthController {
  constructor(private readonly authService: AuthService) {}

  @Post('register')
  async register(
    @Body({ schema: registerSchema }) body: RegisterDto,
  ): Promise<{ data: PublicUser }> {
    const user = await this.authService.register(body);
    return { data: user };
  }
}
