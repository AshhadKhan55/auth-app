import { Controller, Post } from '@nestjs/common';
import { UserService } from '../user/user.service';
import { Public } from './decorators/public.decorator';

@Controller('prelogin')
export class PreLoginController {
  constructor(private userService: UserService) {}

  @Public()
  @Post('token')
  async getPreLoginToken() {
    const payload = { preLogin: true, timestamp: Date.now() };
    const token = await this.userService.generatePreLoginToken(payload);
    return { access_token: token };
  }
}
