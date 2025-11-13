/* eslint-disable @typescript-eslint/no-unsafe-assignment */
/* eslint-disable @typescript-eslint/no-unsafe-call */
import { Injectable, UnauthorizedException } from '@nestjs/common';
import { PassportStrategy } from '@nestjs/passport';
import { ExtractJwt, Strategy, JwtFromRequestFunction } from 'passport-jwt';
import { UserService } from 'src/user/user.service';

@Injectable()
export class JwtStrategy extends PassportStrategy(Strategy) {
  constructor(private userService: UserService) {
    const secret = process.env.JWT_ACCESS_SECRET;
    if (!secret) throw new Error('JWT_ACCESS_SECRET not set');
    const jwtFromRequest: JwtFromRequestFunction =
      // eslint-disable-next-line @typescript-eslint/no-unsafe-member-access
      ExtractJwt.fromAuthHeaderAsBearerToken();
    super({
      jwtFromRequest,
      secretOrKey: secret,
    });
  }

  async validate(payload: { userId: string }) {
    const user = await this.userService.getUser(payload.userId);
    if (!user) throw new UnauthorizedException('Invalid token payload');
    return user;
  }
}
