import {
  Injectable,
  ConflictException,
  UnauthorizedException,
  Logger,
} from '@nestjs/common';
import { JwtService } from '@nestjs/jwt';
import { ConfigService } from '@nestjs/config';
import { PrismaService } from '../../database/prisma.service';
import { RegisterDto, LoginDto } from './dto/auth.dto';
import * as bcrypt from 'bcrypt';
import type { SignOptions } from 'jsonwebtoken';
import { JwtPayload } from './strategies/jwt.strategy';

// These enums mirror the Prisma schema. Defined locally to avoid
// dependency on generated Prisma client types before `prisma generate`.
export enum Language {
  AMHARIC = 'AMHARIC',
  OROMO = 'OROMO',
  TIGRINYA = 'TIGRINYA',
  ENGLISH = 'ENGLISH',
}

export enum Role {
  SYSTEM_ADMIN = 'SYSTEM_ADMIN',
  ORG_ADMIN = 'ORG_ADMIN',
  CLINIC_ADMIN = 'CLINIC_ADMIN',
  DOCTOR = 'DOCTOR',
  NURSE = 'NURSE',
  RESEARCHER = 'RESEARCHER',
  HEALTH_WORKER = 'HEALTH_WORKER',
}

const BCRYPT_ROUNDS = 12;

export interface AuthTokens {
  accessToken: string;
  refreshToken: string;
}

export interface AuthResponse extends AuthTokens {
  user: {
    id: string;
    email: string;
    fullName: string;
    role: string;
    language: string;
    organizationId: string;
    departmentId: string | null;
    verified: boolean;
  };
}

@Injectable()
export class AuthService {
  private readonly logger = new Logger(AuthService.name);

  constructor(
    private readonly prisma: PrismaService,
    private readonly jwt: JwtService,
    private readonly config: ConfigService,
  ) {}

  /**
   * Registers a new user. Automatically creates the Organization and Clinic
   * if they do not already exist (upsert pattern), ensuring multi-tenant
   * onboarding works seamlessly without requiring pre-created tenants.
   */
  async register(dto: RegisterDto): Promise<AuthResponse> {
    const existingUser = await (this.prisma as any).user.findUnique({
      where: { email: dto.email },
    });

    if (existingUser) {
      throw new ConflictException('A user with this email already exists');
    }

    const organization = await (this.prisma as any).organization.upsert({
      where: { name: dto.organizationName },
      create: { name: dto.organizationName },
      update: {},
    });

    let clinic: any = null;
    if (dto.clinicName) {
      clinic = await (this.prisma as any).clinic.upsert({
        where: {
          organizationId_name: {
            organizationId: organization.id,
            name: dto.clinicName,
          },
        },
        create: { name: dto.clinicName, organizationId: organization.id },
        update: {},
      });
    }

    let department: any = null;
    if (dto.departmentName && clinic) {
      department = await (this.prisma as any).department.upsert({
        where: {
          clinicId_name: { clinicId: clinic.id, name: dto.departmentName },
        },
        create: { name: dto.departmentName, clinicId: clinic.id },
        update: {},
      });
    }

    const passwordHash = await bcrypt.hash(dto.password, BCRYPT_ROUNDS);

    const user = await (this.prisma as any).user.create({
      data: {
        email: dto.email,
        passwordHash,
        fullName: dto.fullName,
        role: dto.role ?? Role.HEALTH_WORKER,
        language: dto.language ?? Language.ENGLISH,
        organizationId: organization.id,
        departmentId: department?.id ?? null,
        verified: true,
      },
    });

    this.logger.log(`New user registered: ${user.email} [${user.role}]`);

    const tokens = await this.generateTokens(user, organization.id);
    return { ...tokens, user: this.sanitizeUser(user) };
  }

  /**
   * Authenticates a user with email + password.
   */
  async login(dto: LoginDto): Promise<AuthResponse> {
    const user = await (this.prisma as any).user.findUnique({
      where: { email: dto.email },
      include: { organization: true },
    });

    if (!user) {
      throw new UnauthorizedException('Invalid credentials');
    }

    const passwordValid = await bcrypt.compare(dto.password, user.passwordHash);
    if (!passwordValid) {
      throw new UnauthorizedException('Invalid credentials');
    }

    if (!user.verified) {
      throw new UnauthorizedException('Account is pending email verification');
    }

    this.logger.log(`User logged in: ${user.email}`);

    const tokens = await this.generateTokens(user, user.organizationId);
    return { ...tokens, user: this.sanitizeUser(user) };
  }

  /**
   * Validates a refresh token and issues a new token pair (rotation strategy).
   */
  async refreshTokens(refreshToken: string): Promise<AuthTokens> {
    try {
      const payload = this.jwt.verify<JwtPayload>(refreshToken, {
        secret: this.config.getOrThrow<string>('JWT_REFRESH_SECRET'),
      });

      const user = await (this.prisma as any).user.findUniqueOrThrow({
        where: { id: payload.sub },
      });

      return this.generateTokens(user, payload.organizationId);
    } catch {
      throw new UnauthorizedException('Invalid or expired refresh token');
    }
  }

  private async generateTokens(
    user: { id: string; email: string; role: string; organizationId: string },
    organizationId: string,
  ): Promise<AuthTokens> {
    const payload: JwtPayload = {
      sub: user.id,
      email: user.email,
      role: user.role,
      organizationId,
      clinicId: null,
    };

    const jwtSecret = this.config.getOrThrow<string>('JWT_SECRET');
    const jwtRefreshSecret = this.config.getOrThrow<string>('JWT_REFRESH_SECRET');
    const accessTokenExpiresIn = this.config.get<string>('JWT_EXPIRES_IN', '15m');
    const refreshTokenExpiresIn = this.config.get<string>('JWT_REFRESH_EXPIRES_IN', '7d');

    const [accessToken, refreshToken] = await Promise.all([
      this.jwt.signAsync(payload, {
        secret: jwtSecret,
        expiresIn: accessTokenExpiresIn as SignOptions['expiresIn'],
      }),
      this.jwt.signAsync(payload, {
        secret: jwtRefreshSecret,
        expiresIn: refreshTokenExpiresIn as SignOptions['expiresIn'],
      }),
    ]);

    return { accessToken, refreshToken };
  }

  private sanitizeUser(user: Record<string, any>) {
    return {
      id: user.id,
      email: user.email,
      fullName: user.fullName,
      role: user.role,
      language: user.language,
      organizationId: user.organizationId,
      departmentId: user.departmentId,
      verified: user.verified,
    };
  }
}
