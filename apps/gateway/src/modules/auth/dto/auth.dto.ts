import {
  IsEmail,
  IsString,
  MinLength,
  IsEnum,
  IsOptional,
} from 'class-validator';
import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import { Language, Role } from '../auth.service';

export class RegisterDto {
  @ApiProperty({ example: 'doctor@blacklionhospital.et' })
  @IsEmail()
  email: string;

  @ApiProperty({ example: 'Str0ngP@ssw0rd!' })
  @IsString()
  @MinLength(8)
  password: string;

  @ApiProperty({ example: 'Dr. Tsegay Assefa' })
  @IsString()
  @MinLength(2)
  fullName: string;

  @ApiProperty({ example: 'Ministry of Health Ethiopia' })
  @IsString()
  organizationName: string;

  @ApiPropertyOptional({ example: 'Black Lion Hospital' })
  @IsString()
  @IsOptional()
  clinicName?: string;

  @ApiPropertyOptional({ example: 'Emergency Medicine' })
  @IsString()
  @IsOptional()
  departmentName?: string;

  @ApiPropertyOptional({ enum: Role, default: Role.HEALTH_WORKER })
  @IsEnum(Role)
  @IsOptional()
  role?: Role;

  @ApiPropertyOptional({ enum: Language, default: Language.ENGLISH })
  @IsEnum(Language)
  @IsOptional()
  language?: Language;
}

export class LoginDto {
  @ApiProperty({ example: 'doctor@blacklionhospital.et' })
  @IsEmail()
  email: string;

  @ApiProperty({ example: 'Str0ngP@ssw0rd!' })
  @IsString()
  password: string;
}

export class RefreshTokenDto {
  @ApiProperty()
  @IsString()
  refreshToken: string;
}
