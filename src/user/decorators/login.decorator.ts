import { ApiProperty } from '@nestjs/swagger';
import { IsNotEmpty, IsString, MinLength } from 'class-validator';

export class LoginDto {
  @ApiProperty({
    default: 'johndoe@email.com',
  })
  @IsNotEmpty()
  @IsString()
  email: string;

  @ApiProperty({
    default: '@strongPassword#123',
  })
  @IsNotEmpty()
  @IsString()
  @MinLength(8)
  password: string;
}

export class RefreshDto {
  refresh_token!: string;
}
