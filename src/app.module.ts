import { Module } from '@nestjs/common';
import { AppController } from './app.controller.js';
import { AppConfigModule } from './config/app-config.module.js';
import { PrismaModule } from './persistence/prisma.module.js';
import { AuthModule } from './auth/auth.module.js';
import { UserModule } from './user/user.module.js';
import { HashModule } from './hash/hash.module.js';

@Module({
  imports: [AppConfigModule, PrismaModule, AuthModule, UserModule, HashModule],
  controllers: [AppController],
  providers: [],
})
export class AppModule {}
