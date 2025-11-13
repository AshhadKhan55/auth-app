// src/auth/decorators/prelogin.decorator.ts
import { SetMetadata } from '@nestjs/common';

export const IS_PRELOGIN_KEY = 'isPreLogin';
export const PreLogin = () => SetMetadata(IS_PRELOGIN_KEY, true);
