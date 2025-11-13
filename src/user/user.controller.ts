import {
  Body,
  Controller,
  Get,
  Post,
  UnauthorizedException,
  Headers,
} from '@nestjs/common';
import { UserService } from './user.service';
import { CreateUserDto } from './decorators/createUserDto.decorator';
import { Serialize } from 'src/interceptors/serialize.interceptor';
import { UserDto } from './decorators/user.decorator';
import { LoginDto, RefreshDto } from './decorators/login.decorator';
import { PreLogin } from 'src/auth/decorators/prelogin.decorator';

@Controller('auth')
@Serialize(UserDto)
export class UserController {
  constructor(private userService: UserService) {}

  @Post('createUser')
  async createUser(@Body() createUserDto: CreateUserDto) {
    return this.userService.createUser(createUserDto);
  }

  @PreLogin()
  @Post('login')
  async login(@Body() loginDto: LoginDto) {
    const { email, password } = loginDto;
    const user = await this.userService.validateUserCredentials(
      password,
      email,
    );
    console.log('Validated user:', user);
    if (!user) throw new UnauthorizedException('Invalid credentials');
    const tokens = await this.userService.generateTokens(user);
    console.log('User logged in:', tokens);

    return tokens;
  }

  @Get('user')
  async getUser(@Headers('authorization') authorization?: string) {
    const token = authorization?.startsWith('Bearer ')
      ? authorization.slice(7)
      : authorization;

    const isValid = this.userService.validateAuthToken(token);
    if (!isValid)
      throw new UnauthorizedException('Invalid authorization token');

    const payload = this.userService.validateAuthToken(token);

    if (typeof payload !== 'object' || !payload || !('userId' in payload)) {
      throw new UnauthorizedException('Invalid token payload');
    }

    return this.userService.getUser(payload.userId as string);
  }

  @Post('refresh')
  async refresh(@Body() body: RefreshDto) {
    const { refresh_token } = body;
    const userId = this.userService.verifyRefreshToken(refresh_token);
    if (!userId) throw new UnauthorizedException('Invalid refresh token');

    const user = await this.userService.getUser(userId);
    return this.userService.generateTokens(user);
  }
}
