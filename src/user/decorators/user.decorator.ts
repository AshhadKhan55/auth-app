import { Expose } from 'class-transformer';
import { AddressDto } from './createUserDto.decorator';

export class UserDto {
  @Expose()
  id: number;

  @Expose()
  email: string;

  @Expose()
  firstName: string;

  @Expose()
  lastName: string;

  @Expose()
  phone: string;

  @Expose()
  profileImage?: string;

  @Expose()
  role?: string;

  @Expose()
  isActive?: boolean;

  @Expose()
  addresses?: AddressDto[];

  @Expose()
  access_token?: string;

  @Expose()
  refresh_token?: string;
}
