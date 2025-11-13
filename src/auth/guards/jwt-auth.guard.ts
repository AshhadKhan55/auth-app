// src/auth/guards/token-auth.guard.ts
import {
  Injectable,
  CanActivate,
  ExecutionContext,
  UnauthorizedException,
} from '@nestjs/common';
import { Reflector } from '@nestjs/core';
import { IS_PUBLIC_KEY } from '../decorators/public.decorator';
import { IS_PRELOGIN_KEY } from '../decorators/prelogin.decorator';
import { UserService } from '../../user/user.service';
import { Request } from 'express';

@Injectable()
export class TokenAuthGuard implements CanActivate {
  constructor(
    private reflector: Reflector,
    private readonly userService: UserService,
  ) {}

  canActivate(context: ExecutionContext): boolean {
    const request: Request = context.switchToHttp().getRequest();

    const isPublic = this.reflector.getAllAndOverride<boolean>(IS_PUBLIC_KEY, [
      context.getHandler(),
      context.getClass(),
    ]);
    if (isPublic) return true;

    const isPreLogin = this.reflector.getAllAndOverride<boolean>(
      IS_PRELOGIN_KEY,
      [context.getHandler(), context.getClass()],
    );

    const authHeader = request.headers['authorization'] || '';
    const token = authHeader.startsWith('Bearer ')
      ? authHeader.slice(7)
      : authHeader;

    if (!token) throw new UnauthorizedException('Authorization token missing');

    if (isPreLogin) {
      // validate pre-login token
      const payload = this.userService.validatePreLoginToken(token);
      if (!payload) throw new UnauthorizedException('Invalid pre-login token');
      request['preLoginPayload'] = payload;
      return true;
    } else {
      // validate post-login JWT
      try {
        const user = this.userService.validateAuthToken(token);
        if (!user) throw new UnauthorizedException('Invalid access token');
        request['user'] = user;
        return true;
      } catch {
        throw new UnauthorizedException('Invalid access token');
      }
    }
  }
}
