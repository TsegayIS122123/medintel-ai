import { Injectable, UnauthorizedException } from '@nestjs/common';
import { PassportStrategy } from '@nestjs/passport';
import { ExtractJwt, Strategy } from 'passport-jwt';
import { ConfigService } from '@nestjs/config';
import { PrismaService } from '../../../database/prisma.service';

export interface JwtPayload {
  sub: string;        // user ID
  email: string;
  role: string;
  organizationId: string;
  clinicId: string | null;
}

/**
 * JWT Strategy for Passport — validates the Bearer token on every
 * protected request. On success, it attaches the full user profile
 * (including tenant identifiers) to the request object so that
 * downstream controllers and RLS middleware can access it without
 * additional DB queries.
 */
@Injectable()
export class JwtStrategy extends PassportStrategy(Strategy, 'jwt') {
  constructor(
    configService: ConfigService,
    private readonly prisma: PrismaService,
  ) {
    super({
      jwtFromRequest: ExtractJwt.fromAuthHeaderAsBearerToken(),
      ignoreExpiration: false,
      secretOrKey: configService.getOrThrow<string>('JWT_SECRET'),
    });
  }

  async validate(payload: JwtPayload) {
    const user = await this.prisma.user.findUnique({
      where: { id: payload.sub },
      include: {
        organization: { select: { id: true, name: true } },
        department: { select: { id: true, name: true } },
      },
    });

    if (!user || !user.verified) {
      throw new UnauthorizedException('User account not found or not verified');
    }

    // Return value is attached to req.user by Passport
    return {
      id: user.id,
      email: user.email,
      role: user.role,
      fullName: user.fullName,
      language: user.language,
      organizationId: user.organizationId,
      organization: user.organization,
      departmentId: user.departmentId,
      department: user.department,
    };
  }
}
