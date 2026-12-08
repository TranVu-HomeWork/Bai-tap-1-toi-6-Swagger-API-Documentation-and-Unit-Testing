import { Module } from '@nestjs/common';
import { AppController } from './app.controller.js';
import { AppService } from './app.service.js';
import { DemoController } from './demo/demo.controller.js';
import { UsersModule } from './users/users.module.js';
import { AuthModule } from './auth/auth.module.js';

@Module({
  imports: [UsersModule, AuthModule],
  controllers: [AppController, DemoController],
  providers: [AppService],
})
export class AppModule {}
