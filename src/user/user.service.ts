/* eslint-disable @typescript-eslint/no-unsafe-assignment */
import {
  ConflictException,
  HttpException,
  Injectable,
  InternalServerErrorException,
  NotFoundException,
} from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import { Model } from 'mongoose';
import { User, UserDocument } from './schemas/user.schema';
import { CreateUserDto } from './decorators/createUserDto.decorator';
import { JwtService, JwtSignOptions } from '@nestjs/jwt';
import * as bcrypt from 'bcrypt';
import { ConfigService } from '@nestjs/config';

type JwtPayload = {
  sub?: string;
  iat?: number;
  exp?: number;
  [key: string]: unknown;
};

@Injectable()
export class UserService {
  constructor(
    @InjectModel(User.name) private userModel: Model<UserDocument>,
    private readonly jwtService: JwtService,
    private configService: ConfigService,
  ) {}

  validatePreLoginToken(token: string) {
    try {
      return this.jwtService.verify<JwtPayload>(token, {
        secret: this.configService.get('JWT_PRELOGIN_SECRET'),
      });
    } catch {
      return null;
    }
  }

  async generatePreLoginToken(payload: any) {
    return this.jwtService.signAsync(payload, {
      secret: this.configService.get('JWT_PRELOGIN_SECRET'),
      expiresIn: '10m', // short-lived
    });
  }

  async createUser(dto: CreateUserDto): Promise<UserDocument> {
    const email = dto.email?.toLowerCase?.() ?? dto.email;
    const existing = await this.userModel
      .findOne({ $or: [{ email }, { phone: dto.phone }] })
      .exec();
    console.log('Existing user check:', existing);
    if (existing) {
      throw new ConflictException(
        'User with provided email or phone already exists',
      );
    }

    const user = new this.userModel({ ...dto, email });
    try {
      return await user.save();
    } catch (err) {
      throw new InternalServerErrorException(
        'Failed to create user',
        String(err),
      );
    }
  }

  async getUser(id: string): Promise<UserDocument | null> {
    try {
      const user = await this.userModel.findById(id).exec();
      if (!user) {
        throw new NotFoundException('User does not exist with the provided id');
      }
      return user;
    } catch (err) {
      if (err instanceof HttpException) throw err;
      throw new InternalServerErrorException('Failed to retrieve user');
    }
  }

  validateAuthToken(token?: string): JwtPayload | boolean {
    if (!token) return false;
    try {
      // const payload = this.jwtService.verify<JwtPayload>(token);
      const payload = this.jwtService.verify<JwtPayload>(token, {
        secret: process.env.JWT_SECRET || 'default_secret',
      });
      console.log('Validated token payload:', payload);
      // adjust checks as needed (e.g., payload.sub, role, etc.)
      return payload;
    } catch {
      return false;
    }
  }

  async validateUserCredentials(
    plainPassword: string,
    email?: string,
    phone?: string,
  ): Promise<UserDocument | null> {
    if (!plainPassword) return null;

    const query: {
      email?: string;
      phone?: string;
    } = {};
    if (email) query.email = email.toLowerCase();
    if (phone) query.phone = phone;
    if (!query.email && !query.phone) return null;
    const user = await this.userModel.findOne(query).exec();
    if (!user) return null;

    // compare password (works with bcrypt-hashed passwords)
    try {
      const match = await bcrypt.compare(plainPassword, String(user.password));
      return match ? user : null;
    } catch {
      return null;
    }
  }

  async generateTokens(
    user: UserDocument | null,
  ): Promise<{ access_token: string; refresh_token: string }> {
    if (!user) throw new InternalServerErrorException('User is null');
    // eslint-disable-next-line @typescript-eslint/no-unsafe-member-access
    const sub = user._id?.toString?.() ?? String((user as any).id);
    console.log('Generating tokens for user:', user._id, sub);

    const accessPayload = { userId: sub, type: 'access' } as const;
    const refreshPayload = { sub, type: 'refresh' } as const;

    const accessOptions: JwtSignOptions = {
      expiresIn: (process.env.JWT_ACCESS_EXPIRES_IN ?? '15m') as any, // 👈 cast to `any` or `StringValue`
    };

    const refreshOptions: JwtSignOptions = {
      expiresIn: (process.env.JWT_REFRESH_EXPIRES_IN ?? '7d') as any,
    };

    const access_token = await this.jwtService.signAsync(
      accessPayload,
      accessOptions,
    );

    const refresh_token = await this.jwtService.signAsync(
      refreshPayload,
      refreshOptions,
    );

    return { access_token, refresh_token };
  }

  /**
   * Verify refresh token and return subject (user id) or null
   */
  verifyRefreshToken(token?: string): string | null {
    if (!token) return null;
    try {
      const payload = this.jwtService.verify<JwtPayload & { type?: string }>(
        token,
      );
      if (!payload || payload.type !== 'refresh' || !payload.sub) return null;
      return String(payload.sub);
    } catch {
      return null;
    }
  }
}
