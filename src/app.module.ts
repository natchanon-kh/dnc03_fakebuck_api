import { Module } from '@nestjs/common';
import { AppController } from './app.controller.js';
import { AppConfigModule } from './config/app-config.module.js';
import { PrismaModule } from './persistence/prisma.module.js';
import { AuthModule } from './auth/auth.module.js';
import { UserModule } from './user/user.module.js';

@Module({
  imports: [AppConfigModule, PrismaModule, AuthModule, UserModule],
  controllers: [AppController],
  providers: [],
})
export class AppModule {}
