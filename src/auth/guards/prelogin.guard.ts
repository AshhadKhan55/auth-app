// src/auth/guards/prelogin.guard.ts
import {
  Injectable,
  CanActivate,
  ExecutionContext,
  UnauthorizedException,
} from '@nestjs/common';
import { UserService } from '../../user/user.service';
import { Request } from 'express';

@Injectable()
export class PreLoginGuard implements CanActivate {
  constructor(private readonly userService: UserService) {}

  canActivate(context: ExecutionContext): boolean {
    const request: Request = context.switchToHttp().getRequest();
    const authHeader = request.headers['authorization'] || '';
    const token = authHeader.startsWith('Bearer ')
      ? authHeader.slice(7)
      : authHeader;
    console.log('Pre-login token:', token);
    if (!token) throw new UnauthorizedException('Pre-login token required');

    const payload = this.userService.validatePreLoginToken(token);
    if (!payload)
      throw new UnauthorizedException('Invalid or expired pre-login token');

    request['preLoginPayload'] = payload;
    return true;
  }
}
