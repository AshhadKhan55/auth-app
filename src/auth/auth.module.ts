import { Module } from '@nestjs/common';
import { PreLoginController } from './prelogin.controller';
import { UserModule } from 'src/user/user.module';

@Module({
  controllers: [PreLoginController],
  imports: [UserModule],
})
export class AuthModule {}
