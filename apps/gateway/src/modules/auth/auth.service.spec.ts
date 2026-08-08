import { Test, TestingModule } from '@nestjs/testing';
import { JwtService } from '@nestjs/jwt';
import { ConfigService } from '@nestjs/config';
import { ConflictException, UnauthorizedException } from '@nestjs/common';
import { AuthService } from './auth.service';
import { PrismaService } from '../../database/prisma.service';
import * as bcrypt from 'bcrypt';

// ── Mocks ──────────────────────────────────────────────────────────────────

const mockUser = {
  id: 'user-uuid-1',
  email: 'doctor@test.et',
  passwordHash: '$2b$12$hashedpassword',
  fullName: 'Dr. Test User',
  role: 'DOCTOR',
  language: 'ENGLISH',
  organizationId: 'org-uuid-1',
  departmentId: null,
  verified: true,
  createdAt: new Date(),
  updatedAt: new Date(),
};

const mockOrg = { id: 'org-uuid-1', name: 'Test Hospital' };

const mockPrismaService = {
  user: {
    findUnique: jest.fn(),
    create: jest.fn(),
    findUniqueOrThrow: jest.fn(),
  },
  organization: {
    upsert: jest.fn(),
  },
  clinic: {
    upsert: jest.fn(),
  },
  department: {
    upsert: jest.fn(),
  },
};

const mockJwtService = {
  signAsync: jest.fn().mockResolvedValue('mock-token'),
  verify: jest.fn(),
};

const mockConfigService = {
  getOrThrow: jest.fn().mockReturnValue('mock-secret'),
  get: jest.fn().mockReturnValue('15m'),
};

// ── Test Suite ─────────────────────────────────────────────────────────────

describe('AuthService', () => {
  let service: AuthService;

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      providers: [
        AuthService,
        { provide: PrismaService, useValue: mockPrismaService },
        { provide: JwtService, useValue: mockJwtService },
        { provide: ConfigService, useValue: mockConfigService },
      ],
    }).compile();

    service = module.get<AuthService>(AuthService);
    jest.clearAllMocks();
  });

  describe('register()', () => {
    it('should register a new user and return tokens + user profile', async () => {
      mockPrismaService.user.findUnique.mockResolvedValue(null);
      mockPrismaService.organization.upsert.mockResolvedValue(mockOrg);
      mockPrismaService.user.create.mockResolvedValue(mockUser);

      const result = await service.register({
        email: 'doctor@test.et',
        password: 'Str0ngP@ss!',
        fullName: 'Dr. Test User',
        organizationName: 'Test Hospital',
      });

      expect(result).toHaveProperty('accessToken');
      expect(result).toHaveProperty('refreshToken');
      expect(result.user.email).toBe('doctor@test.et');
      expect(result.user).not.toHaveProperty('passwordHash');
    });

    it('should throw ConflictException when email already exists', async () => {
      mockPrismaService.user.findUnique.mockResolvedValue(mockUser);

      await expect(
        service.register({
          email: 'doctor@test.et',
          password: 'Str0ngP@ss!',
          fullName: 'Dr. Test User',
          organizationName: 'Test Hospital',
        }),
      ).rejects.toThrow(ConflictException);
    });
  });

  describe('login()', () => {
    it('should return tokens for valid credentials', async () => {
      jest.spyOn(bcrypt, 'compare').mockImplementation(async () => true);
      mockPrismaService.user.findUnique.mockResolvedValue({
        ...mockUser,
        organization: mockOrg,
      });

      const result = await service.login({
        email: 'doctor@test.et',
        password: 'Str0ngP@ss!',
      });

      expect(result).toHaveProperty('accessToken');
      expect(result.user.role).toBe('DOCTOR');
    });

    it('should throw UnauthorizedException for unknown email', async () => {
      mockPrismaService.user.findUnique.mockResolvedValue(null);

      await expect(
        service.login({ email: 'unknown@test.et', password: 'anypass' }),
      ).rejects.toThrow(UnauthorizedException);
    });

    it('should throw UnauthorizedException for wrong password', async () => {
      jest.spyOn(bcrypt, 'compare').mockImplementation(async () => false);
      mockPrismaService.user.findUnique.mockResolvedValue(mockUser);

      await expect(
        service.login({ email: 'doctor@test.et', password: 'WrongPass!' }),
      ).rejects.toThrow(UnauthorizedException);
    });
  });
});
